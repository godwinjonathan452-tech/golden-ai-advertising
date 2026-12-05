# Test register

## Commands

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

## Automated results

| Suite | Checks | Result | What it proves |
|---|---:|---|---|
| `tests/check_app.py` | 23 | PASS | Pages, required IDs, links, relative paths, local scripts, no network calls, no secrets, no paid endpoints, clean public directory, titles/version, positioning, dashboard state, department deep links, responsive navigation, touch targets, storage namespacing, identity spelling, runtime version consistency, integration descriptor and safe workflows |
| `tests/check_text.js` | 10 | PASS | The real `studio-render.js` wraps, fits, truncates and draws canvas text without overflow |
| `tests/check_image.js` | 3 | PASS | Plain-background removal clears a connected background and keeps the product centre opaque |
| `tests/check_studio.js` | 27 | PASS | The inherited engine still has 12 departments, distinct department language across six variations, complete copy, claims checks, formats, scenes, camera, intelligence, quality, market, adaptation and no unresolved placeholders |
| `tests/check_webm.js` | 5 | PASS | The real WebM duration patch inserts or updates Duration, preserves the Segment and updates Info size |
| `tests/check_editor.js` | 13 | PASS | The real editor module validates video files and metadata, enforces approved limits, normalizes trim ranges, keeps source/edit/output separate, and checks the page integration and no-network boundary |
| `tests/check_renderer.js` | 13 | PASS | The real renderer module enforces 100 MB / 60 s / 1280 px / 30 fps limits, validates ranges and file types, selects WebM codecs, separates source/edit/output, reports unsupported browsers and checks page integration and no-network boundaries |
| `tests/check_multi_clip.js` | 16 | PASS | The real clip model enforces 6 clips / 180 s / 300 MB aggregate / 60 s per clip, calculates durations, moves and removes clips without mutation, rejects invalid trims, builds a safe sequence plan, restores matching plans, and checks sequence validation and page integration |
| `tests/check_renderer_browser.py` | 29 | PASS | A real Chromium page records a synthetic WebM with audio, renders a 1.5 s trim, checks duration, dimensions, source audio, format, progress, playback, real download, muted output, cancel and corrupt-source error states. Skips only when Chromium is unavailable |
| `tests/check_multi_clip_browser.py` | 33 | PASS | A real Chromium page records two synthetic WebM clips with audio, loads both through the real multiple-file input, trims and reorders them, previews the sequence, renders one 2.0 s WebM with audio, downloads it, renders muted, cancels, saves the sequence plan, removes a clip and checks the 390 px layout |

**Total non-browser automated checks: 110 passed. Optional real-browser harness: 62/62 passed (29 single-clip + 33 multi-clip).**

## Real Product Demonstration Editor — browser milestone 1

| Check | Result |
|---|---|
| `node tests/check_editor.js` | **13/13 PASS** |
| Approved limits: 500 MB, 600 s, 2 s minimum, 4096 px maximum dimension | Pass |
| Photo and audio files rejected as video | Pass |
| Oversized and empty files rejected | Pass |
| 601 s, 1 s, 8K, unreadable duration and unreadable dimensions rejected | Pass |
| Trim clamping, rounding and minimum trim enforced | Pass |
| Edit plan separates source, edit instructions and output | Pass |
| Rendered output is explicitly `false`; no false claim | Pass |
| Source fingerprint is stable and changes with the source | Pass |
| Editor page IDs, `playsinline`, video accept list, CSS and script integration | Pass |
| No network calls, no file writes, object URLs revoked, source-preservation message present | Pass |
| Existing 68 legacy checks | 68/68 PASS |
| Desktop browser render at 1792×1000 | Pass; editor section visible and controls present |
| Mobile-width render at 390 px | Pass; one-column layout and no horizontal overflow observed in the captured page |
| Headless browser interaction test | **Pass** — a 2.2-second 320×240 WebM was generated with `MediaRecorder`, loaded through the real file input, previewed, and edited. Set-start/set-end from the playhead produced 0.5–1.8 s; the saved plan recorded source name, trim, mute, notes and `output.rendered: false`; the download path produced `browser-test-edit-plan.json` from a blob URL |
| Invalid file error state | **Pass** — a JPEG was rejected with the video-file message, the trim controls stayed disabled and the input was cleared |
| Real phone-camera video decode | **Not exercised** — no real phone video fixture was available in this environment |
| Frame-rate maximum (60 fps) | **Not validated client-side** — the browser API does not expose a reliable metadata value; backend validation remains required |
| Actual rendered clip export | **Not built in milestone 1** — milestone 1 exports an edit plan only; milestone 2 adds a local WebM render below |

**Honesty note:** the editor milestone is browser-only. It does not upload media, run ASR, run FFmpeg or create a backend job. The automated tests exercise the real validation and plan-building module, not a real phone video decode.

## Local WebM render — browser milestone 2

**Scope:** actual trimmed WebM rendering from the selected source, with optional source audio, a real download, muted rendering, cancellation and error states. No server, FFmpeg.wasm, MP4 or multi-clip render is involved.

| Check | Result |
|---|---|
| `node tests/check_renderer.js` | **13/13 PASS** |
| `python3 tests/check_renderer_browser.py` | **29/29 PASS** |
| Limits: 100 MB source, 60 s selected range, 1280 px longest edge, 30 fps, 0.1 s minimum | Pass |
| Output dimensions capped and kept even (1920×1080 → 1280×720; 1080×1920 → 720×1280) | Pass |
| WebM codec selection with audio and muted | Pass |
| Missing, empty, oversized, photo and non-video sources rejected | Pass |
| Reversed, too-short, outside and too-long ranges rejected | Pass |
| Unreadable duration and dimensions rejected | Pass |
| Source, edit instructions and output stay separate in the render plan | Pass |
| Unsupported browser is reported, not simulated | Pass |
| Synthetic 3-second source with an audio track recorded in Chromium | Pass — 10–11 chunks, about 71,717 bytes |
| Source loaded through the real file input | Pass — 3 s source, audio track present |
| Trim 0.5–2.0 s and render | Pass — completed; source file preserved |
| Rendered preview | Pass — 1.5 s, 320×240, `readyState=4`, visible |
| Rendered format | Pass — `video/webm;codecs=vp9,opus` · `mediarecorder-webm` |
| Source audio | Pass — metadata says “Source audio included”; playback decoded 12,467 audio bytes |
| Progress and output state | Pass — 100%; “Rendered WebM ready · 0:01.5 · 38–41 KB” |
| Real download | Pass — `product-with-audio-trim.webm`, 38,852–41,967 bytes across observed runs (about 38–42 KB, not fixed), EBML header `1A45DFA3` |
| Rendered preview playback | Pass — `currentTime` advanced to about 0.42 s |
| Muted render | Pass — “Muted by request”; no decoded audio bytes |
| Cancel render | Pass — status “Rendering cancelled”; preview hidden; download disabled |
| Corrupt source | Pass — browser decode error shown; no render claim |

**Honesty note:** the local render is a real WebM output and a real download. It is not MP4, not FFmpeg, not multi-clip, not captioned, not narrated and not a server-quality deliverable. The browser harness uses a synthetic source, not a real phone-camera fixture. The source and output never leave the device. FFmpeg.wasm is not bundled; see [`FFMPEG_WASM_EVALUATION.md`](FFMPEG_WASM_EVALUATION.md) and O-030.

## Multi-clip sequence — browser milestone 3A

**Scope:** ordered selection of up to six local clips, per-clip trim, reorder, remove, sequence preview, sequence edit-plan JSON and one sequential WebM render with optional source audio. No server, FFmpeg.wasm, MP4, transitions, ASR or generated scenes are involved.

| Check | Result |
|---|---|
| `node tests/check_multi_clip.js` | **16/16 PASS** |
| `python3 tests/check_multi_clip_browser.py` | **33/33 PASS** |
| Limits: 6 clips, 100 MB per clip, 60 s per clip, 180 s total, 300 MB aggregate, 1280 px longest edge, 30 fps | Pass |
| Ordered clip list, move up/down and remove without deleting source files | Pass |
| Per-clip trim state and total selected duration | Pass |
| Invalid clip, invalid range, too many clips and oversized sequence rejected | Pass |
| Sequence plan separates clips, edit instructions and output; no file or blob URL | Pass |
| Sequence plan restores only when the clip fingerprints match | Pass |
| Two synthetic 2.6 s clips with audio recorded in Chromium | Pass — about 48 KB each |
| Both clips loaded through the real multiple-file input | Pass — “2 clips loaded locally”; list shows 2 |
| Reorder and per-clip trims | Pass — order changed to `clip-two.webm,clip-one.webm`; total selected 2.0 s |
| Complete sequence preview | Pass — started and finished in order |
| Sequential render | Pass — 2.0 s, 320×240, `video/webm;codecs=vp9,opus`, `2 clips` |
| Source audio | Pass — metadata “Source audio included”; playback decoded 12,153 audio bytes |
| Real download | Pass — `clip-two-sequence-trim.webm`, 41,720–42,827 bytes across observed runs, EBML header `1A45DFA3` |
| Muted sequence | Pass — “Muted by request”; no decoded audio bytes |
| Cancel sequence | Pass — status “Rendering cancelled”; preview hidden; download disabled |
| Save and clear sequence plan | Pass — `golden-demo-sequence/v1` saved; output returns to “Not saved” |
| Remove clip | Pass — list drops to 1 card while the browser still holds both source files |
| Mobile layout at 390 px | Pass — `scrollWidth 390`, `innerWidth 390`, clip list 313 px |

**Honesty note:** the multi-clip output is a real sequential WebM and a real download. It is not MP4, not FFmpeg, not transitions, not captions, not narration and not a server-quality deliverable. The browser harness uses synthetic clips, not real phone-camera fixtures. Only one clip is decoded at a time, but all source files remain selected in memory. The source and output never leave the device. FFmpeg.wasm remains unbundled; O-030 remains open.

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

## Phase 1 technical-contract documentation verification

The Phase 1 contract changed documentation only. Documentation review checked that:

- every required workflow step has an API, state, error and retry rule;
- the original source is immutable and content-addressed;
- the EDL schema has validation and approval rules;
- the three export formats have dimensions, codec, audio and loudness targets;
- quotas, retention and spending limits are explicit;
- language support is separated by ASR, TTS and translation;
- claims are marked confirmed, recommended or assumption;
- no document claims that Phase 1 is implemented.

**No runtime file under `site/` or `tests/` was changed.**

## Documentation correction pass — 3 Dec 2026

The audit-follow-up corrections changed documentation only. Verification results:

| Check | Result |
|---|---|
| Relative documentation links | **No missing links** |
| External documentation URLs | **52/52 HTTP 200** |
| Broken citation URLs before correction | 3 unique URLs (5 references) |
| Broken citation URLs after correction | **0** |
| Storage figures reconciled | Historical pass: 10 GB per workspace, 160 GB host disk, later 100–500 GB tier; 10 GB later approved per account by A-031 |
| Source-minute calculation added | Yes — 0.5 GB per source-minute equivalent |
| Voice/TTS contract expanded | Yes — modes, genders, languages, consent, quality, fallback |
| Deletion/privacy contract expanded | Yes — account, workspace, source, render, backups, receipt |
| `tests/check_app.py` | **23/23 PASS** |
| `tests/check_text.js` | **10/10 PASS** |
| `tests/check_image.js` | **3/3 PASS** |
| `tests/check_studio.js` | **27/27 PASS** |
| `tests/check_webm.js` | **5/5 PASS** |
| **Total existing checks** | **68/68 PASS** |

No file under `site/` or `tests/` was modified. The 13 Phase 1 acceptance criteria remain **not executed**; the results above are documentation and existing-application checks only.

## Phase 1 technical-contract acceptance criteria — not executed

The contract in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) defines 13 measurable acceptance criteria. **No Phase 1 acceptance run has been performed.** The existing browser suite remains the only executed evidence in this repository.

| ID | Criterion | Planned evidence | Status |
|---|---|---|---|
| AC-01 | Seller uploads a valid video | Presigned PUT, asset `ready`, byte size match | Not executed |
| AC-02 | Original is preserved | Source SHA-256 matches upload; unchanged after renders | Not executed |
| AC-03 | `ffprobe` validates the file | Technical JSON; corrupt file rejected | Not executed |
| AC-04 | Proxy is generated | 720p proxy, duration within one frame, browser playback | Not executed |
| AC-05 | Transcript is produced | Monotonic transcript JSON; valid SRT/VTT | Not executed |
| AC-06 | Cut proposal is produced | At least one valid suggestion; rule-based label | Not executed |
| AC-07 | Seller approves cuts | Frozen version with approver/checksum; unauthorised blocked | Not executed |
| AC-08 | Versioned EDL is saved | Version increment; immutability; stale checksum rejected | Not executed |
| AC-09 | Captions are generated | Per-format SRT/VTT/burn-in; no overflow | Not executed |
| AC-10 | Three MP4s are produced | Exact dimensions/fps/codec/duration; `ffprobe` passes | Not executed |
| AC-11 | Secure downloads work | Authenticated URL; unauthorised/expired fails; audit | Not executed |
| AC-12 | Errors retry safely | Retry matrix; idempotency; no duplicate export | Not executed |
| AC-13 | Existing studio remains intact | All 110 current non-browser checks pass; no `site/` regression | Not executed for Phase 1; current 110 pass |

The acceptance gate is not satisfied until these are executed on a declared test environment and recorded here with real command output, fixture hashes and media metadata.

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

## Documentation preparation pass — 3 Dec 2026

**Scope:** documentation only; no runtime, backend, deployment or paid service.

| Check | Result |
|---|---|
| Six cross-document inconsistencies reviewed | 6/6 reconciled in documentation |
| Customer-support and incident-response document | Added; proposed only |
| Local-development plan | Added; not started |
| Open decision A-E classification | Added for O-001–O-025 plus C-01 note |
| Existing application tests | 68/68 pass |
| Documentation links | 52/52 external reachable; 0 missing relative |
| `site/` changes | None |
| `tests/` changes | None |
| Deployment or paid activation | None |

**Honesty note:** this pass does not prove a support desk, incident-response capability, backup restore, Docker stack or Phase 1 backend exists.

## Founder zero-budget hosting decision pass

**Scope:** documentation only. No backend, hosting, account, service or spending activation.

| Check | Result |
|---|---|
| O-009 recorded as A-024 | Pass |
| O-018 recorded as A-025 | Pass |
| Zero-budget policy recorded as A-026 | Pass |
| Unapproved $50 cap removed or explicitly marked not approved | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |
| Hosting/account/service activation | None |
| Real customer data | None |

**Honesty note:** this pass records decisions. It does not create a backend, start local containers, test a host, open an Oracle account, buy a VPS or deploy anything.

## O-010 backend repository boundary decision pass

**Scope:** documentation only. No repository was created or changed; no implementation or service activation.

| Check | Result |
|---|---|
| O-010 recorded as A-027 | Pass |
| O-010 removed from open table and A-E classification | Pass |
| Public frontend remains in `golden-ai-advertising` | Pass |
| Backend designated for separate private repository | Pass |
| Exact repository name/access rules left for separate founder approval | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |
| Repository creation or visibility change | None |
| Accounts/services/spending/deployment | None |

**Honesty note:** this pass records a decision. It does not create the backend repository, configure access, create secrets, start a backend, modify the frontend or deploy anything.

## O-011 Supabase Auth decision pass

**Scope:** documentation only. No Supabase project or account was created; no implementation or service activation.

| Check | Result |
|---|---|
| O-011 recorded as A-028 | Pass |
| Supabase Auth recorded as approved provider | Pass |
| Supabase Free plan recorded as initial hosted plan | Pass |
| Free-tier limits documented with official sources | Pass |
| Migration considerations documented | Pass |
| O-011 removed from open table and A-E classification | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |
| Supabase project/account/service activation | None |
| Paid service, spending or deployment | None |

**Honesty note:** this pass records a provider decision and planning notes. It does not create a Supabase project, configure auth, create keys, start a backend or deploy anything.

## O-012 object storage decision pass

**Scope:** documentation only. No storage service, account or bucket was created; no implementation or activation.

| Check | Result |
|---|---|
| O-012 recorded as A-029 | Pass |
| SeaweedFS approved for local/self-hosted development | Pass |
| R2 recorded as future option only | Pass |
| S3-compatible abstraction recorded | Pass |
| Immutable source requirement recorded | Pass |
| Private storage and time-limited access recorded | Pass |
| Historical pass: backup/retention/deletion/encryption/recovery outstanding items recorded; retention/deletion later approved by A-034 and backup/DR later approved by A-035 through A-041 | Pass |
| O-012 removed from open table and A-E classification | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |
| Storage/service/account/bucket activation | None |
| Paid service, spending or deployment | None |

**Honesty note:** this pass records a storage decision and outstanding requirements. It does not deploy SeaweedFS, create an R2 bucket, configure storage, create keys or start a backend.

## O-016 upload limits and storage requirements decision pass

**Scope:** documentation only. No upload, storage, validation, quota, cleanup or backend implementation was created.

| Check | Result |
|---|---|
| O-016 recorded as A-030 | Pass |
| 20 MB photograph limit recorded | Pass |
| 500 MB video limit recorded | Pass |
| 10-minute source limit recorded | Pass |
| 60-second generated output limit recorded | Pass |
| 4K accepted-source limit recorded, with no 4K processing/export requirement | Pass |
| 2 simultaneous upload sessions recorded | Pass |
| Resumable uploads and visible progress recorded | Pass |
| Type/size validation and malware/integrity checks recorded | Pass |
| Immutable originals and optimized editing/preview copies recorded | Pass |
| Abandoned-upload cleanup recorded | Pass |
| Per-account storage quotas recorded | Pass |
| Historical pass: O-026 was marked OPEN; later resolved by A-031 | Pass |
| Historical pass: abandoned-upload expiry marked OPEN / O-027; later resolved by A-033 | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |
| Service/account/storage activation | None |
| Paid service, spending or deployment | None |

**Honesty note:** this pass records approved limits and requirements. It does not implement uploads, storage, malware scanning, quota enforcement or cleanup.

## O-026 10 GB per-account logical quota decision pass

**Scope:** documentation only. No upload, storage, quota enforcement, cleanup or backend implementation was created.

| Check | Result |
|---|---|
| O-026 recorded as A-031 | Pass |
| 10 GB per-account logical quota recorded | Pass |
| Quota coverage list recorded | Pass |
| Logical-not-physical qualification recorded | Pass |
| Configurable quota recorded | Pass |
| No-double-counting rule recorded | Pass |
| Historical pass: temporary/incomplete-upload accounting marked OPEN / O-028; later resolved by A-032 | Pass |
| Historical pass: O-027 was OPEN; later resolved by A-033 | Pass |
| Immutable originals preserved | Pass |
| No paid storage dependency or service activation | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |

**Honesty note:** this pass records the approved quota and unresolved accounting details. It does not implement quota enforcement, upload handling or storage.

## O-028 temporary/incomplete-upload quota accounting decision pass

**Scope:** documentation only. No quota reservation, enforcement, upload handling, cleanup or backend implementation was created.

| Check | Result |
|---|---|
| O-028 recorded as A-032 | Pass |
| Temporary/incomplete data counts toward quota | Pass |
| Reservation-as-upload-progresses recorded | Pass |
| Reserved-to-permanent conversion recorded | Pass |
| Cancellation/expiry release recorded | Pass |
| No-double-counting rule recorded | Pass |
| User usage/remaining-quota display recorded | Pass |
| Concurrent reservation safety recorded | Pass |
| Idempotent release recorded | Pass |
| Historical pass: O-027 was OPEN; later resolved by A-033 as 7 days | Pass |
| No service activation or real-customer-data authorization | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |

**Honesty note:** this pass records the approved accounting policy. It does not implement quota reservation, enforcement, upload handling, cleanup or UI.

## O-027 7-day abandoned incomplete-upload expiry decision pass

**Scope:** documentation only. No cleanup job, upload handling, quota enforcement or backend implementation was created.

| Check | Result |
|---|---|
| O-027 recorded as A-033 | Pass |
| 7 days / 168 hours recorded | Pass |
| Timer starts from last successful upload activity | Pass |
| Cleanup eligibility recorded | Pass |
| Cleanup removes abandoned data | Pass |
| Reserved quota release recorded | Pass |
| Idempotent release recorded | Pass |
| A-031 10 GB quota and A-032 rules preserved | Pass |
| Resumable uploads preserved before expiry | Pass |
| 24-hour abandoned-upload figure superseded | Pass |
| No completed-upload retention policy changed | Pass |
| No service activation or real-customer-data authorization | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |

**Honesty note:** this pass records the approved expiry policy. It does not implement cleanup, upload handling, quota enforcement or storage.

## O-021 retention and deletion policy decision pass

**Scope:** documentation only. No deletion job, archival workflow, account-deletion flow, warning system, backup system or backend implementation was created.

| Check | Result |
|---|---|
| O-021 recorded as A-034 | Pass |
| Original product photographs 90 days | Pass |
| Original demonstration videos 90 days | Pass |
| Optimized editing copies 7 days | Pass |
| Preview files 7 days | Pass |
| Video proxies 7 days | Pass |
| Generated advertisements 30 days | Pass |
| Exported videos 30 days | Pass |
| Thumbnails 30 days | Pass |
| Transcripts 90 days | Pass |
| Captions and subtitles 90 days | Pass |
| EDL versions 90 days | Pass |
| Job metadata 90 days | Pass |
| Last qualifying project activity defined | Pass |
| Login does not reset retention | Pass |
| Automatic deletion after expiry recorded | Pass |
| Archiving does not extend retention | Pass |
| Archived restore limited by retention | Pass |
| Early deletion includes original, derived, preview, thumbnail and temporary copies | Pass |
| Account deletion 30-day grace and cancellation | Pass |
| Backup retention 30 days and restore re-applies deletion | Pass |
| Legal holds and audit logging | Pass |
| Consent withdrawal process | Pass |
| Deletion receipts and audit logs 2 years | Pass |
| No deleted media retained as proof | Pass |
| Equal free/premium protections | Pass |
| Pre-deletion warnings required | Pass |
| No warning schedule or channel invented | Pass |
| A-030, A-031, A-032 and A-033 preserved | Pass |
| O-021 removed from open decisions | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |

**Honesty note:** this pass records approved policy. It does not implement retention enforcement, automatic deletion, archiving, account deletion, warnings, backups, legal holds, consent withdrawal or deletion receipts.

## O-020 backup and disaster recovery policy decision pass

**Scope:** documentation only. No backup system, scheduler, encryption job, key manager, monitoring service, restore environment or test record was created.

| Check | Result |
|---|---|
| O-020 recorded as A-035 through A-041 | Pass |
| Local self-hosted backup storage approved | Pass |
| Backups stored separately from primary data | Pass |
| No paid cloud storage during initial development | Pass |
| Off-site backups deferred with separate authorization | Pass |
| Daily automated backups recorded | Pass |
| Extra backups before major migrations recorded | Pass |
| Extra backups before risky changes recorded | Pass |
| Backup integrity verification recorded | Pass |
| Failed verification reporting recorded | Pass |
| Failed backups never silently successful | Pass |
| Encrypt before storage recorded | Pass |
| Strong modern encryption recorded | Pass |
| Keys stored separately from backups | Pass |
| Key access restricted to authorized administrators | Pass |
| Keys never exposed in frontend code | Pass |
| RPO target 24 hours recorded as target | Pass |
| RTO target 12 hours recorded as target | Pass |
| 4-hour future RTO recorded as future objective | Pass |
| Monthly restoration tests recorded | Pass |
| Post-change restoration tests recorded | Pass |
| Restored databases and files verified | Pass |
| Deletions reapplied before serving users | Pass |
| Restoration tests, failures and corrective actions recorded | Pass |
| Backup failure alerts recorded | Pass |
| Integrity failure alerts recorded | Pass |
| Insufficient storage alerts recorded | Pass |
| Backup retention 30 days preserved from A-034 | Pass |
| A-030, A-031, A-032, A-033 and A-034 preserved | Pass |
| O-020 removed from open decisions | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |

**Honesty note:** this pass records approved policy. It does not prove a backup, encryption, monitoring or restore capability exists. No RPO or RTO has been measured.

## O-019 local email capture and hosted email deferral decision pass

**Scope:** documentation only. No Mailpit instance, SMTP configuration, credentials, hosted email provider, account or email flow was created.

| Check | Result |
|---|---|
| O-019 recorded as A-043 | Pass |
| Mailpit approved for local capture/testing | Pass |
| No real emails during local development | Pass |
| No hosted email provider selected or activated | Pass |
| Hosted delivery deferred until needed | Pass |
| Hosted provider selection requires separate founder approval | Pass |
| No paid email services, subscriptions, accounts or spending | Pass |
| Local Mailpit distinguished from hosted delivery | Pass |
| Hosted email disabled and unconfigured | Pass |
| O-019 removed from open decisions | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |

**Honesty note:** this pass records approved policy. It does not install Mailpit, configure SMTP, send email or implement authentication email delivery.

## Decision-register consistency correction pass

**Scope:** documentation only. No founder decision was resolved by this pass.

| Check | Result |
|---|---|
| A-030 stale “Open / pending” heading removed | Pass |
| O-016 remains resolved by A-030 | Pass |
| ROADMAP no longer lists upload/storage “limits” as open | Pass |
| French beta and TTS/voice inventory remain open | Pass |
| SECURITY no longer claims A-027 approved public visibility | Pass |
| O-001 remains open | Pass |
| O-029 created for backend repository details | Pass |
| A-027 separation approval preserved | Pass |
| No backend repository name chosen or repository created | Pass |
| Architecture open list matches DECISIONS.md | Pass |
| Roadmap open list matches DECISIONS.md | Pass |
| O-019 resolved status preserved | Pass |
| Existing application tests | 68/68 pass |
| `site/` changes | None |
| `tests/` changes | None |

**Honesty note:** this pass corrects documentation consistency. It does not resolve O-001, O-007, O-029 or any other open decision.
