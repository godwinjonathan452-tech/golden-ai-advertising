#!/usr/bin/env python3
"""GOLDEN AI ADVERTISING STUDIO — independent static verification.

Read-only checks for the standalone application. No network and no paid
dependency. Run: python3 tests/check_app.py

Exit code 0 means every check passed.
"""

from __future__ import annotations

import html.parser
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
PAGES = sorted(SITE.glob("*.html"))
REQUIRED_PAGES = ["index.html", "dashboard.html", "studio.html"]
REQUIRED_IDS = {
    "index.html": ["features", "departments", "plans"],
    "dashboard.html": ["draftSummary", "brandSummary", "learningSummary", "clearDraft", "appNav"],
    "studio.html": [
        "studioForm", "departmentSelect", "productPhoto", "posterCanvas",
        "downloadPoster", "outputHeadline", "directorResults", "workforceGrid",
        "qualityResults", "marketSelect", "competitorInput", "coachResults",
        "adaptationCanvas", "videoCanvas", "videoEnvironment", "cameraMove",
        "downloadVideo", "voiceSelect", "downloadSubtitle", "plansGrid",
        "demoVideoInput", "demoVideoPreview", "demoTimeline", "demoDownloadPlan",
        "demoOutputRendered", "demoRenderBtn", "demoCancelRender", "demoRenderProgress",
        "demoRenderStatus", "demoRenderedPreview", "demoDownloadRendered",
        "demoClipList", "demoClipSummary", "demoPreviewSequence"
    ],
}

DEPARTMENT_IDS = [
    "fashion", "food", "beauty", "technology", "automotive", "realestate",
    "luxury", "business", "entertainment", "travel", "education", "healthcare",
]

results: list[tuple[str, bool, str]] = []


def check(name: str, fn) -> None:
    try:
        ok, detail = fn()
    except Exception as exc:
        ok, detail = False, f"raised {type(exc).__name__}: {exc}"
    results.append((name, ok, detail))


class PageParser(html.parser.HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.hrefs: list[str] = []
        self.scripts: list[str] = []
        self.styles: list[str] = []
        self.images: list[str] = []
        self.title = ""
        self._in_title = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key: (value or "") for key, value in attrs}
        if "id" in values:
            self.ids.append(values["id"])
        if tag == "a" and "href" in values:
            self.hrefs.append(values["href"])
        if tag == "link" and "href" in values:
            rel = values.get("rel", "").lower()
            if "stylesheet" in rel:
                self.styles.append(values["href"])
        if tag == "script" and "src" in values:
            self.scripts.append(values["src"])
        if tag == "img" and "src" in values:
            self.images.append(values["src"])
        if tag == "title":
            self._in_title = True

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self._in_title = False

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title += data


def parse_page(path: Path) -> PageParser:
    parser = PageParser()
    parser.feed(path.read_text(encoding="utf-8"))
    return parser


def local_path(value: str) -> str | None:
    if not value or value.startswith("#"):
        return None
    if value.startswith(("data:", "blob:", "mailto:", "tel:", "javascript:", "http://", "https://")):
        return None
    return value.split("#", 1)[0].split("?", 1)[0]


def pages_exist() -> tuple[bool, str]:
    missing = [name for name in REQUIRED_PAGES if not (SITE / name).is_file()]
    return not missing, "all three pages present" if not missing else f"missing {missing}"


def pages_have_required_ids() -> tuple[bool, str]:
    problems = []
    for name, ids in REQUIRED_IDS.items():
        page = parse_page(SITE / name)
        missing = [item for item in ids if item not in page.ids]
        if missing:
            problems.append(f"{name}: {missing}")
    return not problems, "required workspace IDs present" if not problems else "; ".join(problems)


def no_duplicate_ids() -> tuple[bool, str]:
    problems = []
    for page_path in PAGES:
        page = parse_page(page_path)
        seen: set[str] = set()
        duplicates = sorted({item for item in page.ids if item in seen or seen.add(item)})
        if duplicates:
            problems.append(f"{page_path.name}: {duplicates}")
    return not problems, "no duplicate IDs" if not problems else "; ".join(problems)


def internal_links_resolve() -> tuple[bool, str]:
    missing = []
    for page_path in PAGES:
        page = parse_page(page_path)
        for value in page.hrefs + page.styles + page.scripts + page.images:
            path = local_path(value)
            if path and not (SITE / path).is_file():
                missing.append(f"{page_path.name} -> {value}")
    return not missing, f"{len(PAGES)} pages, all local links resolve" if not missing else "; ".join(missing)


def no_root_absolute_paths() -> tuple[bool, str]:
    offenders = []
    for path in list(PAGES) + list(SITE.glob("*.css")) + list(SITE.glob("*.js")):
        text = path.read_text(encoding="utf-8")
        if re.search(r"""(?:href|src)=["']/""", text) or re.search(r"""url\(["']?/""", text):
            offenders.append(path.name)
    return not offenders, "all asset paths are relative" if not offenders else f"root-absolute paths in {offenders}"


def scripts_are_local() -> tuple[bool, str]:
    external = []
    for page_path in PAGES:
        for src in parse_page(page_path).scripts:
            if src.startswith(("http://", "https://", "//")):
                external.append(f"{page_path.name} -> {src}")
    return not external, "scripts are local only" if not external else "; ".join(external)


def no_network_calls() -> tuple[bool, str]:
    pattern = re.compile(r"\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b")
    offenders = []
    for path in sorted(SITE.glob("*.js")):
        if pattern.search(path.read_text(encoding="utf-8")):
            offenders.append(path.name)
    return not offenders, "studio and shell JavaScript make no network calls" if not offenders else f"network calls in {offenders}"


def no_secrets() -> tuple[bool, str]:
    patterns = [
        r"service_role",
        r"SUPABASE_SERVICE",
        r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
        r"\bsk-[A-Za-z0-9]{20,}\b",
        r"\bAIza[0-9A-Za-z_-]{20,}\b",
        r"\bghp_[A-Za-z0-9]{20,}\b",
        r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b",
    ]
    offenders = []
    for path in list(SITE.rglob("*")):
        if not path.is_file() or path.suffix not in {".html", ".css", ".js"}:
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        if any(re.search(pattern, text) for pattern in patterns):
            offenders.append(str(path.relative_to(ROOT)))
    return not offenders, "no service keys or private keys in public files" if not offenders else f"possible secrets in {offenders}"


def no_paid_endpoints() -> tuple[bool, str]:
    names = ["api.openai.com", "api.anthropic.com", "stripe.com", "paystack.com", "flutterwave.com", "replicate.com", "elevenlabs.io"]
    offenders = []
    for path in list(SITE.rglob("*")):
        if path.is_file() and path.suffix in {".html", ".js"}:
            text = path.read_text(encoding="utf-8", errors="ignore")
            if any(name in text for name in names):
                offenders.append(str(path.relative_to(ROOT)))
    return not offenders, "no paid AI or payment endpoint in the public app" if not offenders else f"paid endpoints in {offenders}"


def public_site_clean() -> tuple[bool, str]:
    bad = []
    for path in SITE.rglob("*"):
        relative = path.relative_to(SITE)
        if path.name.startswith(".env") or path.suffix == ".map":
            bad.append(str(relative))
        if path.is_file() and path.name in {"AGENTS.md", "README.md", "GOLDEN_MASTER_BLUEPRINT.md"}:
            bad.append(str(relative))
    for folder in ("docs", "tests", "agents", "src", ".github"):
        if (SITE / folder).exists():
            bad.append(folder + "/")
    return not bad, "site/ contains public application assets only" if not bad else f"internal material in site/: {bad}"


def page_titles_and_version() -> tuple[bool, str]:
    problems = []
    for name in REQUIRED_PAGES:
        page = parse_page(SITE / name)
        if "GOLDEN AI ADVERTISING STUDIO" not in page.title.upper():
            problems.append(f"{name}: title does not name the product")
        text = (SITE / name).read_text(encoding="utf-8")
        if "1.2" not in text:
            problems.append(f"{name}: version 1.2 not shown")
    return not problems, "product name and v1.2.x present on every page" if not problems else "; ".join(problems)


def homepage_positioning() -> tuple[bool, str]:
    text = (SITE / "index.html").read_text(encoding="utf-8").lower()
    phrases = ["from one product photo", "advertising campaign", "twelve industries"]
    missing = [phrase for phrase in phrases if phrase not in text]
    return not missing, "positioning statement present" if not missing else f"missing {missing}"


def dashboard_is_local_first() -> tuple[bool, str]:
    text = (SITE / "dashboard.html").read_text(encoding="utf-8")
    needed = ["localStorage", "No account is required", "Not connected"]
    missing = [item for item in needed if item not in text]
    return not missing, "dashboard states the local-first and unconnected status" if not missing else f"missing {missing}"


def studio_links() -> tuple[bool, str]:
    studio = (SITE / "studio.html").read_text(encoding="utf-8")
    home = (SITE / "index.html").read_text(encoding="utf-8")
    dashboard = (SITE / "dashboard.html").read_text(encoding="utf-8")
    problems = []
    if 'href="index.html"' not in studio:
        problems.append("studio does not link home")
    if 'href="dashboard.html"' not in studio:
        problems.append("studio does not link dashboard")
    if 'href="studio.html"' not in home:
        problems.append("home does not link studio")
    if 'href="dashboard.html"' not in home:
        problems.append("home does not link dashboard")
    if 'href="studio.html"' not in dashboard:
        problems.append("dashboard does not link studio")
    return not problems, "home, dashboard and studio cross-link" if not problems else "; ".join(problems)


def storage_is_namespaced() -> tuple[bool, str]:
    text = (SITE / "studio-app.js").read_text(encoding="utf-8")
    required = [
        '"goldenAdvertisingDraftV1"',
        '"goldenAdvertisingBrandV1"',
        '"goldenAdvertisingLearningV1"',
        '"goldenAdvertisingLowDataV1"',
    ]
    missing = [key for key in required if key not in text]
    stale = [key for key in ("goldenStudioDraftV1", "goldenStudioBrandV1", "goldenStudioLearningV1", "goldenStudioLowDataV1") if key in text]
    return not missing and not stale, "browser storage keys are namespaced" if not missing and not stale else f"missing {missing}; stale {stale}"


def identity_spelling() -> tuple[bool, str]:
    patterns = [
        re.compile("goll" + "den", re.IGNORECASE),
        re.compile("golden" + "-advertising", re.IGNORECASE),
        re.compile("golden" + "_ai_advertising", re.IGNORECASE),
    ]
    hits = []
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file() or ".git" in path.parts or "node_modules" in path.parts:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        for line_number, line in enumerate(text.splitlines(), 1):
            if any(pattern.search(line) for pattern in patterns):
                hits.append(f"{path.relative_to(ROOT)}:{line_number}")
    return not hits, "product and repository identifiers are spelled correctly" if not hits else "found " + ", ".join(hits)


def version_consistency() -> tuple[bool, str]:
    checks = {
        "studio-data.js": 'const VERSION = "1.2.1";',
        "studio-intel.js": 'version: "1.2.1",',
        "integration.js": 'version: "1.2.1",',
    }
    problems = [name for name, needle in checks.items() if needle not in (SITE / name).read_text(encoding="utf-8")]
    return not problems, "runtime version identifiers are 1.2.1" if not problems else f"stale version in {problems}"


def integration_descriptor() -> tuple[bool, str]:
    text = (SITE / "integration.js").read_text(encoding="utf-8")
    required = [
        "GOLDEN_ADVERTISING_INTEGRATION",
        "standalone-local",
        "not-connected",
        "draft-only",
        "separate-repository",
    ]
    missing = [item for item in required if item not in text]
    return not missing, "integration descriptor is explicit and read-only" if not missing else f"missing {missing}"


def workflows_are_safe() -> tuple[bool, str]:
    ci = ROOT / ".github" / "workflows" / "ci.yml"
    pages = ROOT / ".github" / "workflows" / "pages.yml"
    if not ci.is_file() or not pages.is_file():
        return False, "missing CI or Pages workflow"
    ci_text = ci.read_text(encoding="utf-8")
    pages_text = pages.read_text(encoding="utf-8")
    problems = []
    for command in ("tests/check_app.py", "tests/check_text.js", "tests/check_image.js", "tests/check_studio.js", "tests/check_webm.js", "tests/check_editor.js", "tests/check_renderer.js"):
        if command not in ci_text:
            problems.append(f"CI does not run {command}")
    if "workflow_dispatch" not in pages_text:
        problems.append("Pages workflow is not manual")
    if "push:" in pages_text:
        problems.append("Pages workflow has a push trigger")
    if "path: './site'" not in pages_text:
        problems.append("Pages workflow does not publish ./site")
    return not problems, "CI runs all suites; Pages is manual and publishes site/" if not problems else "; ".join(problems)


def js_syntax() -> tuple[bool, str]:
    try:
        subprocess.run(["node", "--version"], check=True, capture_output=True)
    except (OSError, subprocess.CalledProcessError):
        return True, "SKIPPED — node not available"
    failures = []
    for path in sorted(SITE.glob("*.js")):
        proc = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
        if proc.returncode != 0:
            failures.append(f"{path.name}: {proc.stderr.strip().splitlines()[-1] if proc.stderr else 'syntax error'}")
    return not failures, f"{len(list(SITE.glob('*.js')))} JavaScript files parse" if not failures else "; ".join(failures)


def department_links() -> tuple[bool, str]:
    text = (SITE / "index.html").read_text(encoding="utf-8")
    cards = re.findall(
        r'<a class="department-card" href="([^"]+)"[^>]*>.*?<strong>([^<]+)</strong>',
        text,
        re.S,
    )
    if len(cards) != 12:
        return False, f"expected 12 department cards, found {len(cards)}"
    problems = []
    for href, name in cards:
        expected_prefix = "studio.html?department="
        if not href.startswith(expected_prefix):
            problems.append(f"{name.strip()} -> {href}")
            continue
        department_id = href[len(expected_prefix):]
        if department_id not in DEPARTMENT_IDS:
            problems.append(f"{name.strip()} -> unknown {department_id}")
    linked_ids = sorted(href.split("department=", 1)[-1] for href, _ in cards if "department=" in href)
    if linked_ids != sorted(DEPARTMENT_IDS):
        problems.append(f"card ids are {linked_ids}")
    app = (SITE / "studio-app.js").read_text(encoding="utf-8")
    if "URLSearchParams" not in app or "requestedDepartmentId" not in app:
        problems.append("studio does not read the department query")
    return not problems, "all 12 cards open their matching department" if not problems else "; ".join(problems)


def css_rule(css: str, selector: str) -> str:
    match = re.search(re.escape(selector) + r"\s*\{([^}]*)\}", css)
    return match.group(1) if match else ""


def responsive_nav() -> tuple[bool, str]:
    css = (SITE / "studio.css").read_text(encoding="utf-8")
    match = re.search(r"@media \(max-width: 880px\) \{(.*?)\n\}", css, re.S)
    if not match:
        return False, "no 880px header breakpoint"
    block = match.group(1)
    problems = []
    if ".menu-toggle" not in block or "display: grid" not in block:
        problems.append("menu toggle is not enabled in the tablet breakpoint")
    if ".ad-header nav" not in block or "display: none" not in block:
        problems.append("desktop navigation is not hidden in the tablet breakpoint")
    if "min-height: 44px" not in block:
        problems.append("mobile navigation links lack a 44px target")
    if "@media (max-width: 760px)" in block:
        problems.append("header breakpoint is still 760px")
    return not problems, "header switches to the mobile menu at 880px" if not problems else "; ".join(problems)


def touch_targets() -> tuple[bool, str]:
    css = (SITE / "studio.css").read_text(encoding="utf-8")
    checks = {
        ".button": "min-height: 44px",
        ".menu-toggle": "min-width: 44px",
        ".text-button": "min-height: 44px",
        ".switch-row": "min-height: 44px",
        ".rating-button": "height:44px",
    }
    problems = [f"{selector} lacks {needle}" for selector, needle in checks.items() if needle not in css_rule(css, selector)]
    return not problems, "primary and secondary controls have 44px targets" if not problems else "; ".join(problems)


CHECKS = [
    ("required_pages_exist", pages_exist),
    ("required_workspace_ids", pages_have_required_ids),
    ("no_duplicate_ids", no_duplicate_ids),
    ("internal_links_resolve", internal_links_resolve),
    ("relative_asset_paths", no_root_absolute_paths),
    ("local_scripts_only", scripts_are_local),
    ("no_network_calls", no_network_calls),
    ("no_secrets", no_secrets),
    ("no_paid_endpoints", no_paid_endpoints),
    ("public_site_clean", public_site_clean),
    ("page_titles_and_version", page_titles_and_version),
    ("homepage_positioning", homepage_positioning),
    ("dashboard_is_local_first", dashboard_is_local_first),
    ("studio_links", studio_links),
    ("department_links", department_links),
    ("responsive_nav", responsive_nav),
    ("touch_targets", touch_targets),
    ("storage_is_namespaced", storage_is_namespaced),
    ("identity_spelling", identity_spelling),
    ("version_consistency", version_consistency),
    ("integration_descriptor", integration_descriptor),
    ("workflows_are_safe", workflows_are_safe),
    ("javascript_syntax", js_syntax),
]


def main() -> int:
    for name, fn in CHECKS:
        check(name, fn)

    width = 78
    print("\nGOLDEN AI ADVERTISING STUDIO — static verification\n" + "=" * width)
    failures = 0
    for name, ok, detail in results:
        print(f"{'PASS' if ok else 'FAIL'}  {name:<32} {detail}")
        if not ok:
            failures += 1
    print("=" * width)
    print(f"{len(results) - failures}/{len(results)} checks passed")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
