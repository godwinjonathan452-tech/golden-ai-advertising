# Changelog

## 2 Dec 2026 — Real Product Demonstration Editor milestone 3A: ordered multi-clip sequence

**Goal:** extend the working single-clip local renderer to an ordered sequence of product clips, without a server, paid API, FFmpeg or MP4 export.

### Implemented

- Added `site/studio-clips.js`, a pure clip model for ordered clips, per-clip trims, duration/byte totals, move/remove, sequence plans and safe plan restoration.
- Added a **multiple-file** product-video input. Up to six clips can be selected in one picker action or added in later actions.
- Added a clip list with active-clip highlighting, file name, size, source duration, selected duration, edit, move up, move down and remove controls.
- Added per-clip trim state. Switching clips loads that clip into the existing source preview and keeps its own start/end range.
- Added sequence preview that plays the selected ranges in order.
- Added one sequential WebM render: one canvas capture stream, one audio graph and one `MediaRecorder`; the hidden video element switches from clip to clip.
- Added sequence limits: 6 clips, 100 MB per clip, 60 seconds per clip, 180 seconds total, 300 MB aggregate source, 1280 px longest edge, 30 fps.
- Preserved source audio when available and added an explicit mute path for the whole sequence.
- Added `golden-demo-sequence/v1` edit-plan JSON. It stores clip order, names, sizes, durations, trims and edit instructions; it never stores `File` objects or blob URLs.
- Added sequence plan restore only when every clip fingerprint matches, so a stale plan cannot be applied to different footage.
- Added stale-output invalidation when a clip is added, trimmed, reordered, removed, muted or annotated.
- Added honest error states for too many clips, too-long sequences, oversized aggregate sources, missing sources/URLs, invalid trims, unsupported audio capture and recorder failures.
- Added `tests/check_multi_clip.js` (16 checks), `tests/check_multi_clip_browser.py` (33 real Chromium checks) and `tests/multi_clip_browser_test.js`.
- Added both suites to CI.

### Files

- `site/studio-clips.js` — new ordered clip model, limits, sequence plan and plan matching.
- `site/studio-editor.js` — clip list, per-clip trim, reorder/remove, sequence preview, sequence render wiring and plan restore.
- `site/studio-renderer.js` — sequence validation and sequential canvas/MediaRecorder renderer.
- `site/studio.html` — multiple input, clip list, sequence summary, preview and render copy.
- `site/studio-editor.css` — clip list and mobile action styles.
- `site/index.html` — honest multi-clip capability copy.
- `tests/check_multi_clip.js`, `tests/check_multi_clip_browser.py`, `tests/multi_clip_browser_test.js` — new tests.
- `tests/check_app.py`, `tests/check_renderer.js`, `.github/workflows/ci.yml` — integration and CI updates.
- `README.md`, `AGENTS.md`, `docs/TEST_REGISTER.md`, `docs/CHANGELOG.md`, `docs/DECISIONS.md` (A-045), `docs/FEATURES.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/TECHNOLOGY_AND_LICENSES.md`, `docs/PHASE_1_TECHNICAL_CONTRACT.md`, `docs/PRODUCTION_ENGINE.md`, `docs/QUALITY_AND_TEST_STRATEGY.md`, `docs/LOCAL_DEVELOPMENT_PLAN.md`, `docs/INFRASTRUCTURE_AND_COST.md`, `docs/README.md` — status and evidence updates.

### Verification

- 23/23 static checks pass.
- 10/10 canvas text checks pass.
- 3/3 image checks pass.
- 27/27 engine checks pass.
- 5/5 WebM checks pass.
- 13/13 editor checks pass.
- 13/13 renderer checks pass.
- 16/16 multi-clip checks pass.
- **110/110 non-browser checks pass.**
- **62/62 optional real-browser checks pass** (29 single-clip + 33 multi-clip).
- The M2 single-clip browser harness was rerun after the sequence changes: **29/29 PASS**.
- The multi-clip browser harness recorded two synthetic 2.6-second WebM clips with audio, loaded both through the real multiple-file input, reordered and trimmed them to a 2.0-second sequence, previewed it, rendered one **2.0-second, 320×240 WebM** with `video/webm;codecs=vp9,opus`, and decoded **12,153 audio bytes**.
- The real sequence download produced `clip-two-sequence-trim.webm` with EBML header `1A45DFA3`; observed runs were **41,720–42,827 bytes**.
- Muted sequence render reported **0 decoded audio bytes**.
- Cancel returned “Rendering cancelled”, hid the preview and disabled the download.
- Sequence plan saved as `golden-demo-sequence/v1`; clearing it returned the output to “Not saved”.
- Removing a clip left both browser source files intact.
- The 390 px layout had `scrollWidth 390` against `innerWidth 390`, with no horizontal overflow.

### Boundaries

- The sequence output is WebM, desktop-first and limited to six clips. It is not MP4, FFmpeg, transitions, captions, narration or a server-quality deliverable.
- Clips are decoded one at a time, but all selected source files remain in memory. Large sequences can still exhaust a phone browser; the render control is disabled above the limits.
- No source or output is uploaded. No server, database, account, payment, AI service or paid dependency was added.
- No deployment was performed and no money was spent.
- FFmpeg.wasm remains blocked on O-030; no GPL core was added.
- M2 and M3A commits remain local until the founder authorizes a push.


## Unreleased — Real Product Demonstration Editor milestone 2: actual local WebM render

**Goal:** move from an edit-plan-only milestone to an actual edited video that the seller can preview and download, without a server, paid API or unreviewed GPL bundle.

### Implemented

- Added `site/studio-renderer.js`, a local `MediaRecorder` WebM render adapter behind a replaceable engine boundary.
- Added a **Render selected range** control, progress bar, live status, rendered preview, output metadata and download button to the Demo Editor.
- Added hard render limits: 100 MB source, 60-second selected range, 1280 px longest edge, 30 fps, 0.1 s minimum.
- Added source-audio capture when the browser exposes it, plus an explicit muted render path.
- Added a 320×240-to-1280 px contained canvas draw, so portrait and landscape sources keep their aspect ratio and even output dimensions.
- Added WebM duration repair through the existing `studio-video.js` patch before the blob is previewed or downloaded.
- Added cancel behaviour that stops the recorder, clears the partial result and leaves the source unchanged.
- Added explicit error states for missing/empty/oversized/non-video sources, unreadable duration or dimensions, invalid/short/outside/long ranges, unsupported browsers, blocked playback, recorder errors and empty output.
- Added rendered-output invalidation when the source, trim, mute flag or notes change, so a stale clip is never presented as current.
- Added `tests/check_renderer.js` with 13 checks and `tests/check_renderer_browser.py` with 27 real Chromium checks.
- Added the optional browser harness `tests/renderer_browser_test.js`; it is not loaded by the public application.

### FFmpeg.wasm decision

- Inspected `@ffmpeg/ffmpeg` 0.12.15 (MIT), `@ffmpeg/core` 0.12.10 and `@ffmpeg/core-mt` 0.12.10 (**GPL-2.0-or-later**).
- The official core build uses `--enable-gpl`, x264 and x265; the single-thread core is about 31 MB of WebAssembly; multithreading needs cross-origin isolation.
- The core is **not bundled, not downloaded and not operational**. The current CSP and GPL posture are unchanged.
- Recorded the evidence in `docs/FFMPEG_WASM_EVALUATION.md` and opened **O-030** for the founder's GPL/compliance decision.
- Recorded **A-044** for the MediaRecorder WebM implementation; MP4, FFmpeg, multi-clip, captions, cinematic scenes and AI video remain outside this milestone.

### Files

- `site/studio-renderer.js` — local render adapter and validation.
- `site/studio-editor.js` — render controls, progress, preview, download, cancel and invalidation.
- `site/studio.html` — render panel, preview, metadata, download and script include.
- `site/studio-editor.css` — render panel and responsive preview styles.
- `site/index.html` — honest capability copy updated for the local render.
- `tests/check_renderer.js` — 13 real-module renderer checks.
- `tests/check_renderer_browser.py` — 29-check real Chromium harness.
- `tests/renderer_browser_test.js` — browser harness script.
- `tests/check_editor.js`, `tests/check_app.py` — updated integration checks and CI coverage.
- `.github/workflows/ci.yml` — runs the renderer and optional browser checks.
- `docs/FFMPEG_WASM_EVALUATION.md`, `docs/DECISIONS.md`, `docs/FEATURES.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/PRODUCTION_ENGINE.md`, `docs/SECURITY.md`, `docs/TECHNOLOGY_AND_LICENSES.md`, `docs/PHASE_1_TECHNICAL_CONTRACT.md`, `docs/TEST_REGISTER.md`, `docs/QUALITY_AND_TEST_STRATEGY.md`, `README.md`, `AGENTS.md` — status and evidence updates.

### Verification

- 23/23 static checks pass.
- 10/10 canvas text checks pass.
- 3/3 image checks pass.
- 27/27 engine checks pass.
- 5/5 WebM checks pass.
- 13/13 editor checks pass.
- 13/13 renderer checks pass.
- **94/94 current checks pass.**
- **29/29 real-browser renderer checks pass.**
- A real Chromium page recorded a synthetic 3-second WebM with an audio track, loaded it through the real file input, trimmed 0.5–2.0 s and rendered a **1.5-second, 320×240 WebM** with `video/webm;codecs=vp9,opus`.
- The rendered preview reached `readyState=4`, played, and decoded **12,467 audio bytes** from the source audio.
- The real download produced `product-with-audio-trim.webm` with EBML header `1A45DFA3`; observed runs were **38,852–41,967 bytes** (about 38–42 KB, not fixed).
- A muted render completed and reported **0 decoded audio bytes**.
- Cancel returned “Rendering cancelled”, hid the preview and disabled the download.
- A corrupt source was rejected with the browser decode error and no render claim.
- The source file was preserved through the render.

### Boundaries

- The local render is WebM, single-clip and desktop-first. It is not MP4, FFmpeg, multi-clip, captioned, narrated or a server-quality deliverable.
- No source or output is uploaded. No server, database, account, payment or external AI service was added.
- No deployment was performed and no money was spent.
- FFmpeg.wasm remains blocked on O-030; no GPL core was added.


## Unreleased — Real Product Demonstration Editor milestone 1

**Goal:** begin application development with the smallest useful, testable browser milestone of the Real Product Demonstration Editor, without pretending a backend exists.

### Implemented

- Added the **Demo Editor** section to the Advertising Studio.
- Added phone-friendly video selection for MP4, WebM, MOV, M4V, OGG and 3GP files.
- Added local video preview with `playsinline`, metadata display and source-file preservation.
- Added client-side validation for the approved limits: 500 MB, 10 minutes, 2-second minimum and 4K maximum source dimension.
- Added error states for empty, oversized, non-video, undecodable, over-long, too-short and over-4K sources.
- Added a basic visual timeline, start/end trim controls, playhead controls and selected-range preview.
- Added a mute flag and editor notes.
- Added local edit-plan saving and JSON download.
- Added explicit separation between source media, editing instructions and output.
- Added `output.rendered: false` to every edit plan so the interface never claims a rendered clip exists.
- Added object-URL cleanup so the source preview does not leak browser memory.
- Added `tests/check_editor.js` with 13 checks and wired it into CI.

### Files

- `site/studio-editor.js` — editor validation, trim planning and local UI controller.
- `site/studio-editor.css` — responsive editor workspace.
- `site/studio.html` — editor section, navigation link, stylesheet and script.
- `tests/check_editor.js` — real-module editor checks.
- `tests/check_app.py` — required editor IDs and CI command check.
- `.github/workflows/ci.yml` — runs the editor checks.
- `docs/FEATURES.md`, `docs/PHASE_1_TECHNICAL_CONTRACT.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/PRODUCTION_ENGINE.md`, `docs/LOCAL_DEVELOPMENT_PLAN.md`, `docs/INFRASTRUCTURE_AND_COST.md`, `docs/QUALITY_AND_TEST_STRATEGY.md`, `docs/DECISIONS.md`, `docs/TEST_REGISTER.md`, `README.md` and `AGENTS.md` — status and evidence updates.

### Verification

- 23/23 static checks pass.
- 10/10 canvas text checks pass.
- 3/3 image checks pass.
- 27/27 engine checks pass.
- 5/5 WebM checks pass.
- 13/13 editor checks pass.
- **81/81 current checks pass.**
- Desktop browser render at 1792×1000 showed the editor section and controls.
- Mobile-width render at 390 px showed a one-column layout with no horizontal overflow observed.
- A headless Chromium interaction test generated a 2.2-second WebM, loaded it through the real file input, previewed it, set 0.5–1.8 s from the playhead, muted it, added notes, saved the edit plan and exercised the edit-plan download path. The browser interaction checks passed.
- A JPEG upload was rejected in the browser with the video-file message; the trim controls stayed disabled and the input was cleared.
- A real phone-camera video decode was **not exercised**; no real phone video fixture was available in this environment.
- Frame rate is **not validated** in this browser milestone; the backend remains responsible for the 60 fps acceptance check.

### Boundaries

- No upload, backend, database, account, payment, ASR, FFmpeg or rendered clip export was added.
- The source video is never overwritten; the edit plan references it by metadata and fingerprint.
- No external service was activated, no deployment was performed and no money was spent.

## Unreleased — decision-register consistency corrections

**Goal:** correct five documentation inconsistencies without resolving any founder decision or changing application code.

### Corrected

- **A-030:** replaced the stale “Open / pending founder decision” heading with “Related approvals”. O-016 remains resolved; A-031 approved the 10 GB quota, A-032 temporary accounting and A-033 abandoned-upload expiry.
- **ROADMAP:** removed “limits” from the Phase 1 founder decisions still required. Upload, storage and retention limits are approved by A-030 through A-034. French beta and TTS/voice inventory remain open.
- **SECURITY:** removed the claim that A-027 approved public frontend repository visibility. A-027 approves repository separation only; O-001 remains open.
- **O-029:** created a numbered open decision for the exact backend repository name, owner, access rules and secret-management configuration. A-027 still approves a separate private backend repository; no name is chosen and no repository is created.
- **ARCHITECTURE and ROADMAP:** reconciled their open-decision lists with `DECISIONS.md`, including O-001, O-007, O-019’s resolved status and O-029.

### Verification

- No application code, `site/` files, tests or configuration changed.
- No repository was created, named or configured.
- No external service was activated and no money was spent.

## Unreleased — O-019 local email capture and hosted email deferral approved

**Goal:** record the founder-approved local email testing approach without selecting, configuring or activating a hosted email provider.

### Recorded

- **A-043:** Mailpit is approved for local development email capture and testing.
- No real emails are sent during local development.
- No hosted email provider is selected or activated.
- Hosted email delivery is deferred until real hosted account-verification or password-reset emails become necessary.
- Any hosted email provider selection or activation requires separate founder approval.
- No paid email services, subscriptions, accounts or spending are authorized.
- Mailpit is a local test sink only and must not be treated as production delivery.
- Hosted email remains disabled and unconfigured.
- O-019 is resolved and removed from the open decisions.

### Verification

- No `site/` or `tests/` files changed.
- No Mailpit instance, SMTP credentials, hosted email provider, account or external service was created.
- No real email was sent and no money was spent.

## Unreleased — O-015 codec patent clearance posture approved

**Goal:** record the founder-approved H.264/AAC patent-licensing posture without purchasing licences, claiming legal clearance or changing export code.

### Recorded

- **A-042:** H.264/AAC MP4 remains a required export format in the product vision.
- Commercial codec patent clearance is deferred until before commercial launch.
- Export architecture must remain codec-flexible so codecs can be changed or added without rebuilding the platform.
- No codec patent licences are purchased now.
- No paid commitments, service activation or spending are authorized.
- Commercial H.264/AAC distribution must not be described as legally cleared before review.
- Before commercial launch, a qualified legal review must cover applicable codec patent obligations in the intended markets and the actual platform business model.
- A-021 remains in force: 9:16, 1:1 and 16:9 MP4 exports at 30 fps, H.264/AAC, -14 LUFS.
- O-015 is resolved and removed from the open decisions.
- The pre-launch legal review remains an unresolved legal gate, not an open architecture decision.
- No legal opinion, exemption, licence price or worldwide clearance is claimed.

### Verification

- No `site/` or `tests/` files changed.
- No export codec, application code or configuration changed.
- No codec licence, paid service, external account or deployment was activated.

## Unreleased — O-020 backup and disaster recovery policy approved

**Goal:** record the founder-approved backup and disaster recovery architecture without implementing backups, encryption, monitoring or restore workflows.

### Recorded

- **A-035:** local self-hosted backups during development, stored separately from primary application data; no paid cloud storage initially; secure off-site backups later only with separate founder authorization.
- **A-036:** daily automated backups; extra backups before major database migrations and risky system changes; integrity verification after creation; failed verification reported; failed backups never silently classified as successful.
- **A-037:** encrypt backups before storage with strong modern encryption; keys stored separately from backup files; key access restricted to authorized administrators; keys never exposed in frontend code.
- **A-038:** initial **24-hour RPO** target; data loss should not exceed 24 hours; target, not verified achievement; validate through actual backup and recovery testing.
- **A-039:** initial **12-hour RTO** target; **4-hour** future improvement target; neither is a current guarantee; validate through recovery testing.
- **A-040:** monthly restoration tests, repeated after major backup-system changes; verify restored databases and files; reapply recorded deletion requests before serving users; record every test, failure and corrective action.
- **A-041:** immediate administrator alerts on backup failure, integrity failure or insufficient storage; record failures and recovery actions; never silently classify a failed backup as successful.
- **A-034 preserved:** backup retention remains **30 days**; deleted data may remain in existing backups until expiry; restores reapply recorded deletions; backups must be securely protected.
- O-020 is resolved and removed from the open decisions.
- No backup, scheduler, encryption, key-management, monitoring, restore or alerting system is implemented.
- No paid cloud storage, VPS, Oracle, R2, monitoring, encryption, GPU or API service is activated.

### Verification

- No `site/` or `tests/` files changed.
- No real customer data processed.
- RPO and RTO remain unverified targets.

## Unreleased — O-021 retention and deletion policy approved

**Goal:** record the founder-approved retention and deletion policy without implementing deletion jobs, archival, account-deletion workflows, warnings, backups or storage changes.

### Recorded

- **A-034 / O-021:** approved retention by asset category.
- Original product photographs: **90 days**.
- Original demonstration videos: **90 days**.
- Optimized editing copies: **7 days**.
- Preview files: **7 days**.
- Video proxies: **7 days**.
- Generated advertisements: **30 days**.
- Exported videos: **30 days**.
- Thumbnails: **30 days**.
- Transcripts: **90 days**.
- Captions and subtitles: **90 days**.
- EDL versions: **90 days**.
- Job metadata: **90 days**.
- All periods begin after the last qualifying project activity.
- Uploading/replacing content, editing/modifying an advertisement, generating a new advertisement, updating captions/voiceovers/subtitles and saving project changes reset the countdown. Login does not.
- Eligible assets are automatically deleted after their retention periods.
- Archiving does not extend retention; archived files keep their deadlines; restore is limited to files still within retention.
- Early deletion includes originals, derived copies, previews, thumbnails and temporary copies, subject to valid legal holds; users receive confirmation.
- Account deletion has a **30-day grace period**, supports cancellation/recovery, and then permanently deletes associated projects, original media and derived assets subject to legal requirements.
- Backup retention is **30 days**; backups are secured; deleted data may remain until expiry; restore must reapply recorded deletions before serving users.
- Valid legal holds pause deletion only for covered data, restrict access, resume after formal release and are audit-logged.
- Consent withdrawal stops affected processing, deletes data without a valid reason to retain, preserves only legally required data and records the actions.
- Deletion receipts and audit logs are retained **2 years**; records include request date, affected categories, status and completion date; deleted media is not retained as proof; access is restricted.
- Free and premium accounts receive identical retention and deletion protections.
- Users receive warnings before permanent deletion; no warning schedule or channel is specified by A-034.
- A-030 upload limits, A-031 10 GB quota, A-032 reservation accounting, A-033 abandoned incomplete-upload expiry and immutable-original requirements remain in force.
- A-022 is marked as a historical recommendation superseded by A-034; the failed/temporary 24-hour figure remains unapproved.
- O-021 is resolved and removed from the open decisions.

### Verification

- No `site/` or `tests/` files changed.
- No service, account, storage, upload, hosting, API, GPU, subscription, payment or deployment activated.
- No backend deletion or storage functionality implemented.

## Unreleased — O-027 7-day abandoned incomplete-upload expiry approved

**Goal:** record the founder-approved abandoned incomplete-upload expiry without implementing cleanup or upload handling.

### Recorded

- **A-033 / O-027:** abandoned incomplete uploads expire after **7 days (168 hours)**.
- The inactivity timer starts from the **last successful upload activity**.
- At the threshold, the incomplete upload becomes eligible for cleanup.
- Cleanup removes the abandoned incomplete-upload data.
- Cleanup releases the upload's reserved quota.
- Reservation release is idempotent; repeated cleanup or expiry processing must not release the same reservation twice.
- The policy works with A-031's 10 GB quota and A-032's reservation/accounting rules.
- Resumable uploads remain available, and an interrupted upload may be continued before expiry.
- The earlier 24-hour abandoned-upload figure is superseded.
- No completed-upload retention or deletion policy was changed.
- No cleanup job, upload handling, quota enforcement, storage service or backend functionality was created or activated.
- No real customer data is authorized.

### Reconciled

- Removed O-027 from the open decision table and A–E classification.
- Updated the contract, architecture, security, commercial, roadmap, production-engine, infrastructure, changelog and test-register references.
- Preserved A-029, A-030, A-031 and A-032, including the 10 GB quota, upload limits and quota-accounting rules.
- Preserved all four production methods, 15 features, 12 departments, the static studio and all 68 checks.

### Verification

- No `site/` or `tests/` files changed.
- No service, account, storage, upload, hosting, API, GPU, subscription, payment or deployment activated.

## Unreleased — O-028 temporary/incomplete-upload quota accounting approved

**Goal:** record the founder-approved quota-accounting policy without implementing quota reservation or enforcement.

### Recorded

- **A-032 / O-028:** temporary and incomplete uploaded data counts against the 10 GB logical quota.
- Quota is reserved as an upload progresses.
- Successful completion converts reserved usage into permanent storage usage.
- Cancellation or expiry releases the reservation.
- The same stored object is never double-counted.
- Users see storage usage and remaining available quota.
- Reservations must be atomic so concurrent uploads cannot exceed the quota.
- Completion must not count reserved and permanent usage twice; release must be idempotent.
- The exact abandoned incomplete-upload expiry was **O-027** at that point; it was later resolved by A-033 as 7 days (168 hours).
- No quota reservation, enforcement, upload handling, cleanup, UI indicator or backend implementation was created.
- No storage service was activated; this is not authorization to accept real customer data.

### Reconciled

- Removed O-028 from the open decision table and A–E classification.
- Updated the contract, architecture, security, commercial, roadmap, production-engine, infrastructure, changelog and test-register references.
- Preserved all four production methods, 15 features, 12 departments, the static studio and all 68 checks.

### Verification

- No `site/` or `tests/` files changed.
- No service, account, storage, upload, hosting, API, GPU, subscription, payment or deployment activated.

## Unreleased — O-026 10 GB per-account logical quota approved

**Goal:** record the founder-approved logical storage quota without activating or implementing storage.

### Recorded

- **A-031 / O-026:** initial **10 GB per-account logical storage quota**.
- The quota covers all stored files belonging to the account/workspace: original product photographs, original demonstration videos, optimized editing copies, preview copies and proxies, generated advertisements and exported outputs, and other stored project assets.
- It is a logical quota, not a claim that 10 GB of physical storage is available.
- The quota must be configurable and changeable without rebuilding the application.
- Account quota accounting must avoid double-counting the same object.
- Whether temporary/incomplete uploads count toward quota was **O-028** at that point; it was later resolved by A-032.
- **O-027**, the exact abandoned incomplete-upload expiry, was open at that point; it was later resolved by A-033 as 7 days (168 hours).
- Original source assets remain immutable; no paid storage dependency was introduced.
- SeaweedFS, Cloudflare R2 and other storage services remain unactivated.
- This approval is not authorization to accept real customer data.

### Reconciled

- Removed O-026 from the open decision table and A–E classification.
- Added O-028 for temporary/incomplete-upload quota accounting; later resolved by A-032.
- Updated the contract, architecture, security, commercial, roadmap, production-engine, infrastructure, changelog and test-register references.
- Preserved all four production methods, 15 features, 12 departments, the static studio and all 68 checks.

### Verification

- No `site/` or `tests/` files changed.
- No service, account, storage, upload, hosting, API, GPU, subscription, payment or deployment activated.

## Unreleased — O-016 Phase 1 upload limits and storage requirements approved

**Goal:** record the founder-approved Phase 1 limits and storage requirements without implementing or activating anything.

### Recorded

- **A-030 / O-016:** maximum product photograph 20 MB per file; maximum short demonstration video 500 MB per file; maximum original demonstration-video duration 10 minutes; maximum generated advertisement duration 60 seconds; maximum accepted source resolution 4K; maximum simultaneous upload sessions 2 per user.
- The 4K limit is an acceptance limit for source uploads, not a requirement to process or export every video at 4K.
- Storage requirements: resumable uploads, visible progress, automatic file-type and file-size validation, malware and file-integrity checks, immutable original sources, separate optimized editing/preview copies, abandoned-upload cleanup and per-account storage quotas.
- **O-026** was open at that point; it was later resolved by A-031 as a 10 GB per-account logical quota.
- **O-027** was open at that point: the exact abandoned incomplete-upload expiry was not approved. It was later resolved by A-033 as 7 days (168 hours).
- Both values must remain configurable.
- No upload, storage, validation, malware scanner, quota enforcement, cleanup job or backend implementation was created.

### Reconciled

- Removed O-016 from the open decision table and A–E classification.
- Updated the contract, architecture, security, production-engine, commercial, roadmap, infrastructure, changelog and test-register references.
- Preserved all four production methods, 15 features, 12 departments, the static studio and all 68 checks.

### Verification

- No `site/` or `tests/` files changed.
- No service, account, storage, upload, hosting, API, GPU, subscription, payment or deployment activated.

## Unreleased — O-012 object storage backend approved

**Goal:** record the founder’s approval of the storage boundary without activating or deploying storage.

### Recorded

- **A-029 / O-012:** SeaweedFS is approved for initial local/self-hosted development storage.
- Cloudflare R2 is approved only as a possible future managed option, subject to separate founder authorisation.
- The application must use an S3-compatible storage abstraction.
- Original uploads remain immutable source assets.
- Storage remains private, with controlled access and time-limited upload/download URLs.
- Backup, retention, deletion, encryption and recovery requirements remain outstanding where not approved.
- No SeaweedFS deployment, Cloudflare account, R2 bucket, hosting or storage purchase is approved.

### Reconciled

- Removed O-012 from the open decision table and A–E classification.
- Updated the contract, architecture, security, roadmap, local-development, external-services, technology, infrastructure, changelog and test-register references.
- Preserved all four production methods, 15 features, 12 departments, the static studio and all 68 checks.

### Verification

- No `site/` or `tests/` files changed.
- No storage service, account, bucket, hosting, API, GPU, subscription, payment or deployment activated.

## Unreleased — O-011 Supabase Auth approved

**Goal:** record the founder’s approval of Supabase Auth and document the Free-plan boundary without activating a project.

### Recorded

- **A-028 / O-011:** Supabase Auth is the approved preferred authentication provider.
- Initial hosted plan: **Supabase Free**, when separately authorised.
- No Supabase project is activated or configured.
- Local development uses free/open-source Supabase Auth/GoTrue.
- Free-plan limits documented: 2 active projects, 50,000 MAU, 500 MB database, 1 GB file storage, 5 GB egress, 5 GB cached egress, 500,000 Edge Function invocations, community support, project pause after one week inactivity, no automatic backups, no PITR and no SSO.
- Migration considerations documented: stable user mappings, auth export, password/MFA compatibility, non-portable sessions and tokens, BFF abstraction and synthetic migration tests.
- No paid auth service, project, account, subscription or upgrade is approved.

### Reconciled

- Removed O-011 from the open decision table and A–E classification.
- Updated the contract, architecture, security, roadmap, local-development plan, external-services, technology, changelog and test-register references.
- Preserved all four production methods, 15 features, 12 departments, the static studio and all 68 checks.

### Verification

- No `site/` or `tests/` files changed.
- No Supabase project, account, hosting, API, GPU, subscription, email, payment or deployment activated.

## Unreleased — O-010 backend repository boundary approved

**Goal:** record the founder’s approval of Option A without creating a repository, changing visibility or starting implementation.

### Recorded

- **A-027 / O-010:** the public frontend, documentation and existing tests remain in `golden-ai-advertising`; the backend API, workers, migrations, backend tests, deployment configuration and contracts will live in a separate private service repository.
- The exact backend repository name, owner, access rules and secret-management configuration require separate founder approval.
- No backend repository was created; no repository visibility was changed.
- A private repository is not a security guarantee; access control, 2FA, secret management and server-side authorization remain mandatory.
- GOLDEN DIGITAL integration remains a separate decision; no repository merge or shared secret is approved.

### Reconciled

- Removed O-010 from the open decision table and A–E classification.
- Updated architecture, security, roadmap, local-development and AGENTS references.
- Preserved all four production methods, 15 features, 12 departments, the static studio and all 68 checks.

### Verification

- No `site/` or `tests/` files changed.
- No repository, account, hosting, API, GPU, subscription, email, payment or deployment activated.

## Unreleased — founder-approved zero-budget hosting decisions

**Goal:** record the founder’s zero-budget hosting decisions without starting implementation or activating anything.

### Recorded

- **A-024 / O-009:** development begins locally; no production hosting provider or data region is selected; production hosting is deferred until deployment planning; future worldwide deployment and local-to-cloud migration must not require a complete rebuild.
- **A-025 / O-018:** Oracle Cloud Always Free may be evaluated later as a staging option; it is not approved for activation now; no Oracle account, Oracle service or VPS purchase; local development is the immediate priority.
- **A-026:** zero-budget development policy — **$0** service budget; free/open-source only; no paid hosting, APIs, GPUs, subscriptions, email or payment services; no borrowing or spending; the proposed **$50/month cap is not approved**; no real customer data during development.

### Reconciled

- Removed the unapproved $50 cap from hosting and infrastructure cost policy.
- Marked the old A-015 single-VPS recommendation as superseded research, not an activation recommendation.
- Kept hosting alternatives and future cost estimates as planning references only.
- Updated the contract, infrastructure, external-services and decision registers to match A-024/A-025/A-026.

### Preserved

- All four production methods.
- All 15 approved features.
- All 12 existing departments.
- The existing static studio and all 68 checks.

### Verification

- No `site/` or `tests/` files changed.
- No backend, hosting, account, email, API, GPU, subscription, payment or deployment activated.
- No real customer data used.

## Unreleased — decision preparation and operational plan

**Goal:** prepare Phase 1 for founder review without implementing or activating anything.

### Fixed

- Reconciled six cross-document inconsistencies:
  - T1 cost estimate is labelled unconstrained; no paid service or spending cap is approved.
  - Production Engine upload limits now point to O-016 and the contract proposal.
  - Production Engine loudness target is -14 LUFS.
  - Production Engine EDL narration now uses the contract narration object; WebM is labelled future-only.
  - Production Engine 12-point checklist is labelled a milestone summary; the contract's 13 criteria are the formal gate.
  - O-008 now distinguishes a documentation branch/PR from a public deployment.

### Added

- `docs/CUSTOMER_SUPPORT_AND_INCIDENT_RESPONSE.md`: proposed complaint, failed-processing, upload/download, data-exposure, account-compromise, deletion, outage, restore, investigation, notification and incident-record procedures. Nothing is implemented.
- `docs/LOCAL_DEVELOPMENT_PLAN.md`: proposed local Docker Compose services, synthetic-fixture rules, testing strategy and recovery procedures. No service is started.
- A-E dependency classification for every open founder decision in `docs/DECISIONS.md`.

### Preserved

- All four production methods.
- All 15 approved features.
- All 12 existing departments.
- All 68 existing checks and the existing static studio.

### Verification

- No `site/` or `tests/` files changed.
- No backend, deployment, merge, paid service or production customer data.

## Unreleased — documentation corrections (audit follow-up)

**Goal:** correct issues found in the independent PR #3 review without changing the implementation scope.

### Fixed

- Repaired three broken citation URLs:
  - Stability `generative-models` licence: `LICENSE` → `LICENSE-CODE`.
  - Stability `sd3.5` licence: `LICENSE` → `LICENSE-CODE`.
  - Piper voice catalogue: `master/VOICES.md` → `blob/master/VOICES.md`.
- Reconciled the 10 GB workspace quota, 160 GB pilot disk and 100–500 GB later shared tier.
- Replaced “a few hundred uploaded minutes” with a source-minute-equivalent calculation.
- Added narration modes, natural-narration requirements, male/female coverage rules, multilingual limits, consent/rights, audio-quality checks and fallback.
- Expanded account, workspace, source-video and render deletion, backup limitations, deletion confirmation and privacy requirements.
- Made the recorded-video demonstration path and the four production methods explicit so no approved scope is lost.

### Preserved

- Photo-to-video, real video-to-advertisement, AI video generation and hybrid advertising.
- All 15 approved features and the existing 12 departments.
- All existing browser functionality and all 68 tests.
- No `site/` or `tests/` changes; no backend, deployment or paid service.

### Verification

- 68/68 existing automated checks pass.
- 52/52 external documentation URLs responded successfully in the correction check.
- No broken relative documentation links.

## Unreleased — Phase 1 technical contract (documentation only)

**Goal:** make the real-video workflow technically achievable without implementing it, deploying it or activating paid infrastructure.

### Added

- `docs/PHASE_1_TECHNICAL_CONTRACT.md`: hosting, storage, accounts, upload, ffprobe, proxy, transcript, rule-based cut proposal, seller approval, versioned EDL, captions, audio, three MP4 exports, signed downloads, errors, retries, quotas, languages and acceptance criteria.

### Changed

- `docs/DECISIONS.md`: added A-015–A-023 and new open decisions for Phase 1 hosting, storage, auth, processing, languages, cost limits, exports, retention and acceptance.
- `docs/ARCHITECTURE.md`: added the Phase 1 pilot topology, module boundaries and pipeline state.
- `docs/ROADMAP.md`: marked the Phase 1 contract complete and implementation not started; added limits and the 13-criterion release gate.
- `docs/INFRASTRUCTURE_AND_COST.md`: added hosting comparison, Phase 1 cost envelope and hard limits.
- `docs/SECURITY.md`: added Phase 1 account, session, upload, signed-download, retention and release-gate controls.
- `docs/TEST_REGISTER.md`: added the Phase 1 acceptance matrix, explicitly **not executed**.
- `docs/FEATURES.md`: marked F-01 contract complete, not built.
- `docs/README.md`, `README.md` and `AGENTS.md`: linked the Phase 1 contract and updated status.

### Preserved

- All 12 departments, formats, templates, plans and currencies.
- The browser-only poster, copy, Creative Director, intelligence, video, voice and download engines.
- All existing test files; no `site/` or `tests/` changes.
- The original GOLDEN DIGITAL repository remains untouched.

### Not activated

- Backend, accounts, database, queue, object storage or worker.
- Any paid AI, GPU provider, subscription or payment.
- AI presenters, virtual models, lip-sync or licensed music.
- Deployment, Pages activation, merge or public launch.
- Phase 1 implementation.

### Verification

Documentation checks and all 68 existing automated checks. Phase 1 acceptance is **not executed**. See `docs/TEST_REGISTER.md`.

## Unreleased — master architecture expansion (documentation only)

**Goal:** record the founder-approved advertising-production scope without implementing, deploying or activating a paid service.

### Added

- `docs/README.md`: documentation index and status language.
- `docs/PRODUCTION_ENGINE.md`: real product-video architecture, non-destructive EDL, video/voice/audio/caption/export blueprint.
- `docs/AI_PRODUCTION_DIRECTOR.md`: coordinating director, specialist roster, approval gates, provider adapter contract.
- `docs/TECHNOLOGY_AND_LICENSES.md`: model and technology research, code/weight licence register and commercial-use findings.
- `docs/INFRASTRUCTURE_AND_COST.md`: CPU, GPU, storage, bandwidth and operating-cost analysis.
- `docs/QUALITY_AND_TEST_STRATEGY.md`: future test pyramid, media validation, security and release gates.

### Changed

- `docs/ARCHITECTURE.md`: added the target platform architecture, service boundaries, four production methods, data model and migration rules.
- `docs/FEATURES.md`: added the four production methods, the complete 15-feature register and the AI Production Director.
- `docs/ROADMAP.md`: replaced the earlier v1.3/v1.4/v2.0 sequence with Phase 0–5 delivery, dependencies and gates.
- `docs/SECURITY.md`: added future video/voice/upload privacy, consent, storage, sandboxing and synthetic-media controls.
- `docs/DECISIONS.md`: recorded the approved expanded scope and new open founder decisions.
- `docs/COMMERCIAL_FOUNDATION.md`: added future production cost classes and free-tier guardrails.
- `docs/EXTERNAL_SERVICES.md`: added the expanded adapter categories and provider selection rule.
- `README.md` and `AGENTS.md`: linked the planning documents and corrected the version/test count.

### Preserved

- All 12 departments, formats, templates, plans and currencies.
- The browser-only poster, copy, Creative Director, intelligence, video, voice and download engines.
- The 68 automated checks.
- The original GOLDEN DIGITAL repository remains untouched.

### Not activated

- Backend, accounts, cloud storage, job queue, object storage.
- Any paid AI, GPU provider, subscription or payment.
- AI presenters, virtual models, lip-sync or licensed music.
- Deployment, Pages activation or merge.

### Verification

Documentation review and the existing automated suites. See the final report and `docs/TEST_REGISTER.md`.

## v1.2.1 — quality improvement update

**Goal:** close the v1.2 product-audit findings without changing the architecture, removing features or activating a paid service.

### Added

- Department query hand-off: each homepage department card opens `studio.html?department=<id>` and the studio validates and preselects it.
- Department-specific headline voices and description angles for all 12 departments.
- `site/studio-video.js`: local EBML WebM duration repair for `MediaRecorder` exports.
- Regression checks for department links, department copy uniqueness, responsive navigation and touch-target CSS.
- WebM duration-patch unit test.

### Changed

- Studio navigation breakpoint moved to 880px so tablets and landscape phones do not overflow.
- Mobile controls increased toward a 44px touch target, with expanded hit areas where visual size must stay compact.
- Runtime and public version identifiers now report `1.2.1`.
- Male/female voice documentation now states that no gender selector exists.

### Preserved

- All 12 departments, formats, templates, plans and currencies.
- Poster, copy, Creative Director, intelligence, video, voice and download engines.
- Local-first storage, CSP, no-network behaviour and honest capability labels.
- The original GOLDEN DIGITAL repository remains untouched.

### Not activated

- Paid AI text, image, video or voice services.
- AI presenters, virtual models or lip synchronisation.
- Licensed music.
- Accounts, cloud storage, GOLDEN Credits or payments.
- Marketplace submission.
- Public deployment.

## v1.2 — independent application

**Goal:** turn the inherited Advertising Studio v1.1 into a separate, usable application for `godwinjonathan452-tech/golden-ai-advertising`.

### Added

- Independent homepage with product positioning, 12 departments and honest capability sections.
- Local-first dashboard reading saved draft, brand memory and learning records.
- Shared navigation, mobile menu and product footer.
- `site/app.css` for the homepage and dashboard.
- `site/shell.js` for navigation and dashboard state.
- `site/integration.js` read-only integration descriptor.
- Architecture, features, roadmap, security, external-services, commercial, decisions, test and provenance documents.
- `tests/check_app.py` static, link, security and workflow checks.
- `tests/check_text.js` canvas text layout checks.
- `tests/check_image.js` plain-background removal checks.
- Verification workflow and manual-only Pages workflow.

### Changed

- Studio title, header, footer, version and navigation now use GOLDEN AI ADVERTISING STUDIO branding.
- Default advertiser fallback is `YOUR BRAND`, not the product name.
- Poster and video watermarks identify the product, not the GOLDEN DIGITAL website.
- Browser storage keys are namespaced with `goldenAdvertising`.
- Runtime data and intelligence version identifiers now report `1.2.0`.
- Static checks now reject the misspelled product name and stale runtime versions.
- Studio page links to the independent home and dashboard.

### Preserved

- All 12 departments, formats, templates, plans and currencies.
- Poster, copy, Creative Director, intelligence, video, voice and download engines.
- The inherited `tests/check_studio.js` suite.
- The v1.1 audit document.
- Filtered history of the two Advertising Studio commits.

### Not activated

- Paid AI text, image, video or voice services.
- AI presenters, virtual models or lip synchronisation.
- Licensed music.
- Accounts, cloud storage, GOLDEN Credits or payments.
- Marketplace submission.
- Public deployment.

### Verification

See `docs/TEST_REGISTER.md` for commands and real results.
