# GOLDEN AI ADVERTISING STUDIO

**Version 1.2.1 — independent local-first application**

GOLDEN AI Advertising Studio turns one product photo into a professional advertising campaign: posters, headlines, descriptions, commercial scripts, storyboards, multi-scene video ads, subtitles and a local campaign pack.

This repository is a **separate application** from the GOLDEN DIGITAL website. It does not modify, replace or depend on the live GOLDEN DIGITAL site.

- **Founder and final authority:** Godwin Jonathan
- **Status:** v1.2.1 is on `main`, verified, not deployed. The expanded production platform is architecture and research only.
- **Live site:** none yet
- **Paid AI:** none connected
- **Accounts, credits and payments:** not active

---

## What works now

| Area | Status |
|---|---|
| Homepage and dashboard | Working; department cards deep-link correctly |
| 12 advertising departments | Working, department-specific language |
| 4 poster formats and 5 templates | Working |
| Poster PNG download | Working |
| Headlines, descriptions, CTAs and scripts | Working |
| Campaign variations | Working |
| Image enhancement | Working |
| Plain-background removal and replacement | Working, heuristic |
| Creative Director | Working, rule-based |
| GOLDEN Intelligence review layer | Working, rule-based |
| 5-scene video plan and WebM export | Working, desktop-first; duration metadata repaired locally |
| Real Product Demonstration Editor | Working, limited: up to 6 clips, per-clip trims, reorder, sequence preview and one local WebM render; no MP4, transitions or ASR |
| Browser voice preview | Working, device voices |
| Subtitle SRT export | Working |
| Brand Memory and local drafts | Working, browser storage |
| Marketplace draft | Local draft only |
| Accounts, cloud storage and payments | Not built |

The application never claims that an unconnected AI, voice, music, presenter or payment service is operational. Those gaps are labelled inside the studio.

---

## Architecture expansion — backend approved, not built; browser editor milestones 1–3A implemented

The founder approved a larger advertising-production platform: real product-video editing, photo-to-video, AI video generation, hybrid advertisements, a coordinating AI Production Director, voice and language, global adaptation and phased delivery.

**The server-side platform is not implemented.** The current runtime remains the browser-only v1.2.1 studio, now with a local Real Product Demonstration Editor that selects, orders, trims and renders multiple clips as one WebM. The planning documents are:

- [`docs/README.md`](docs/README.md) — documentation index
- [`docs/PHASE_1_TECHNICAL_CONTRACT.md`](docs/PHASE_1_TECHNICAL_CONTRACT.md) — Phase 1 real-video contract: hosting, storage, accounts, APIs, EDL, exports, quotas, retries and acceptance criteria (contract only; not implemented)
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — current and target architecture
- [`docs/FEATURES.md`](docs/FEATURES.md) — complete 15-feature register
- [`docs/PRODUCTION_ENGINE.md`](docs/PRODUCTION_ENGINE.md) — real video and voice engine blueprint
- [`docs/AI_PRODUCTION_DIRECTOR.md`](docs/AI_PRODUCTION_DIRECTOR.md) — director and specialist orchestration
- [`docs/TECHNOLOGY_AND_LICENSES.md`](docs/TECHNOLOGY_AND_LICENSES.md) — model research, code/weight licences, commercial findings
- [`docs/INFRASTRUCTURE_AND_COST.md`](docs/INFRASTRUCTURE_AND_COST.md) — CPU/GPU/storage cost analysis
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — phased delivery plan
- [`docs/QUALITY_AND_TEST_STRATEGY.md`](docs/QUALITY_AND_TEST_STRATEGY.md) — future test strategy

No backend, GPU model, provider key, account, credit or payment is active.

---

## Quick start

```bash
cd site
python3 -m http.server 8899
```

Open `http://localhost:8899/`.

There is no build step, package manager or bundler. The app is static HTML, CSS and JavaScript.

---

## Tests

```bash
python3 tests/check_app.py
node tests/check_text.js
node tests/check_image.js
node tests/check_studio.js
node tests/check_webm.js
node tests/check_editor.js
node tests/check_renderer.js
node tests/check_multi_clip.js
python3 tests/check_renderer_browser.py
python3 tests/check_multi_clip_browser.py
```

The suites use only Python standard library and Node built-ins. `check_studio.js` reads the real studio data, copy, intelligence and render files at run time. `check_webm.js` exercises the real WebM duration patch. `check_editor.js` exercises the real editor validation and edit-plan module. `check_renderer.js` exercises the real local renderer limits and output planning. `check_multi_clip.js` exercises the real clip sequence model and sequence validation. `check_renderer_browser.py` and `check_multi_clip_browser.py` are real Chromium checks; they skip when Chromium is unavailable.

Total: **110 automated non-browser checks**, plus **62 optional real-browser checks** (29 single-clip and 33 multi-clip).

---

## Repository layout

```
site/                     public application, published directory
  index.html              independent homepage
  dashboard.html          local workspace dashboard
  studio.html             advertising workspace
  studio.css              studio design system
  app.css                 homepage and dashboard styles
  shell.js                navigation and local dashboard state
  integration.js          read-only integration descriptor
  studio-data.js          12 departments, formats, templates, plans, currencies
  studio-copy.js          copy and Creative Director engine
  studio-intel.js         GOLDEN Intelligence
  studio-render.js        poster, image and video renderer
  studio-video.js         local WebM duration metadata repair
  studio-editor.js        local real-video editor, clip list and sequence plan
  studio-editor.css       editor workspace styles
  studio-clips.js         ordered clip model, limits and sequence plan
  studio-renderer.js      local single-clip and multi-clip WebM render adapter
  studio-app.js           workspace controller
tests/
  check_app.py            static, link, security and workflow checks
  check_text.js           canvas text fitting checks
  check_image.js          plain-background removal checks
  check_studio.js         inherited studio engine checks
  check_webm.js           WebM duration metadata checks
  check_editor.js         real-video editor validation and edit-plan checks
  check_renderer.js       local renderer limits and output-plan checks
  check_multi_clip.js     multi-clip ordering, limits and sequence-plan checks
  check_renderer_browser.py  optional real Chromium single-clip check
  renderer_browser_test.js   browser harness loaded by the single-clip check
  check_multi_clip_browser.py optional real Chromium multi-clip check
  multi_clip_browser_test.js browser harness loaded by the multi-clip check
docs/                     architecture, features, security, decisions and provenance
  README.md               documentation index
  PRODUCTION_ENGINE.md    real video, voice and export blueprint
  AI_PRODUCTION_DIRECTOR.md
  TECHNOLOGY_AND_LICENSES.md
  INFRASTRUCTURE_AND_COST.md
  QUALITY_AND_TEST_STRATEGY.md
.github/workflows/        verification and manual Pages deployment
```

---

## Deployment

Deployment is **manual and not approved yet**.

`.github/workflows/pages.yml` publishes only `./site`. It has no push trigger. A person must start it from **Actions → Deploy static content to Pages → Run workflow** on `main`.

Do not deploy until the founder approves the public release.

---

## Commercial position

The application is prepared for:

- Free preview generation.
- Pay-per-advertisement.
- Basic, Professional, Business and Agency plans.
- GOLDEN Credits and five free AI uses for eligible new accounts.
- International display currencies including NGN, USD, GBP and EUR.
- Future payment-provider integration.

**No price, checkout, subscription, credit balance or paid API is active.** Pricing, the definition of one AI use, provider selection and payment terms require written founder decisions.

---

## Provenance

The studio engine was inherited from the GOLDEN DIGITAL repository:

- Repository: `godwinjonathan452-tech/golden-digital`
- Source branch: `agent/advertising-studio-v1` (local-only, not on GitHub)
- Source commit: `551dd3224e29c6097e60b6a9c90799a2cf6a5e9a`
- Parent studio commit: `22348ad`

The independent repository keeps a filtered history of the two Advertising Studio commits. The original repository was not modified. See `docs/PROVENANCE.md`.

---

## Founder

Built for **Godwin Jonathan**, founder and final project authority.
