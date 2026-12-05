#!/usr/bin/env python3
"""Real browser check for the local WebM renderer.

This is an optional, dependency-free Chromium check. It starts a local HTTP
server, creates a temporary page from the real studio.html, records a synthetic
WebM with an audio track, loads it through the real file input, renders a trimmed
clip, checks the output metadata and playback, exercises the download path,
renders a muted clip, and cancels a render.

Run: python3 tests/check_renderer_browser.py
If Chromium is not installed, the script reports SKIP and exits 0.
"""

import base64
import json
import os
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
CHROME_CANDIDATES = ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"]
CHROME = next((candidate for candidate in CHROME_CANDIDATES if Path(candidate).exists()), None)


class WebSocket:
    def __init__(self, url):
        if not url.startswith("ws://"):
            raise ValueError("only ws:// is supported")
        rest = url[5:]
        hostport, path = rest.split("/", 1)
        host, port_text = hostport.split(":")
        self.sock = socket.create_connection((host, int(port_text)), timeout=30)
        key = base64.b64encode(os.urandom(16)).decode()
        request = (
            f"GET /{path} HTTP/1.1\r\nHost: {hostport}\r\nUpgrade: websocket\r\n"
            f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\n"
            "Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(request.encode())
        buffer = b""
        while b"\r\n\r\n" not in buffer:
            buffer += self.sock.recv(4096)
        if b"101" not in buffer.split(b"\r\n", 1)[0]:
            raise RuntimeError("WebSocket handshake failed")
        self.buffer = b""

    def _read_exact(self, count):
        while len(self.buffer) < count:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise EOFError("socket closed")
            self.buffer += chunk
        result, self.buffer = self.buffer[:count], self.buffer[count:]
        return result

    def _read_frame(self):
        first, second = self._read_exact(2)
        final = first & 0x80
        opcode = first & 0x0F
        masked = second & 0x80
        length = second & 0x7F
        if length == 126:
            length = struct.unpack("!H", self._read_exact(2))[0]
        elif length == 127:
            length = struct.unpack("!Q", self._read_exact(8))[0]
        mask = self._read_exact(4) if masked else b""
        payload = self._read_exact(length)
        if masked:
            payload = bytes(payload[index] ^ mask[index % 4] for index in range(length))
        if opcode == 0x9:
            self.send_frame(payload, opcode=0xA)
            return self._read_frame()
        if opcode == 0x8:
            raise EOFError("websocket close")
        return opcode, payload, final

    def send_frame(self, payload, opcode=0x1):
        if isinstance(payload, str):
            payload = payload.encode()
        header = bytearray([0x80 | opcode])
        length = len(payload)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        mask = os.urandom(4)
        header.extend(mask)
        masked = bytes(payload[index] ^ mask[index % 4] for index in range(length))
        self.sock.sendall(bytes(header) + masked)

    def send_json(self, value):
        self.send_frame(json.dumps(value))

    def recv_json(self):
        while True:
            opcode, payload, final = self._read_frame()
            if opcode != 0x1:
                continue
            data = payload
            while not final:
                opcode, payload, final = self._read_frame()
                data += payload
            return json.loads(data.decode())

    def close(self):
        try:
            self.send_frame(b"", opcode=0x8)
        except Exception:
            pass
        self.sock.close()


def free_port():
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    return port


def wait_for_http(url, timeout=10):
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1) as response:
                if response.status == 200:
                    return True
        except Exception:
            time.sleep(0.1)
    return False


def wait_for_download(directory, timeout=8):
    deadline = time.time() + timeout
    while time.time() < deadline:
        files = [p for p in Path(directory).glob("*") if p.is_file() and not p.name.endswith(".crdownload")]
        if files:
            return max(files, key=lambda p: p.stat().st_mtime)
        time.sleep(0.1)
    return None


def main():
    if not CHROME:
        print("SKIP  Chromium is not installed; browser renderer check was not run.")
        return 0

    port = free_port()
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port)],
        cwd=str(ROOT), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    profile = Path(tempfile.mkdtemp(prefix="golden-render-profile-"))
    download_dir = Path(tempfile.mkdtemp(prefix="golden-render-download-"))
    temp_page = SITE / "_renderer_browser_test.html"
    chrome = None
    ws = None
    try:
        if not wait_for_http(f"http://127.0.0.1:{port}/site/studio.html"):
            print("FAIL  local server did not start")
            return 1

        source = (SITE / "studio.html").read_text(encoding="utf-8")
        source = source.replace("</body>", '  <script src="../tests/renderer_browser_test.js"></script>\n</body>')
        temp_page.write_text(source, encoding="utf-8")

        chrome = subprocess.Popen(
            [
                CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
                "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required",
                "--remote-debugging-port=0", f"--user-data-dir={profile}", "about:blank"
            ],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        port_file = profile / "DevToolsActivePort"
        deadline = time.time() + 10
        while time.time() < deadline and not port_file.exists():
            time.sleep(0.1)
        if not port_file.exists():
            print("FAIL  Chromium did not expose DevToolsActivePort")
            return 1

        lines = port_file.read_text(encoding="utf-8").splitlines()
        ws = WebSocket(f"ws://127.0.0.1:{lines[0]}{lines[1]}")
        next_id = 0

        def call(method, params=None):
            nonlocal next_id
            next_id += 1
            message = {"id": next_id, "method": method}
            if params is not None:
                message["params"] = params
            ws.send_json(message)
            while True:
                reply = ws.recv_json()
                if reply.get("id") == next_id:
                    if "error" in reply:
                        raise RuntimeError(f"{method}: {reply['error']}")
                    return reply.get("result", {})

        try:
            call("Browser.setDownloadBehavior", {
                "behavior": "allow", "downloadPath": str(download_dir), "eventsEnabled": True
            })
        except Exception:
            pass

        target = call("Target.createTarget", {"url": "about:blank"})
        attached = call("Target.attachToTarget", {"targetId": target["targetId"], "flatten": True})
        session_id = attached["sessionId"]

        def session_call(method, params=None):
            nonlocal next_id
            next_id += 1
            message = {"id": next_id, "method": method, "sessionId": session_id}
            if params is not None:
                message["params"] = params
            ws.send_json(message)
            while True:
                reply = ws.recv_json()
                if reply.get("id") == next_id:
                    if "error" in reply:
                        raise RuntimeError(f"{method}: {reply['error']}")
                    return reply.get("result", {})

        session_call("Page.enable")
        session_call("Runtime.enable")
        session_call("Page.navigate", {"url": f"http://127.0.0.1:{port}/site/_renderer_browser_test.html"})
        time.sleep(2)
        result = session_call("Runtime.evaluate", {
            "expression": "window.__runRenderTest()",
            "awaitPromise": True,
            "returnByValue": True,
            "userGesture": True,
            "timeout": 60000
        })
        if "exceptionDetails" in result:
            print("FAIL  browser test raised an exception")
            print(json.dumps(result["exceptionDetails"], indent=2))
            return 1
        logs = result.get("result", {}).get("value") or []
        failed = 0
        for entry in logs:
            ok = bool(entry.get("ok"))
            detail = entry.get("detail") or ""
            print(f"{'PASS' if ok else 'FAIL'}  {entry.get('name')}{' :: ' + detail if detail else ''}")
            if not ok:
                failed += 1

        session_call("Emulation.setDeviceMetricsOverride", {
            "width": 390, "height": 844, "deviceScaleFactor": 1, "mobile": True
        })
        layout = session_call("Runtime.evaluate", {
            "expression": "(() => { const editor = document.querySelector('#demo-editor'); if (editor) editor.scrollIntoView(); const grid = document.querySelector('.editor-grid'); return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, columns: grid ? getComputedStyle(grid).gridTemplateColumns : '' }; })()",
            "returnByValue": True
        }).get("result", {}).get("value") or {}
        mobile_ok = layout.get("scrollWidth", 9999) <= layout.get("innerWidth", 0) + 1
        print(f"{'PASS' if mobile_ok else 'FAIL'}  mobile editor layout :: 390px viewport · scrollWidth {layout.get('scrollWidth')} · innerWidth {layout.get('innerWidth')} · columns {layout.get('columns')}")
        if not mobile_ok:
            failed += 1

        downloaded = wait_for_download(download_dir)
        if downloaded is None:
            print("FAIL  rendered WebM download file was not created")
            failed += 1
        else:
            size = downloaded.stat().st_size
            header = downloaded.read_bytes()[:4]
            is_webm = header == b"\x1aE\xdf\xa3"
            print(f"{'PASS' if size > 0 and is_webm else 'FAIL'}  downloaded rendered WebM :: {downloaded.name} · {size} bytes · EBML header {is_webm}")
            if size <= 0 or not is_webm:
                failed += 1
        total = len(logs) + 2
        print(f"\n{total - failed if failed <= total else 0}/{total} browser render checks passed")
        return 1 if failed else 0
    finally:
        try:
            if ws:
                ws.close()
        except Exception:
            pass
        if chrome:
            chrome.terminate()
            try:
                chrome.wait(timeout=5)
            except Exception:
                chrome.kill()
        server.terminate()
        try:
            server.wait(timeout=5)
        except Exception:
            server.kill()
        try:
            temp_page.unlink()
        except FileNotFoundError:
            pass
        shutil.rmtree(profile, ignore_errors=True)
        shutil.rmtree(download_dir, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
