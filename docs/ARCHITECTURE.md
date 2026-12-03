# Architecture

## 1. Shape

GOLDEN AI Advertising Studio is a static, local-first web application. It has no server, no build step, no package manager and no database in this repository.

```
Browser
  ├─ site/index.html          public homepage
  ├─ site/dashboard.html      local workspace dashboard
  ├─ site/studio.html         advertising workspace
  ├─ site/app.css             homepage/dashboard shell
  ├─ site/shell.js            navigation + local dashboard state
  ├─ site/integration.js      read-only capability descriptor
  └─ studio modules
       ├─ studio-data.js      departments, formats, templates, plans, currencies
       ├─ studio-copy.js      copy, scripts, Creative Director
       ├─ studio-intel.js     product brief, quality, market, coach, learning
       ├─ studio-render.js    canvas posters, image tools, video frames, SRT
       ├─ studio-video.js     local WebM duration metadata repair
       └─ studio-app.js       DOM wiring, uploads, downloads, recording, storage
```

The public deployment publishes only `site/`.

## 2. Module boundaries

| Module | Responsibility | Must not do |
|---|---|---|
| `studio-data.js` | Static domain data | Read the DOM or call the network |
| `studio-copy.js` | Deterministic copy generation | Claim factual product performance |
| `studio-intel.js` | Rule-based review and planning | Pretend to be a trained AI model |
| `studio-render.js` | Canvas drawing and image processing | Upload images |
| `studio-video.js` | Local EBML duration repair for `MediaRecorder` WebM | MediaRecorder output |
| `studio-app.js` | UI state and user actions | Store paid keys |
| `shell.js` | Homepage/dashboard navigation and local summaries | Mutate studio drafts |
| `integration.js` | Describe current integration status | Perform authentication or payment |

Modules communicate through globals:

- `window.GOLDEN_STUDIO_DATA`
- `window.GOLDEN_STUDIO_COPY`
- `window.GOLDEN_STUDIO_INTEL`
- `window.GOLDEN_STUDIO_RENDER`
- `window.GOLDEN_STUDIO_VIDEO`
- `window.GOLDEN_ADVERTISING_INTEGRATION`

`studio-app.js` is the only module that wires DOM events and browser APIs.

## 3. Data flow

1. The user chooses a department, format, template and market.
2. The user uploads a product photo. The file is read locally into an image element.
3. `studio-app.js` reads the form and calls `studio-copy.js` and `studio-render.js`.
4. `studio-render.js` paints the poster or video frame on a canvas.
5. `studio-video.js` adds duration metadata to the recorded WebM before preview and download.
6. `studio-intel.js` reviews the text and returns structured findings.
7. Downloads are generated from the canvas, text blobs and `MediaRecorder`.
8. Optional draft, brand and learning records are written to `localStorage`.

No product photo, campaign or brand record leaves the browser.

## 4. Browser storage

| Key | Contents | Owner |
|---|---|---|
| `goldenAdvertisingDraftV1` | Last saved campaign draft | `studio-app.js` |
| `goldenAdvertisingBrandV1` | Brand name, tagline, palette, logo | `studio-app.js` |
| `goldenAdvertisingLearningV1` | Local campaign ratings | `studio-app.js` |
| `goldenAdvertisingLowDataV1` | Low-data preference | `studio-app.js` |

The dashboard reads the first three keys but does not write them. Keys are namespaced so they cannot collide with the GOLDEN DIGITAL site on the same `github.io` origin.

## 5. Integration seams for GOLDEN DIGITAL

The application is standalone today. The following seams are ready for a later, approved integration:

- **Link integration:** GOLDEN DIGITAL links to this application. No code change required.
- **Embed integration:** GOLDEN DIGITAL embeds a page in an iframe. The CSP and relative paths already support this; frame policy must be decided.
- **Shared identity:** a future auth adapter can populate a session before the studio loads. No adapter exists today.
- **Shared credits:** a future server-side credits API can replace the local-only placeholder. No balance or transaction is stored today.
- **Shared AI gateway:** a server-side proxy can own provider keys and expose approved jobs. The browser must never hold a paid key.
- **Module reuse:** the `studio-*` files are plain browser modules and can be copied or imported by an approved host.

`site/integration.js` publishes the current state as a frozen object. It reports `standalone-local`, `not-connected`, `draft-only` and `separate-repository`. A host must not treat those values as a promise that a service exists.

## 6. Deployment

- `.github/workflows/ci.yml` runs the three test suites on pull requests, non-main pushes and manual runs.
- `.github/workflows/pages.yml` is manual only and publishes `./site`.
- There is no automatic deployment on merge.
- Deployment is a founder decision.

## 7. Deliberate limits

- No backend, accounts, cloud storage or payment records.
- No paid AI provider.
- No AI presenter, virtual model or lip synchronisation.
- No licensed music library.
- No marketplace submission.
- No automatic social publishing.
- Background removal is a plain-background heuristic, not a segmentation model.
