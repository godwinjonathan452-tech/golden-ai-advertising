# AGENTS.md — GOLDEN AI ADVERTISING STUDIO

Read this file before changing the repository.

**Product:** GOLDEN AI ADVERTISING STUDIO
**Version:** 1.2.1
**Founder and final authority:** Godwin Jonathan
**Repository:** `godwinjonathan452-tech/golden-ai-advertising`
**Relationship to GOLDEN DIGITAL:** separate application; no merge, no shared deployment and no shared secrets.

---

## 1. Hard rules

1. **The founder decides.** Agents prepare and recommend; they do not merge, deploy, spend money, contact third parties or activate paid services.
2. **Never break the working application.** It is local and verified; improve in place.
3. **Never delete working features.** Preserve the inherited Advertising Studio engine and its tests.
4. **Never commit secrets.** No service-role keys, paid AI keys, private keys, passwords or personal data. The browser must never hold a paid key.
5. **Never claim unverified work.** If a feature is not connected or not tested, label it clearly.
6. **No paid API or payment activation** without written founder approval.
7. **No push, merge, pull request or deployment** without explicit founder approval.
8. **Automated checks are not proof of creative quality.** Human review is required before publishing an advertisement.
9. **Preserve scope.** Nothing approved may be removed or narrowed without founder approval.

---

## 2. Repository layout

```
site/                     the only published directory
  index.html              independent homepage
  dashboard.html          local workspace dashboard
  studio.html             advertising workspace
  studio.css              studio design system
  app.css                 homepage and dashboard styles
  shell.js                navigation and local dashboard state
  integration.js          read-only integration descriptor
  studio-data.js          departments, formats, templates, plans, currencies
  studio-copy.js          copy and Creative Director engine
  studio-intel.js         GOLDEN Intelligence
  studio-render.js        poster, image and video renderer
  studio-video.js         local WebM duration metadata repair
  studio-editor.js        local real-video editor, clip list and sequence plan
  studio-editor.css       editor workspace styles
  studio-clips.js         ordered clip model, sequence limits and plan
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
  PHASE_1_TECHNICAL_CONTRACT.md  Phase 1 API, storage, auth, EDL, exports and acceptance
  PRODUCTION_ENGINE.md    real video, voice and export blueprint
  AI_PRODUCTION_DIRECTOR.md
  TECHNOLOGY_AND_LICENSES.md
  INFRASTRUCTURE_AND_COST.md
  QUALITY_AND_TEST_STRATEGY.md
.github/workflows/        verification and manual Pages deployment
```

The backend API, workers, migrations and backend tests are **not** in this repository. A-027 records that they will live in a separate private service repository; no backend repository has been created.

---

## 3. Commands

```bash
# tests (run before every commit)
python3 tests/check_app.py
node tests/check_text.js
node tests/check_image.js
node tests/check_studio.js
node tests/check_webm.js
node tests/check_editor.js
node tests/check_renderer.js
node tests/check_multi_clip.js
python3 tests/check_renderer_browser.py   # optional; skips without Chromium
python3 tests/check_multi_clip_browser.py # optional; skips without Chromium

# local preview
cd site && python3 -m http.server 8899
```

There is no build step, no package manager and no bundler. Keep it that way unless the founder approves a change.

---

## 4. Conventions

- Static HTML, CSS and JavaScript only.
- All asset paths must be **relative**. The site may be served from a repository subpath.
- Escape user-supplied text before inserting it into HTML. The studio uses `textContent` and `escapeHTML()`; keep that discipline.
- Canvas text must use the fitting helpers in `studio-render.js` so it cannot overflow.
- New public features go in `site/`. Internal documentation and tests stay outside `site/`.
- Future backend, worker or GPU code must be additive and separate. Never publish server code or provider keys from `site/`.
- Browser storage keys use the `goldenAdvertising` prefix. Do not reuse GOLDEN DIGITAL keys.
- Do not add external scripts. The only external request is the Google Fonts stylesheet already allowed by the CSP.
- Do not add a paid dependency for a check. Tests use Python standard library and Node built-ins.

---

## 5. Current state

| Area | State |
|---|---|
| Homepage and dashboard | Working |
| Advertising workspace | Working |
| 12 departments | Working |
| Poster, copy and video tools | Working |
| GOLDEN Intelligence | Working, rule-based |
| Browser voice preview | Working, device voices |
| Accounts and cloud storage | Not built |
| Credits and payments | Not built |
| Paid AI text, image or video | Not connected |
| AI presenters and virtual models | Not connected |
| Marketplace submission | Draft only |
| Expanded production platform | Backend architecture and research only; not implemented |
| Real Product Demonstration Editor | Browser milestones 1–3A: up to 6 clips, per-clip trims, reorder, sequence preview and one local WebM render with optional source audio; no backend, FFmpeg, MP4, transitions or ASR |
| Phase 1 real-video contract | Browser milestones 1–3A implemented; backend pipeline not started |
| Existing automated checks | 110/110 non-browser checks passing; 62 optional browser checks (29 single-clip + 33 multi-clip) |
| Public deployment | Not performed |

**Deployment:** manual only through `.github/workflows/pages.yml`. It publishes `./site`. Never start it without explicit founder approval.

---

## 6. Before starting work

1. Read this file.
2. Read `docs/FEATURES.md` and `docs/DECISIONS.md`.
3. Check `docs/SECURITY.md` for the risk you may touch.
4. Run the test suite to confirm a clean baseline.
5. Work on a branch. Never commit directly to `main` unless the founder explicitly asks.

## 7. When finishing work

Report: goal, decisions, files changed, branch and commit, what was implemented, tests run and real results, deployment state, costs, risks and the single safest next step.

---

## 8. Operational notes

- **Browser caching hides local edits.** Serve on a new port or use a cache-busting query when verifying CSS or JavaScript.
- **Tests must exercise the real files.** `check_studio.js` and `check_text.js` read the actual modules at run time. Keep that property.
- **The suite is dependency-light.** `check_app.py` uses `html.parser` and `re`, not BeautifulSoup or PyYAML.
- **Third-party fonts are pinned through the CSS import and CSP.** Do not add another origin without a decision.
- **Never advertise an unbuilt feature.** The honest status labels are part of the product.
- **The source studio history was filtered from GOLDEN DIGITAL.** See `docs/PROVENANCE.md`; do not reintroduce unrelated site files.
