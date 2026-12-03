# GOLDEN AI ADVERTISING STUDIO

**Version 1.2.1 — independent local-first application**

GOLDEN AI Advertising Studio turns one product photo into a professional advertising campaign: posters, headlines, descriptions, commercial scripts, storyboards, multi-scene video ads, subtitles and a local campaign pack.

This repository is a **separate application** from the GOLDEN DIGITAL website. It does not modify, replace or depend on the live GOLDEN DIGITAL site.

- **Founder and final authority:** Godwin Jonathan
- **Status:** local build, verified, not pushed and not deployed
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
| Browser voice preview | Working, device voices |
| Subtitle SRT export | Working |
| Brand Memory and local drafts | Working, browser storage |
| Marketplace draft | Local draft only |
| Accounts, cloud storage and payments | Not built |

The application never claims that an unconnected AI, voice, music, presenter or payment service is operational. Those gaps are labelled inside the studio.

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
```

The suites use only Python standard library and Node built-ins. `check_studio.js` reads the real studio data, copy, intelligence and render files at run time. `check_webm.js` exercises the real WebM duration patch.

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
  studio-app.js           workspace controller
tests/
  check_app.py            static, link, security and workflow checks
  check_text.js           canvas text fitting checks
  check_image.js          plain-background removal checks
  check_studio.js         inherited studio engine checks
  check_webm.js           WebM duration metadata checks
docs/                     architecture, features, security, decisions and provenance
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
