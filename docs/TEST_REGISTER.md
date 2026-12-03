# Test register

## Commands

```bash
python3 tests/check_app.py
node tests/check_text.js
node tests/check_image.js
node tests/check_studio.js
```

## Automated results

| Suite | Checks | Result | What it proves |
|---|---:|---|---|
| `tests/check_app.py` | 20 | PASS | Pages, required IDs, links, relative paths, local scripts, no network calls, no secrets, no paid endpoints, clean public directory, titles/version, positioning, dashboard state, storage namespacing, identity spelling, runtime version consistency, integration descriptor and safe workflows |
| `tests/check_text.js` | 10 | PASS | The real `studio-render.js` wraps, fits, truncates and draws canvas text without overflow |
| `tests/check_image.js` | 3 | PASS | Plain-background removal clears a connected background and keeps the product centre opaque |
| `tests/check_studio.js` | 26 | PASS | The inherited engine still has 12 departments, complete copy, claims checks, formats, scenes, camera, intelligence, quality, market, adaptation and no unresolved placeholders |

**Total automated checks: 59 passed.**

## Browser verification

| View | Scope | Result |
|---|---|---|
| Desktop 1440×1000 | Homepage, dashboard, studio, core flows | 16/16 checks passed |
| Extended desktop | Brand Memory, draft, market, competitor, funnel, learning, marketplace, One-Click, adaptation, autopilot, claims, uploads, JSON, Low-Data | 16/16 checks passed |
| Mobile 390×844 | Homepage, dashboard, studio, three menus, form width | 8/8 checks passed |
| Identity audit 1440×1000 | Exact titles, visible brand text, integration descriptor, localStorage keys, dashboard read | 10/10 checks passed |
| Console | JavaScript page errors | 0 |
| Downloads | Poster PNG 1,675,171 bytes; campaign copy 1,923 chars; SRT 20 lines; WebM 2,926,471 bytes | Passed |

**Total browser checks: 50 passed (40 core + 10 identity).**

The WebM export used the default 12-second duration and completed in about 14 seconds in headless Chromium. It is still labelled desktop-first because `MediaRecorder` support varies by browser and device.

## Inherited tests not carried over

The original GOLDEN DIGITAL site suites `check_site.py`, `check_canvas_text.js` and `check_narration.js` test the original website's `site/index.html` and `site/app.js`. They are not part of this independent application and are intentionally not copied. Their coverage of canvas fitting is replaced by `tests/check_text.js` against the studio renderer.

## Limitations

- Automated checks do not prove advertising compliance, creative quality or real campaign performance.
- Browser voice availability depends on the device and operating system. Headless Chromium exposed the speech API but reported zero voices, so audible narration is **UNVERIFIED**; only the control and the honest status text were checked.
- WebM export depends on `MediaRecorder` support.
- Background removal is a plain-background heuristic.
- No paid AI or payment service is tested because none is connected.

## Evidence log

Run the commands above and record the final output in the release report. A test is not marked PASS from memory; it must be executed against the current files.
