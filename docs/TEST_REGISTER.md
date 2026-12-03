# Test register

## Commands

```bash
python3 tests/check_app.py
node tests/check_text.js
node tests/check_image.js
node tests/check_studio.js
node tests/check_webm.js
```

## Automated results

| Suite | Checks | Result | What it proves |
|---|---:|---|---|
| `tests/check_app.py` | 23 | PASS | Pages, required IDs, links, relative paths, local scripts, no network calls, no secrets, no paid endpoints, clean public directory, titles/version, positioning, dashboard state, department deep links, responsive navigation, touch targets, storage namespacing, identity spelling, runtime version consistency, integration descriptor and safe workflows |
| `tests/check_text.js` | 10 | PASS | The real `studio-render.js` wraps, fits, truncates and draws canvas text without overflow |
| `tests/check_image.js` | 3 | PASS | Plain-background removal clears a connected background and keeps the product centre opaque |
| `tests/check_studio.js` | 27 | PASS | The inherited engine still has 12 departments, distinct department language across six variations, complete copy, claims checks, formats, scenes, camera, intelligence, quality, market, adaptation and no unresolved placeholders |
| `tests/check_webm.js` | 5 | PASS | The real WebM duration patch inserts or updates Duration, preserves the Segment and updates Info size |

**Total automated checks: 68 passed.**

## Architecture expansion — documentation-only verification

The master architecture expansion changed documentation and no runtime file under `site/` or `tests/`. The existing suites were rerun on the documentation branch on 2 Dec 2026:

| Suite | Result |
|---|---|
| `tests/check_app.py` | 23/23 PASS |
| `tests/check_text.js` | 10/10 PASS |
| `tests/check_image.js` | 3/3 PASS |
| `tests/check_studio.js` | 27/27 PASS |
| `tests/check_webm.js` | 5/5 PASS |
| **Total** | **68/68 PASS** |

Documentation review checked that:

- all four production methods are recorded;
- all 15 approved features appear in the register;
- the AI Production Director is mapped to its specialists;
- code and weight licences are separated;
- commercial-use findings distinguish cleared, conditional, unverified and rejected components;
- CPU, GPU and storage requirements are separated;
- the five delivery phases map to the features;
- no document claims that an unbuilt feature is operational.

This is a documentation and research result, not evidence that a backend, model, presenter, voice service, GPU job, account, credit or payment exists.

## Browser verification

| View | Scope | Result |
|---|---|---|
| Desktop 1440×1000 | Homepage, dashboard, studio, core flows | 16/16 checks passed |
| Extended desktop | Brand Memory, draft, market, competitor, funnel, learning, marketplace, One-Click, adaptation, autopilot, claims, uploads, JSON, Low-Data | 16/16 checks passed |
| Mobile 390×844 | Homepage, dashboard, studio, three menus, form width | 8/8 checks passed |
| Identity audit 1440×1000 | Exact titles, visible brand text, integration descriptor, localStorage keys, dashboard read | 10/10 checks passed |
| Console | JavaScript page errors | 0 |
| Downloads | Poster PNG 1,675,171 bytes; campaign copy 1,923 chars; SRT 20 lines; WebM 2,926,471 bytes | Passed |
| v1.2.1 department links 1200×900 | All 12 homepage cards -> matching studio department | 12/12 passed |
| v1.2.1 navigation 760–1200px | Homepage, dashboard and studio: 768px, 851px and 880px use the 44px mobile menu; 881px+ use desktop navigation; no horizontal overflow | Passed |
| v1.2.1 mobile controls 393×851 | Menu toggle 44×44; inputs/selects 44px; text buttons 44px; switch row 50px; rating 44×44; no visible control below 24px or clipped; only the unfocused skip link sits offscreen | Passed |
| v1.2.1 department language 1200×900 | Same product in all 12 departments produced 12 distinct headlines, descriptions and scripts | 12/12 passed |
| v1.2.1 video export | 6.0s WebM, 720×1280, finite duration, playback advanced to 0.64s, download 1,294,900 bytes | Passed |

**v1.2 baseline browser checks: 50 passed (40 core + 10 identity). v1.2.1 regression runs: 27 checks listed above passed.**

The WebM export still depends on `MediaRecorder` support and is labelled desktop-first. v1.2.1 adds a local EBML Duration patch; a 6-second export reported `duration: 6` instead of `Infinity`. Seeking support remains browser-dependent.

## Inherited tests not carried over

The original GOLDEN DIGITAL site suites `check_site.py`, `check_canvas_text.js` and `check_narration.js` test the original website's `site/index.html` and `site/app.js`. They are not part of this independent application and are intentionally not copied. Their coverage of canvas fitting is replaced by `tests/check_text.js` against the studio renderer.

## Limitations

- Automated checks do not prove advertising compliance, creative quality or real campaign performance.
- Browser voice availability depends on the device and operating system. Headless Chromium exposed the speech API but reported zero voices, so audible narration is **UNVERIFIED**; only the control and the honest status text were checked.
- WebM export depends on `MediaRecorder` support. Duration metadata is patched locally; seeking support remains browser-dependent.
- Background removal is a plain-background heuristic.
- No paid AI or payment service is tested because none is connected.

## Evidence log

Run the commands above and record the final output in the release report. A test is not marked PASS from memory; it must be executed against the current files.
