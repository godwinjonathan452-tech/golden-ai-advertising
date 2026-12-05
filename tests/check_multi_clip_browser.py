#!/usr/bin/env python3
"""Real browser check for the multi-clip sequence renderer.

Starts a local HTTP server, creates a temporary page from the real studio.html,
records two synthetic WebM clips with audio, loads both through the real
multiple-file input, trims and reorders them, previews the sequence, renders one
continuous WebM, downloads it and cancels a second render.

Run: python3 tests/check_multi_clip_browser.py
If Chromium is not installed, the script reports SKIP and exits 0.
"""

import json
import subprocess
import sys
import tempfile
import time
import shutil
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_renderer_browser import (  # noqa: E402
    CHROME,
    WebSocket,
    free_port,
    wait_for_download,
    wait_for_http,
)

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"


def main():
    if not CHROME:
        print("SKIP  Chromium is not installed; multi-clip browser check was not run.")
        return 0

    port = free_port()
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port)],
        cwd=str(ROOT), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    profile = Path(tempfile.mkdtemp(prefix="golden-multi-profile-"))
    download_dir = Path(tempfile.mkdtemp(prefix="golden-multi-download-"))
    temp_page = SITE / "_multi_clip_browser_test.html"
    chrome = None
    ws = None
    try:
        if not wait_for_http(f"http://127.0.0.1:{port}/site/studio.html"):
            print("FAIL  local server did not start")
            return 1

        source = (SITE / "studio.html").read_text(encoding="utf-8")
        source = source.replace("</body>", '  <script src="../tests/multi_clip_browser_test.js"></script>\n</body>')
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
        session_call("Page.navigate", {"url": f"http://127.0.0.1:{port}/site/_multi_clip_browser_test.html"})
        time.sleep(2)
        result = session_call("Runtime.evaluate", {
            "expression": "window.__runMultiClipTest()",
            "awaitPromise": True,
            "returnByValue": True,
            "userGesture": True,
            "timeout": 90000
        })
        if "exceptionDetails" in result:
            print("FAIL  multi-clip browser test raised an exception")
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
            "expression": "(() => { const editor = document.querySelector('#demo-editor'); if (editor) editor.scrollIntoView(); const list = document.querySelector('#demoClipList'); return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, listWidth: list ? list.getBoundingClientRect().width : 0 }; })()",
            "returnByValue": True
        }).get("result", {}).get("value") or {}
        mobile_ok = layout.get("scrollWidth", 9999) <= layout.get("innerWidth", 0) + 1
        print(f"{'PASS' if mobile_ok else 'FAIL'}  mobile multi-clip layout :: 390px viewport · scrollWidth {layout.get('scrollWidth')} · innerWidth {layout.get('innerWidth')} · clip list {layout.get('listWidth')}")
        if not mobile_ok:
            failed += 1

        downloaded = wait_for_download(download_dir)
        if downloaded is None:
            print("FAIL  sequence WebM download file was not created")
            failed += 1
        else:
            size = downloaded.stat().st_size
            header = downloaded.read_bytes()[:4]
            is_webm = header == b"\x1aE\xdf\xa3"
            print(f"{'PASS' if size > 0 and is_webm else 'FAIL'}  downloaded sequence WebM :: {downloaded.name} · {size} bytes · EBML header {is_webm}")
            if size <= 0 or not is_webm:
                failed += 1

        total = len(logs) + 2
        print(f"\n{total - failed if failed <= total else 0}/{total} multi-clip browser checks passed")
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
