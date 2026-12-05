# Architecture

**Current runtime:** v1.2.1 local-first browser app.
**Target:** approved platform expansion; backend not implemented. Browser-only Real Product Demonstration Editor milestones 1–3A exist, including ordered multi-clip trimming and a sequential local WebM render. See sections 8–12.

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
       ├─ studio-editor.js    local real-footage editor and edit plan
       ├─ studio-renderer.js  local MediaRecorder WebM render adapter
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
| `studio-editor.js` | Local real-footage selection, trim plan and edit-plan JSON | Upload or overwrite the source |
| `studio-renderer.js` | Local trimmed WebM render through `MediaRecorder`; 100 MB / 60 s / 1280 px limits | Claim FFmpeg, MP4 or server rendering |
| `studio-app.js` | UI state and user actions | Store paid keys |
| `shell.js` | Homepage/dashboard navigation and local summaries | Mutate studio drafts |
| `integration.js` | Describe current integration status | Perform authentication or payment |

Modules communicate through globals:

- `window.GOLDEN_STUDIO_DATA`
- `window.GOLDEN_STUDIO_COPY`
- `window.GOLDEN_STUDIO_INTEL`
- `window.GOLDEN_STUDIO_RENDER`
- `window.GOLDEN_STUDIO_VIDEO`
- `window.GOLDEN_STUDIO_EDITOR`
- `window.GOLDEN_STUDIO_RENDERER`
- `window.GOLDEN_ADVERTISING_INTEGRATION`

`studio-app.js` is the only module that wires DOM events and browser APIs.

## 3. Data flow

1. The user chooses a department, format, template and market.
2. The user uploads a product photo. The file is read locally into an image element.
3. `studio-app.js` reads the form and calls `studio-copy.js` and `studio-render.js`.
4. `studio-render.js` paints the poster or video frame on a canvas.
5. `studio-video.js` adds duration metadata to the recorded WebM before preview and download.
6. The Real Product Demonstration Editor reads a selected source video, validates metadata and stores a non-destructive trim plan.
7. `studio-renderer.js` renders the selected source range to WebM locally through `MediaRecorder`; the original source is never uploaded or overwritten.
8. `studio-intel.js` reviews the text and returns structured findings.
9. Downloads are generated from the canvas, text blobs, the edit plan and `MediaRecorder`.
10. Optional draft, brand and learning records are written to `localStorage`.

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

- `.github/workflows/ci.yml` runs the five test suites on pull requests, non-main pushes and manual runs.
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
- Local real-footage render supports single-clip and ordered multi-clip WebM: 100 MB per clip, 60 seconds per clip, 6 clips, 180 seconds total, 300 MB aggregate source, 1280 px longest edge, 30 fps, desktop-first. MP4, transitions, captions, voice-over mixing and cinematic scenes are not built.

---

## 8. Target platform architecture

**Status:** founder-approved scope; **backend not implemented**. The runtime remains v1.2.1, the existing browser-only application must keep working, and local browser editor milestones 1–3A now exist in `site/studio-editor.js`, `site/studio-clips.js` and `site/studio-renderer.js`.

The expansion adds a separate production platform behind the static studio. It does not replace the current pages, engine modules or tests.

```
                          GOLDEN AI ADVERTISING STUDIO
                                     |
              +----------------------+----------------------+
              |                                             |
       Static browser app                            Production platform
       (existing, free)                             (approved, later)
              |                                             |
     posters, copy, rule-based                    +--------+---------+
     director, local video, voice                 |                  |
              |                             API gateway          object storage
              |                             (FastAPI)            (originals,
              |                                  |                proxies,
              |                          +-------+-------+        renders)
              |                          |               |
              |                    PostgreSQL       job queue
              |                  (users, projects,  (Celery +
              |                   EDLs, ledgers)    RabbitMQ/Valkey)
              |                                          |
              |                             +------------+------------+
              |                             |                         |
              |                       CPU workers                 GPU workers
              |                  FFmpeg, ASR, TTS,          image/video generation,
              |                  segmentation                 presenters, lip-sync
              |                             |                         |
              +-----------------------------+-------------------------+
                                            |
                                  signed export downloads
```

### 8.1 Service boundaries

| Service | Owns | Must not own |
|---|---|---|
| Static studio | Public experience, local tools, previews | Provider keys, payments, other users' data |
| API gateway | Auth, validation, project state, signed URLs | Long-running renders |
| CPU worker | Proxy, transcode, captions, audio, MP4 export | Model weights that require a GPU |
| GPU worker | Generation, segmentation, presenters, lip-sync | Customer identity or payment records |
| Object storage | Immutable source, proxies, renders, exports | Public bucket access |
| PostgreSQL | Accounts, projects, EDLs, approvals, ledgers, audit records | Large media blobs |
| Queue | Durable jobs, retries, dead letters | Business logic |
| Director | Plans and specialist dispatch | Publishing, spending, final factual approval |

### 8.2 Four production methods

| ID | Method | Primary path | Phase |
|---|---|---|---|
| M-01 | Photo-to-video | Photo -> segmentation -> composition -> camera motion -> voice/captions -> export | 2 |
| M-02 | Real video-to-advertisement | Upload/record -> proxy -> analysis -> proposed EDL -> approval -> render | 1 |
| M-03 | AI video generation | Brief/photo -> GPU provider -> generated clip -> review -> assembly | 4 |
| M-04 | Hybrid | Real footage + photos + generated scenes + voice/music/captions | 2–4 |

The detailed pipeline, EDL and truthfulness rules are in [`PRODUCTION_ENGINE.md`](PRODUCTION_ENGINE.md).

### 8.3 Production director

The director is an orchestration layer above the specialists, not a single model. It coordinates:

- real demonstration editing;
- strategy and copy;
- product photography;
- voice, language and subtitles;
- presenters and lip-sync;
- AI scene generation;
- campaign variants and quality inspection.

It emits a reviewable plan and cannot bypass human approval, cost caps or rights checks. See [`AI_PRODUCTION_DIRECTOR.md`](AI_PRODUCTION_DIRECTOR.md).

### 8.4 Provider adapters

All external or heavyweight capabilities sit behind a typed adapter:

```
Director
  -> job request
       -> adapter.estimate()
       -> founder / user cost gate
       -> adapter.run()
       -> stored asset + provenance + cost record
```

Adapters exist for ASR, TTS, translation, segmentation, image generation, video generation, presenters, LLM planning and music. A provider can be replaced without changing the director's plan format.

The browser never holds a provider key. The static app may call only a same-origin API endpoint after an explicit founder-approved integration.

### 8.5 Data model

Core records:

| Record | Purpose |
|---|---|
| `users` / `workspaces` | Identity and tenant isolation |
| `brands` | Brand kit and voice |
| `products` | Product facts and evidence |
| `assets` | Immutable source, proxy, thumbnail, audio, generated clip |
| `projects` | Campaign brief and state |
| `edl_versions` | Versioned non-destructive edit decisions |
| `job_runs` | Queue state, provider, attempts, cost |
| `approvals` | Human gate decisions |
| `exports` | Format, hash, signed URL, retention |
| `consents` | Face, voice and testimonial permission |
| `licences` | Music, footage, model and provider records |
| `usage_ledger` | Future credits and paid usage; not active |
| `audit_events` | Security and production trace |

### 8.6 Job state

```
QUEUED -> VALIDATING -> ANALYSING -> AWAITING_REVIEW
       -> RENDERING -> INSPECTING -> AWAITING_APPROVAL -> READY
                                      \-> FAILED -> RETRY / CANCELLED
```

A render is final only after an approved EDL and a passed quality inspection. Partial or preview output is never presented as a deliverable.

---

## 9. Migration and compatibility

1. **Keep the static app.** The existing `site/` pages remain the free, local-first entry point.
2. **Do not rewrite the engine.** Reuse `studio-copy.js`, `studio-intel.js`, `studio-render.js` and `studio-video.js` where they solve the problem.
3. **Add the backend separately.** A-027 decides that the backend API, workers, migrations and backend tests live in a separate private service repository. They are not part of the published `site/`.
4. **Feature-flag the connection.** The static app must detect the absence of a backend and fall back to local tools.
5. **Do not loosen CSP globally.** Add only the approved API origin; keep `script-src 'self'`.
6. **Do not migrate local data silently.** If accounts arrive, offer an explicit import with consent.
7. **Keep the current tests green.** The 110 current non-browser checks remain the regression gate; the optional 62 real-browser checks (29 single-clip + 33 multi-clip) are separate.
8. **Do not activate payments or credits.** The commercial model is prepared, not live.

### 9.1 Known compatibility pressures

| Existing behaviour | Pressure from the expansion | Safe resolution |
|---|---|---|
| `connect-src 'self'` CSP | Backend API is a different origin | Add only the approved API origin; keep scripts same-origin |
| No build step or package manager | Editor complexity may invite a framework | Keep the static app build-free; add a separate editor app only with approval |
| Browser `MediaRecorder` video | Server FFmpeg produces final MP4 | Keep the local path as preview; do not remove it |
| Canvas video is generated, not real-footage editing | Real demonstration requires a timeline | Browser milestones 1–3A include ordered multi-clip real-footage trim and sequential WebM rendering; transitions, ASR, FFmpeg and MP4 export are not built. Do not pretend the canvas is one. |
| `localStorage` drafts | Accounts and cloud projects | Offer explicit import; never upload silently |
| Rule-based Creative Director | Advanced AI director | Keep the deterministic path and label any LLM path |
| 110 non-browser checks | Backend/media tests | Add tests; do not weaken the existing suite |
| Display-only plans/currencies | Credits and payments | Keep display-only until founder records pricing and payment decisions |
| No authentication | Multi-user workspaces | Do not add multi-user features before auth and tenant isolation |

---

## 10. Deployment modes

| Mode | What runs | Cost | Status |
|---|---|---|---|
| Local-only | Static site + browser tools | $0 | Current |
| Self-hosted pilot | Static site + API + CPU worker + Postgres + storage | Small monthly | Not built |
| Managed pilot | Same, with managed database/storage | Higher | Not built |
| GPU burst | CPU platform + on-demand GPU worker | Usage-based | Not built |
| Public commercial | Auth, payments, limits, support | Founder decision | Not approved |

The first implementation milestone is the self-hosted CPU pilot, not a public commercial launch.

---

## 11. Security boundary

The current app has no server and no network upload. A local browser video selection and preview path now exists, but the source file stays on the device. The expansion introduces personal footage, voices, faces and potentially payment records. That changes the threat model. A-030 sets the Phase 1 acceptance limits: 20 MB photos, 500 MB videos, 10-minute sources, 4K accepted source resolution, 60-second generated output and 2 simultaneous upload sessions per user. The 10 GB per-account logical quota is approved by A-031; temporary/incomplete uploads count toward it and use a reserve/convert/release lifecycle under A-032; abandoned incomplete uploads expire after 7 days (168 hours) from the last successful upload activity under A-033. Completed-asset retention and deletion are approved by A-034: 90 days for original photos, original videos, transcripts, captions, EDL versions and job metadata; 7 days for optimized editing copies, previews and proxies; 30 days for generated advertisements, exported videos and thumbnails. Retention starts after the last qualifying project activity; account deletion has a 30-day grace period; backups are retained 30 days; deletion receipts and audit logs are retained 2 years.

See [`SECURITY.md`](SECURITY.md) for the required controls: private storage, signed URLs, tenant isolation, consent, retention, deletion, FFmpeg sandboxing, provider key isolation and synthetic-media disclosure.

---

## 12. Architecture decisions still open

Backend repository boundary is decided in **A-027**: the public frontend remains in this repository; the backend will live in a separate private service repository. A-027 does not decide frontend repository visibility or choose the backend repository details. The exact backend repository name, owner, access rules and secret-management configuration are open as **O-029**; no backend repository exists.

Authentication provider is decided in **A-028**: Supabase Auth. Local development uses self-hosted GoTrue; the first hosted plan is Supabase Free, not activated.

Object storage is decided in **A-029**: SeaweedFS for initial local/self-hosted development; Cloudflare R2 as a future managed option subject to separate authorisation; S3-compatible adapter; private immutable sources. Retention and deletion are approved by **A-034**. Backup and disaster recovery are approved by **A-035 through A-041**: local self-hosted backups stored separately from primary data during development; daily automated backups plus backups before major migrations/risky changes; encrypted backups with keys stored separately; 24-hour RPO and 12-hour RTO targets, with 4 hours as a future target; monthly restore tests; and immediate administrator alerts on failure, integrity failure or insufficient storage. No backup or restore system is implemented. Key rotation and Object Lock/versioning remain open.

Codec posture is decided in **A-042**: H.264/AAC MP4 remains a required export format, but codec and container profiles must be separable from the timeline, EDL, render job and delivery layer so codecs can be changed or added without rebuilding the platform. Commercial codec patent clearance is deferred to a qualified pre-launch legal review in the intended markets and for the actual business model. No codec licence is purchased, no paid service is activated and no legal clearance is claimed.

The following are the open founder decisions recorded in [`DECISIONS.md`](DECISIONS.md). They are not all purely architectural, but no agent may resolve or invent any of them.

| ID | Open decision | Class |
|---|---|---|
| O-001 | Frontend repository public/private visibility | C |
| O-002 | Definition of one AI use | E |
| O-003 | Plan prices and currencies | E |
| O-004 | Payment provider, currencies and refund policy | E |
| O-005 | Five-free-AI-use offer and eligibility | E |
| O-006 | Approved AI providers and monthly cost cap | E |
| O-007 | GOLDEN DIGITAL link, embed or shared identity | E |
| O-008 | First public deployment timing | D |
| O-013 | Languages and voices validated first | E |
| O-014 | Whether synthetic presenters are offered, and consent/disclosure policy | E |
| O-017 | Monthly GPU cap for Phase 4 experiments | E |
| O-022 | French beta approval and quality reviewer | E |
| O-023 | Hausa/Yoruba research pilot, consent and review | E |
| O-024 | Domain and CDN arrangement | D |
| O-025 | Watermark on the pilot/free tier | E |
| O-029 | Exact backend repository name, owner, access rules and secret-management configuration | B |
| O-030 | GPL-2.0-or-later FFmpeg.wasm core bundling and compliance route | E |

**Resolved context:** O-016 is resolved by A-030; O-019 is resolved by A-043; O-020 is resolved by A-035 through A-041; O-021 is resolved by A-034; O-026 is resolved by A-031, O-027 by A-033 and O-028 by A-032. A-027 approves repository separation only; it does not decide frontend repository visibility (O-001) or the backend repository details (O-029). A-043 approves Mailpit for local capture only; hosted email remains deferred and unconfigured.

**Deferred, not O-numbered:** production hosting provider and data region are deferred by A-024; key rotation and Object Lock/versioning remain open under A-029; the codec patent legal review is a pre-launch gate under A-042. These are not approvals and must not be treated as resolved.

None of these may be invented by an agent. See [`DECISIONS.md`](DECISIONS.md).

---

## 13. Phase 1 concrete architecture (contract only)

**Status:** backend contract documented, **not implemented**. The browser editor milestone 1 is separate and does not satisfy this backend contract. See [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md).

### 13.1 Pilot topology

```
Caddy (443)
  |-- /api/*      -> FastAPI
  |-- /storage/*  -> SeaweedFS S3 gateway (signed only)
  |
  +-- FastAPI
        |-- Supabase Auth (JWT)
        |-- PostgreSQL
        |-- RabbitMQ
        |-- SeaweedFS
        +-- Celery worker (FFmpeg, faster-whisper, TTS, renderer)
```

Local-first Docker Compose. Future production hosting is deferred by A-024; no VPS, region, Kubernetes, GPU or paid API is selected or approved. The API and worker are separate containers. PostgreSQL, RabbitMQ and SeaweedFS are private.

### 13.2 Module boundaries for a future implementation

| Module | Responsibility | May not |
|---|---|---|
| `api` | Auth checks, quotas, project/EDL state, signed URLs | Decode media or hold a provider key in the browser |
| `ingest` | Hash, `ffprobe`, immutable promote, proxy | Edit the source or render final ads |
| `analyse` | ASR, transcript, rule-based cut proposal | Invent product facts or approve cuts |
| `render` | Captions, three MP4s, audio mix, inspection | Render an unapproved EDL |
| `auth` | Identity/session adapter | Own project data or media |
| `storage` | S3-compatible adapter, signed URLs | Public listing |
| `queue` | Durable jobs, retries, dead letters | Business rules |

`server/` and any future worker code must stay outside `site/`. The published static app remains unchanged.

### 13.3 Pipeline state

```
uploading -> verifying -> ready
                         -> analysing -> awaiting_review
                                           -> approved
                                              -> rendering -> inspecting -> ready
                                                             -> failed -> retry/dead-letter
```

A source is never edited. A render is reproducible only from the approved EDL and the original checksum.

### 13.4 Contract link

The API, storage, auth, EDL, export, language, quota, error and acceptance details are in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md). Decisions and unresolved items are in [`DECISIONS.md`](DECISIONS.md).
