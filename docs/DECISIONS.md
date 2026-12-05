# Decisions

## Decided

| ID | Decision | Evidence |
|---|---|---|
| A-001 | GOLDEN AI Advertising Studio is a separate application from GOLDEN DIGITAL. | Founder instruction; this repository is independent. |
| A-002 | The application is local-first and has no paid API, account, credit or payment activation in v1.2. | Founder instruction; implementation and tests. |
| A-003 | The studio engine is inherited from source commit `551dd32` with a filtered history. | `docs/PROVENANCE.md` |
| A-004 | Browser storage uses the `goldenAdvertising` prefix. | `site/studio-app.js` and `site/shell.js` |
| A-005 | The public deployment publishes only `site/`. | `.github/workflows/pages.yml` |
| A-006 | Deployment is manual and must be approved by the founder. | Workflow has `workflow_dispatch` only. |
| A-007 | Plans are display-only until pricing and the definition of one AI use are recorded. | Homepage and studio plan section. |
| A-008 | No feature may be labelled operational unless it is implemented and tested. | `docs/FEATURES.md` |
| A-009 | The founder approved the expanded advertising-production scope on 2 Dec 2026: four production methods, 15 features, a coordinating AI Production Director, real video, voice, global adaptation and phased delivery. | Founder instruction; documented in `docs/FEATURES.md` and `docs/ROADMAP.md`. |
| A-010 | The expanded scope is **architecture and research only**. No engine implementation, merge, deployment, paid service or subscription is approved by this task. | Founder instruction; this documentation branch. |
| A-011 | Existing v1.2.1 functionality, files and the 68 checks that existed at approval must be preserved. The expansion is additive and must not replace the current browser studio; the current suite is 81. | `docs/ARCHITECTURE.md`; regression suite. |
| A-012 | Real product footage is immutable and editing is non-destructive through a versioned EDL; every proposed edit and final export requires human review. | `docs/PRODUCTION_ENGINE.md`. |
| A-013 | Generated scenes, synthetic voices and presenters must be labelled; invented product demonstrations, testimonials, results and claims are prohibited. | `docs/FEATURES.md`; `docs/SECURITY.md`. |
| A-014 | Free/open-source and CPU-first components are preferred; GPU generation is optional and must have a hard cost cap. | `docs/TECHNOLOGY_AND_LICENSES.md`; `docs/INFRASTRUCTURE_AND_COST.md`. |
| A-015 | Phase 1 hosting recommendation: **superseded** by A-024/A-025. The original single-VPS/Oracle research is retained for history; no host, region or Oracle activation is approved. | `docs/PHASE_1_TECHNICAL_CONTRACT.md` §3; A-024/A-025. |
| A-016 | Phase 1 storage design: S3-compatible abstraction; SeaweedFS approved for local/self-hosted development by A-029; Cloudflare R2 a future managed option subject to separate authorisation; private buckets and content-addressed immutable sources. | `docs/PHASE_1_TECHNICAL_CONTRACT.md` §4; A-029. |
| A-017 | Phase 1 auth design: Supabase Auth (GoTrue) with Postgres, secure HttpOnly sessions and workspace-scoped ownership. Provider approved by A-028; local development uses self-hosted GoTrue; first hosted plan is Free, not activated. | `docs/PHASE_1_TECHNICAL_CONTRACT.md` §5; A-028. |
| A-018 | Phase 1 processing contract: presigned staging upload, immutable source, staged ingest/analyse/render jobs, versioned EDL and approval before render. | `docs/PHASE_1_TECHNICAL_CONTRACT.md` §6–§8. |
| A-019 | Phase 1 language recommendation: English first, French beta after tests, Hausa/Yoruba research only, Igbo not supported initially. | `docs/PHASE_1_TECHNICAL_CONTRACT.md` §11. |
| A-020 | Phase 1 technical limits: CPU only, no GPU/paid API; historical 1 GB upload is superseded by A-030; the 10 GB per-account logical quota is now approved by A-031. | `docs/PHASE_1_TECHNICAL_CONTRACT.md` §12; A-026; A-030; A-031. |
| A-021 | Phase 1 exports: 9:16 1080×1920, 1:1 1080×1080 and 16:9 1920×1080, 30 fps, H.264/AAC MP4, -14 LUFS. | `docs/PHASE_1_TECHNICAL_CONTRACT.md` §10. |
| A-022 | Historical retention recommendation, superseded by A-034. Proposed source 90 days, proxy 7 days, renders 30 days and transcript 90 days; the failed/temporary 24-hour item remains an unapproved operational recommendation. | `docs/PHASE_1_TECHNICAL_CONTRACT.md` §4.4; A-034. |
| A-023 | Phase 1 acceptance gate: 13 measurable workflow criteria, including all 68 checks existing at approval and the 13 editor checks added later (81 at that time; 94 current after the milestone-2 renderer). | `docs/PHASE_1_TECHNICAL_CONTRACT.md` §14. |
| A-024 | O-009 decided: development begins locally; no production hosting provider or data region is selected; production hosting decisions are deferred until deployment planning; the architecture must support future worldwide deployment and local-to-cloud migration without a complete rebuild. | Founder instruction, this task; recorded below. |
| A-025 | O-018 decided: Oracle Cloud Always Free may be evaluated as a future staging option; it is **not approved for activation now**; do not create an Oracle account, activate Oracle services or purchase a VPS; local development is the immediate priority. | Founder instruction, this task; recorded below. |
| A-026 | Zero-budget development policy: available service budget **$0**; free and open-source technologies preferred; no paid hosting, APIs, GPUs, subscriptions, email or payment services; no borrowing or spending; the proposed **$50/month cap is not approved**; no real customer data during development. | Founder instruction, this task; recorded below. |
| A-027 | O-010 decided: the public frontend, documentation and existing tests remain in `golden-ai-advertising`; the backend API, workers, migrations, backend tests, deployment configuration and contracts will live in a separate private service repository. Exact repository name, owner, access rules and secret-management configuration are tracked as O-029 and require separate founder approval; no repository is created by this decision. | Founder approval of Option A, this task; recorded below. |
| A-028 | O-011 decided: Supabase Auth is the approved preferred authentication provider. Initially use the Supabase Free plan when a hosted project is separately authorised; document its limits and migration path. Do not activate or configure a Supabase project now. Local development uses the free/open-source Supabase Auth/GoTrue container. | Founder instruction, this task; recorded below. |
| A-029 | O-012 decided: SeaweedFS is approved for initial local/self-hosted development storage. Cloudflare R2 is approved as a possible future managed cloud-storage option, subject to separate founder authorization. The application must use an S3-compatible storage abstraction; original uploads remain immutable sources; storage stays private with controlled, time-limited access. | Founder instruction, this task; recorded below. |
| A-030 | O-016 decided: Phase 1 upload limits are 20 MB per product photograph, 500 MB per short demonstration video, 10 minutes maximum source duration, 60 seconds maximum generated advertisement, 4K maximum accepted source resolution and 2 simultaneous upload sessions per user. Resumable uploads, progress indicators, automatic type/size validation, malware and integrity checks, immutable originals, optimized editing/preview copies, abandoned-upload cleanup and per-account quotas are required. The total quota was later approved as 10 GB per account by A-031; O-028 was resolved by A-032; O-027 was resolved by A-033. | Founder instruction, this task; recorded below. |
| A-031 | O-026 decided: initial logical storage quota of 10 GB per account, covering all stored files belonging to the account/workspace: original photos and videos, optimized editing copies, previews/proxies, generated advertisements/exports and other project assets. It is a logical quota, not a physical-storage guarantee; it must be configurable and avoid double-counting. Temporary/incomplete-upload accounting was later approved by A-032; abandoned-upload expiry was later approved by A-033. | Founder instruction, this task; recorded below. |
| A-032 | O-028 decided: temporary/incomplete uploaded data counts against the 10 GB logical quota; quota is reserved as an upload progresses; successful completion converts reserved usage to permanent storage usage; cancellation or expiry releases the reservation; the same stored object is never double-counted; users see storage usage and remaining quota. Concurrent reservations must not allow the account to exceed quota. Exact abandoned-upload expiry was later approved by A-033. | Founder instruction, this task; recorded below. |
| A-033 | O-027 decided: abandoned incomplete uploads expire after 7 days (168 hours) of inactivity, measured from the last successful upload activity. At the threshold the upload becomes eligible for cleanup; cleanup removes the abandoned incomplete-upload data and releases its reserved quota. Release must be idempotent. Resumable uploads remain available before expiry. Works with A-031 and A-032. A-033 did not change completed-upload retention; A-034 later approved it. | Founder instruction, this task; recorded below. |
| A-034 | O-021 decided: approved retention periods for original photographs, original videos, optimized editing copies, previews, proxies, generated advertisements, exported videos, thumbnails, transcripts, captions/subtitles, EDL versions and job metadata; automatic deletion after expiry; last-activity definition; archiving, early deletion, 30-day account deletion grace, 30-day backups, legal holds, consent withdrawal, 2-year deletion receipts/audit logs, equal free/premium treatment and pre-deletion warnings. | Founder instruction, this task; recorded below. |
| A-035 | O-020 decided: local self-hosted backups during development, stored separately from primary application data; no paid cloud storage initially; secure off-site backups considered later; any paid service requires separate founder authorization. | Founder instruction, this task; recorded below. |
| A-036 | O-020 decided: automated daily backups; extra backups before major database migrations and risky system changes; integrity verification after creation; failed verification reported; failed backups never silently classified as successful. | Founder instruction, this task; recorded below. |
| A-037 | O-020 decided: encrypt backups before storage with strong modern encryption; store keys separately from backup files; restrict key access to authorized administrators; never expose keys in frontend code. | Founder instruction, this task; recorded below. |
| A-038 | O-020 decided: initial RPO target of 24 hours; data loss should not exceed 24 hours after a disaster; target, not a verified achievement; validate through actual backup and recovery testing. | Founder instruction, this task; recorded below. |
| A-039 | O-020 decided: initial RTO target of 12 hours; future improvement target of 4 hours; 12-hour restoration aim, 4-hour future objective; neither is a current guarantee; validate through recovery testing. | Founder instruction, this task; recorded below. |
| A-040 | O-020 decided: monthly restoration tests, repeated after major backup-system changes; verify databases and files; reapply recorded deletions before serving users; record every test, failure and corrective action. | Founder instruction, this task; recorded below. |
| A-041 | O-020 decided: immediately alert authorized administrators on backup failure, integrity failure or insufficient storage; record failures and recovery actions; never silently classify a failed backup as successful. | Founder instruction, this task; recorded below. |
| A-042 | O-015 decided: H.264/AAC MP4 remains a required export format; commercial codec patent clearance is deferred to a pre-launch legal review; export architecture remains codec-flexible; no codec licences purchased now; no paid commitment or service activation; no claim of legal clearance before review. | Founder instruction, this task; recorded below. |
| A-043 | O-019 decided: Mailpit is approved for local development email capture/testing; no real emails during local development; no hosted email provider selected or activated yet; hosted delivery deferred until real hosted verification or password-reset emails are necessary; any hosted provider selection/activation requires separate founder approval; no paid email services, subscriptions, accounts or spending authorized. | Founder instruction, this task; recorded below. |
| A-044 | Milestone 2 uses a browser `MediaRecorder` WebM adapter for the actual trimmed render. Limits: 100 MB source, 60-second selected range, 1280 px longest edge, 30 fps, WebM; source audio is included when the browser exposes it and the user can render muted. The source is never uploaded or overwritten. The GPL-2.0-or-later FFmpeg.wasm core is **not bundled** pending O-030. MP4, multi-clip editing, captions, cinematic scenes and AI video remain outside this milestone. | Founder instruction for Milestone 2; `site/studio-renderer.js`; `tests/check_renderer.js`; `tests/check_renderer_browser.py`; `docs/FFMPEG_WASM_EVALUATION.md`. |
| A-045 | Milestone 3A extends the browser `MediaRecorder` adapter to an ordered multi-clip sequence: up to 6 clips, 100 MB per clip, 60 seconds per clip, 180 seconds total, 300 MB aggregate source, 1280 px longest edge, 30 fps, WebM; source audio is included when available and the user can render muted. One canvas stream and one recorder produce the sequence; clips are decoded one at a time. The source files are never uploaded or overwritten. No FFmpeg, MP4, transitions, ASR, captions or paid service is added. | Founder instruction for Milestone 3A; `site/studio-clips.js`; `site/studio-renderer.js`; `tests/check_multi_clip.js`; `tests/check_multi_clip_browser.py`. |

## Open — founder decision required

| ID | Question | Why it blocks work |
|---|---|---|
| O-001 | Should the repository remain public or become private? | Commercial source and future customer architecture are currently publicly readable. |
| O-002 | What is the definition of one AI use? | Required before credits or pay-per-advertisement can be priced. |
| O-003 | What are the prices for each plan and currency? | No price may be invented. |
| O-004 | Which payment provider, currencies and refund policy are approved? | Required before checkout. |
| O-005 | Is the five-free-AI-use offer approved, and what are the eligibility rules? | Required before any acquisition claim. |
| O-006 | Which AI providers are approved, and what is the monthly cost cap? | Required before any paid AI integration. |
| O-007 | Should GOLDEN DIGITAL link, embed or share identity with this application? | Required before integration work. |
| O-008 | When may the first public deployment happen? | No public deployment or merge has occurred. A documentation branch and PR exist; a PR is not a deployment. |
| O-013 | Which languages and voices are validated first? | A language must not be advertised before ASR, translation and TTS are tested. |
| O-014 | Is a synthetic presenter offered at all, and under what consent/disclosure policy? | Required before presenter research becomes a product. |
| O-017 | What monthly GPU cap is approved for Phase 4 experiments? | Required before any GPU job can run. |
| O-022 | Is French beta approved, and who reviews quality? | Required before advertising French support. |
| O-023 | Is a Hausa/Yoruba research pilot approved, with what consent and review process? | Required before any low-resource-language claim. |
| O-024 | What domain and CDN arrangement is approved? | Required before public launch. |
| O-025 | Is a watermark required on the pilot/free tier? | Required before free-tier assets are shown. |
| O-029 | What are the exact backend repository name, owner, access rules and secret-management configuration? | Required before creating the private backend repository or starting backend implementation. |
| O-030 | Should the GPL-2.0-or-later FFmpeg.wasm core be bundled, and which compliance route is approved: GPL distribution, a separately built LGPL core, or a native/server renderer? | Blocks FFmpeg.wasm bundling. The current MediaRecorder WebM renderer works without it. |

### Open decision dependency classification

The classes below describe when a decision becomes necessary. They do **not** rank importance and do **not** approve any option.

| Class | Meaning |
|---|---|
| **A** | Blocks local development |
| **B** | Blocks private testing with synthetic or sample data |
| **C** | Blocks accepting real customer data |
| **D** | Blocks public deployment |
| **E** | Can safely wait until a later phase |

| ID | Primary class | Reasoning |
|---|---|---|
| O-001 | **C** | Repository visibility must be settled before customer data is placed in a repository that could expose it; public deployment may also force it. It does not block a local synthetic-data build. |
| O-002 | **E** | The definition of one AI use is a pricing/credit input. No AI credit or paid use is active in Phase 1. |
| O-003 | **E** | Plan prices and currencies are commercial decisions. Plan cards remain display-only. |
| O-004 | **E** | Payment provider and refunds are not needed until checkout is approved. |
| O-005 | **E** | The five-free-use offer is an acquisition decision. It must wait until a use is defined and abuse controls exist. |
| O-006 | **E** | Paid AI providers are outside Phase 1. Local CPU components continue without this decision. |
| O-007 | **E** | GOLDEN DIGITAL identity/embedding is an integration decision, not a Phase 1 dependency. |
| O-008 | **D** | Public deployment timing is explicitly a launch gate. It does not block local work. |
| O-013 | **E** | English is the contract default and audio can be seller-supplied. Non-English voices and TTS claims can wait. Voice testing may separately become **B**. |
| O-014 | **E** | Synthetic presenters are a later-phase feature and are not part of Phase 1. |
| O-017 | **E** | The GPU cap applies to Phase 4 experiments. Phase 1 has no GPU. |
| O-022 | **E** | French beta can wait until English acceptance and a named reviewer exist. |
| O-023 | **E** | Hausa/Yoruba research is later-phase and needs a separate consent/data process. |
| O-024 | **D** | Domain and CDN are public-launch decisions. |
| O-025 | **E** | Watermark policy matters when a free/pilot tier is shown. If a free tier is part of the first public pilot, it becomes **D**. |
| O-029 | **B** | The private backend repository and access configuration are required before private backend testing; frontend local work can continue without it. |
| O-030 | **E** | FFmpeg.wasm is not required for the current browser renderer. The decision becomes relevant only if the product wants FFmpeg-grade trim, filter, mux or MP4 processing in the browser. |

`C-01` is a review label, not an O-number. It maps to the contract’s storage-sizing item. The **10 GB per-account logical quota is approved by A-031**. The 160 GB pilot disk and later 100–500 GB tier remain planning figures; purchase of any storage remains a separate founder spending decision.

O-009, O-010, O-011, O-012, O-015, O-016, O-018, O-019, O-020, O-021, O-026, O-027 and O-028 are no longer open decisions. They are recorded as decided in **A-024**, **A-027**, **A-028**, **A-029**, **A-030**, **A-025**, **A-031**, **A-032**, **A-033**, **A-034**, **A-035 through A-041**, **A-042** and **A-043**.

## Phase 1 decision records — decisions and recommendations, not activation

These records support [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md). None authorises implementation, spending, hosting, accounts or deployment. The founder must approve the open items above.

### A-015 — Phase 1 hosting (superseded)

**Status:** superseded by **A-024** and **A-025**. Retained for research history. This is **not** a recommendation to purchase or activate a VPS, Oracle account or hosting service.

**Original recommendation (superseded):** a single VPS running Docker Compose: Caddy, FastAPI, Supabase Auth, PostgreSQL, RabbitMQ, Celery worker and SeaweedFS. Use a 4 vCPU / 8 GB / 160 GB SSD pilot and keep every service except Caddy private. Oracle Cloud Always Free was proposed only as a zero-cost development/staging option, not as the sole production copy.

**Confirmed fact:** Oracle's Always Free tier provides 1,500 OCPU-hours and 9,000 GB-hours per month on Ampere A1, equivalent to 2 OCPU / 12 GB, plus 200 GB block storage. Source: <https://docs.oracle.com/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm>. Free-tier capacity and terms can change; it is not a production SLA.

**Alternatives considered:** managed PaaS (Fly.io/Railway/Render), managed Kubernetes, Oracle Always Free as primary, home/office server. PaaS lowers setup effort but adds usage-based cost, ephemeral storage and vendor coupling. Kubernetes is disproportionate. A home server is not acceptable for public customer media.

**Advantages:** fixed low cost, full control, data residency, local parity, persistent disk for media, no vendor lock-in, easy CPU worker placement.

**Disadvantages:** single point of failure; the founder must patch, back up, monitor and restore; vertical scaling only; no high availability.

**Cost implications (historical):** planning range **$15–$40/month** for a future VPS, plus domain/backups. Oracle could be **$0** within its free allowance. These are estimates, not quotes and not spending authorization. The **$50/month cap is not approved**. See A-026.

**Capacity note (historical planning):** the **160 GB** figure is a future total host disk, not the per-account entitlement. Reserve about 40 GB for the OS, PostgreSQL, containers, queue, logs and safety, leaving about 120 GB for media. The **10 GB per-account logical quota is approved by A-031**. At **0.5 GB per source-minute equivalent**, the pilot disk supports about **180–240 source-minute equivalents across all accounts** after headroom; one 10 GB account supports about 20. The **100–500 GB** figure is a later shared tier and does not fit on this disk. See `INFRASTRUCTURE_AND_COST.md` §3.1 and `PHASE_1_TECHNICAL_CONTRACT.md` §4.7.

**Security implications:** requires firewall, SSH keys only, TLS, no public database/queue/storage, least-privilege containers, patched host and encrypted offsite backups. A single VPS concentrates risk.

**Historical unresolved questions:** provider, region, data residency, backup destination, restore test, whether Oracle is staging-only, approval of the 10 GB / 160 GB / later 100–500 GB capacity model, and whether the backend lives in this repository or a separate private one. The hosting/Oracle portion is now decided in A-024/A-025; the 10 GB quota is approved by A-031; the 160 GB and 100–500 GB figures remain planning.

### A-016 — Object storage

**Status:** the provider boundary is approved by **A-029**. SeaweedFS is approved for initial local/self-hosted development. Cloudflare R2 is a possible future managed option, subject to separate founder authorisation. Neither is activated or deployed.

**Recommended approach:** put storage behind an S3-compatible adapter. Use self-hosted SeaweedFS for local/self-hosted development. A future Cloudflare R2 or equivalent S3 backend must remain behind the same adapter. Store originals in `sources/{workspace}/{sha256}/original.ext` with create-only semantics; never edit or overwrite the source object.

**Confirmed facts:** SeaweedFS is Apache-2.0 and provides an S3-compatible gateway with presigned URL support behind a reverse proxy. Source: <https://github.com/seaweedfs/seaweedfs/wiki/S3-Nginx-Proxy>. Cloudflare R2 includes 10 GB-month free, lists standard storage at $0.015/GB-month and does not charge egress. Source: <https://developers.cloudflare.com/r2/pricing/>.

**Alternatives considered:** local filesystem, MinIO (AGPL-3.0 obligations), Cloudflare R2 from day one, AWS S3, Supabase Storage. Local disk is simplest but not portable. MinIO adds AGPL review. R2 reduces egress cost but is a vendor dependency and its free 10 GB is small for video. S3 is durable but egress can be expensive.

**Advantages:** portable API, immutable content-addressed source, private buckets, signed downloads, easy future migration, low pilot cost with local disk.

**Disadvantages:** SeaweedFS is more complex than local disk; self-hosted storage needs backups; a single disk is not durable; Object Lock support must be verified before relying on it.

**Cost implications:** included in a future VPS planning estimate; R2 costs are usage-based after the 10 GB free allowance. Storage growth is estimated at **0.2–0.6 GB per source minute plus variants**; use 0.5 GB as a planning unit. No paid storage is approved.

**Capacity reconciliation (historical planning):** the **10 GB per-account logical quota is approved by A-031**. The **160 GB** future pilot disk and **100–500 GB** later shared tier remain planning figures. Using 0.5 GB per source-minute equivalent: one 10 GB account supports about **20 source-minute equivalents**; the 160 GB disk supports about **180–240 source-minute equivalents across all accounts** after 40 GB overhead and 20% headroom; the later 100–500 GB tier supports about **200–1,000** before backups. These are planning bounds, not guarantees.

**Security implications:** private buckets only; no listing; short-lived signed URLs; source prefix read-only to workers after ingest; encryption at rest/transit; tenant-scoped keys; no public object ACLs.

**Unresolved questions:** Object Lock/versioning support, whether source originals are backed up off-site, encryption-key rotation and recovery tooling. Retention and deletion are approved by A-034; backup storage, frequency, encryption, RPO, RTO, restore testing and failure alerts are approved by A-035 through A-041; SeaweedFS/R2 provider selection is decided by A-029; R2 activation remains separately authorised.

### A-017 — User accounts and sessions

**Status:** Supabase Auth is approved as the preferred provider by **A-028**. Local development uses the free/open-source Supabase Auth/GoTrue container. The first hosted plan, when separately authorised, is the Supabase Free plan. No hosted project is created or configured now.

**Recommended approach:** use Supabase Auth (GoTrue) with PostgreSQL; API/BFF issues secure HttpOnly session cookies; email verification required before upload; one personal workspace per user with schema support for future members; every query and object key scoped by `workspace_id`.

**Confirmed facts:** Supabase Auth uses JWTs, supports password, magic link, OTP, social sign-in and SSO, and stores auth data in Postgres: <https://supabase.com/docs/guides/auth>. Docker Compose is the recommended self-hosting path, and self-hosters are responsible for hardening, backups, monitoring and uptime: <https://supabase.com/docs/guides/self-hosting>. The Auth repository is MIT licensed: <https://github.com/supabase/auth>.

**Alternatives considered:** FastAPI-Users embedded (MIT; fewer services, more custom flow work), Keycloak (Apache-2.0; heavy), Ory Kratos (Apache-2.0; headless but complex), managed auth (fast but vendor/cost/data-processing dependency).

**Advantages:** mature flows, JWT verification, email/magic-link/OTP options, self-hostable, fits Postgres, supports future MFA/SSO.

**Disadvantages:** extra service and upgrade burden; full Supabase self-hosting has several containers; the operator owns security hardening and backups; auth UI still needs building.

**Cost implications:** included in a future VPS planning estimate. No paid auth service or paid service is approved. Email delivery is local Mailpit capture only during development under A-043; hosted email delivery is deferred and requires separate founder approval.

**Security implications:** secure HttpOnly cookies, token rotation, CSRF protection, email verification, rate limits, session revocation, no tokens in `localStorage`, no service-role key in the browser, least-privilege database roles.

**Unresolved questions:** MFA requirement, session lifetime, account recovery policy, whether to use Postgres RLS in addition to API authorization, when a hosted Supabase Free project is authorised, and which hosted email provider is approved before real verification/reset delivery. Local Mailpit is approved by A-043; hosted email is deferred.

### A-018 — Video processing contract

**Recommended approach:** presigned upload to a private staging prefix; an ingest job hashes and validates the file, then promotes it with create-only semantics to an immutable source. Analysis runs as staged jobs, produces a transcript and a rule-based cut proposal, and pauses for seller approval. A versioned, checksummed EDL is frozen on approval. Rendering is blocked until approval and produces three MP4s plus captions and technical inspection results.

**Alternatives considered:** direct API streaming upload; synchronous processing inside the request; a single monolithic job; editing the original in place; rendering from an unapproved draft.

**Advantages:** resumable/fast upload path for large files; immutable original; stage-level retries; explicit human approval; reproducible renders; clear audit trail; no unbounded request workers.

**Disadvantages:** more moving parts (staging, queue, worker, state machine); presigned storage configuration must be correct; checksum verification costs one full read; stage-level retries need careful idempotency.

**Cost implications:** CPU-only; no paid API. The main cost is worker time and storage. A 30–60 second source with three 1080p outputs is estimated at **0.2–0.6 GB** and several CPU minutes; measure on the pilot.

**Security implications:** presigned upload scope, size limits, magic-byte/ffprobe validation, no shell interpolation, non-root worker, restricted egress, no public bucket, tenant isolation, signed downloads.

**Unresolved questions:** whether upload is presigned or API-streamed for the first release, exact worker sizing, whether stages share one job or use separate jobs, and the maximum retry budget.

### A-019 — Initial language support

**Recommended approach:** English is the only Tier A language. French becomes Tier B after measured ASR/TTS/translation quality on consented fixtures. Hausa and Yoruba are Tier C research pilots with visible warnings. Igbo is not supported for ASR/TTS initially.

**Voice/TTS requirements:** narration must be sentence-aware and natural enough for human review; male and female voice options are required where the approved provider and licence support both; every language/voice pair needs its own quality and licence record; consent is mandatory for any identifiable person's voice; voice cloning is not a Phase 1 feature; audio must pass loudness, peak, clipping, sync and intelligibility checks; if local TTS is unavailable, fall back to seller-recorded narration or captions-only, never a silent substitution. See `PHASE_1_TECHNICAL_CONTRACT.md` §9.4.

**Confirmed facts:** Whisper's language list includes English (`en`), French (`fr`), Hausa (`ha`) and Yoruba (`yo`), but not Igbo (`ig`): <https://github.com/openai/whisper/blob/main/whisper/tokenizer.py>. The official Piper voice catalogue includes French but does not list Hausa, Yoruba or Igbo: <https://github.com/rhasspy/piper/blob/master/VOICES.md>. OPUS-MT has en-ha, en-ig and en-fr models; the repository describes models as CC-BY 4.0: <https://github.com/Helsinki-NLP/Opus-MT>. Kokoro's model card is English: <https://huggingface.co/hexgrad/Kokoro-82M>.

**Alternatives considered:** launch all five languages at once; use NLLB for translation; use Coqui XTTS for more languages; use community Piper voices; use browser device voices. NLLB and XTTS have non-commercial or licence constraints; community voices are unvalidated; browser voices vary by device. These are not acceptable for a supported claim.

**Advantages:** honest coverage; English can be validated end-to-end; French has all three components; Hausa/Yoruba can be researched without overclaiming; Igbo is not misrepresented.

**Disadvantages:** limited initial reach; French quality still unproven; Hausa/Yoruba lack an official TTS path; Igbo has no Whisper ASR support in the official list.

**Cost implications:** English/French are CPU-only with faster-whisper, Piper/Kokoro and OPUS-MT. No paid translation or voice API. Research on additional languages needs data, review time and possibly GPU inference, which is not approved.

**Security implications:** consent for voice/face data; language-specific privacy review; machine translation labelled; no claim of fluency without human review; no training on customer data without consent.

**Unresolved questions:** French quality threshold and reviewer; whether to use Kokoro or Piper for English; male/female voice coverage by language; consent evidence and revocation; naturalness threshold; whether to research community voices; whether Hausa/Yoruba pilots are approved; how to source consented fixtures.

### A-020 — Cost, limits and quotas

**Status:** the budget portion is superseded by **A-026**. The technical limits are superseded by **A-030** for uploads, source duration, output duration, source resolution and simultaneous upload sessions. The **10 GB per-account logical quota is approved by A-031**. No paid service and no **$50/month** cap is approved.

**Historical recommended approach:** CPU-only Phase 1; 1 GB upload, 10-minute source, 60-second output, 10 GB per-account storage (now approved by A-031), 2 concurrent jobs, 10 renders/day, 3 retries, 30-minute render timeout and no GPU/paid API. The **$0 zero-budget policy** in A-026 applies.

**Alternatives considered:** unlimited free usage; GPU from day one; paid ASR/TTS; autoscaling workers; per-minute billing. Unlimited usage risks runaway cost; GPU and paid APIs are not approved; autoscaling is unnecessary for a pilot.

**Advantages:** predictable cost, protects the zero-budget start, prevents queue starvation, bounds abuse, keeps renders small enough to test.

**Historical disadvantages:** the old 1 GB/10-minute proposal excluded some footage; manual quota support may be needed; the pilot may hit CPU limits under load. The approved limits are now in A-030.

**Capacity note:** the **10 GB per-account logical quota is approved by A-031**. The 160 GB figure is a future host-disk planning figure; 100–500 GB is a later shared tier. At 0.5 GB per source-minute equivalent, one 10 GB account would hold about 20 source-minute equivalents and the 160 GB pilot about 180–240 across all accounts. These are planning bounds, not promises.

**Cost implications:** no paid service, hosting, API, GPU or subscription is approved. Historical VPS/storage estimates are not spending authorization, and the **$50/month cap is not approved**. GPU and paid egress paths are disabled.

**Security implications:** server-side quota enforcement, upload caps before decode, rate limits, queue limits, no GPU secrets, no auto-billing; a compromised account can still consume CPU/storage within quota.

**Unresolved questions:** whether to offer a paid higher tier later and exact quota reset windows. Temporary/incomplete-upload accounting is approved by A-032; abandoned incomplete-upload expiry is approved by A-033. Cost alerts are not active because no paid service is approved.

### A-021 — Export formats

**Recommended approach:** three MP4 outputs:

- `vertical_9x16`: 1080×1920, 30 fps.
- `square_1x1`: 1080×1080, 30 fps.
- `landscape_16x9`: 1920×1080, 30 fps.

All use H.264 High, `yuv420p`, AAC-LC 192 kbps/48 kHz stereo, `+faststart`, -14 LUFS and -1 dBTP. Captions are generated per format and included as burn-in and sidecar where allowed.

**Alternatives considered:** 4:5 only; 1080p60; HEVC; WebM; GIF; a single master plus client-side cropping. 4:5 is useful but less universal than 9:16/1:1/16:9. 60 fps increases cost. HEVC has compatibility issues. WebM is less accepted by ad platforms. Client-side crop cannot guarantee safe areas or captions.

**Advantages:** broad platform coverage, one approved timeline, predictable encoding, good mobile/browser compatibility, manageable file sizes.

**Disadvantages:** three renders cost CPU/storage; centre crop can hide product detail; 30 fps may not suit some source footage; H.264 patent posture remains a pre-launch legal gate under A-042.

**Cost implications:** roughly 20–80 MB per 30-second 1080p output, plus captions/proxy; three outputs multiply render time. No paid encoder.

**Security implications:** signed downloads, no public files, metadata/provenance, no hidden data streams, caption safe areas, no misleading reframing of product evidence.

**Unresolved questions:** whether 4:5 is added as a fourth output, whether 60 fps is needed, and the exact crop/contain default. H.264/AAC commercial patent clearance is deferred to a pre-launch legal review under A-042; the export requirement itself remains approved.

### A-022 — Retention and deletion (superseded by A-034)

**Status:** historical recommendation, superseded by **A-034** for the approved retention and deletion policy. The **failed/temporary 24-hour** item remains an unapproved operational recommendation and is not part of A-034.

**Historical recommended approach:** source 90 days after last project activity, staging 7 days after last successful upload activity for abandoned incomplete uploads (A-033), proxy 7 days, transcript/captions 90 days, renders 30 days, failed temp 24 hours; account deletion 30-day soft delete then hard delete. A user may request account deletion with re-authentication and typed confirmation; the workspace owner may delete the workspace; source, render, transcript, caption, thumbnail and export objects are removed together; old signed URLs fail at expiry and are revoked where supported. Backups may retain deleted data for a bounded 30-day window; a restore must re-apply the deletion before serving traffic. Completion is confirmed by a deletion receipt and `GET /v1/me/deletion`. These values were proposals. A-034 now approves the retention and deletion policy; the failed/temporary 24-hour item remains unapproved. A-033 did not change completed-upload retention.

**Alternatives considered:** keep everything forever; delete source immediately after render; 30-day source retention; user-controlled indefinite retention; immediate hard delete without a grace period. Forever increases cost/risk; immediate deletion removes the audit trail; 30 days may be too short for disputes; indefinite retention conflicts with deletion expectations; immediate hard delete removes the cancellation path and can make mistaken deletion irreversible.

**Advantages:** bounds storage, keeps source long enough for re-edits, removes temporary artefacts, supports deletion requests, keeps render downloads time-limited, gives a cancellation window, and states backup limitations honestly.

**Disadvantages:** sellers may lose originals after 90 days; re-render after 30 days requires re-upload; backup deletion may lag; retention needs clear UI disclosure; a 30-day grace period delays final erasure.

**Cost implications:** significantly reduces storage growth; renders expire; source remains the largest retained item. Backups add cost.

**Security implications:** deletion must remove derived assets and invalidate signed URLs by expiry; legal hold; consent withdrawal; audit; backups follow a separate window; deletion requests require re-authentication; object-lock/versioning must not silently block erasure.

**Historical unresolved questions:** at the time, whether 90/7/30/90 was approved, the account-deletion grace period, legal-hold policy, exact backup deletion window, deletion-receipt retention and whether users could request longer retention. These were later resolved by A-034; this paragraph is historical.

### A-023 — Phase 1 acceptance gate

**Recommended approach:** accept Phase 1 only when all 13 criteria in `PHASE_1_TECHNICAL_CONTRACT.md` §14 pass, including original preservation, ffprobe validation, proxy, transcript, proposal, approval, versioned EDL, captions, three MP4s, signed downloads, safe retries and the current 110 non-browser checks.

**Alternatives considered:** manual demo-only acceptance; screenshot-only proof; unit tests without media inspection; accepting a rendered file because it opens. These are insufficient for a media pipeline.

**Advantages:** measurable, reproducible, protects existing functionality, proves the secure download/retry paths, gives the founder evidence before launch.

**Disadvantages:** requires real fixtures, a staging environment, media inspection and human review; takes time before any UI polish.

**Cost implications:** test fixtures and a staging run cost CPU/storage; no paid services. The cost is small compared with a failed public launch.

**Security implications:** tests must cover unauthorised access, expired URLs, checksum mismatch, malformed media, quota and retry/idempotency.

**Unresolved questions:** who signs off each criterion and which fixture set is approved. Acceptance runs on the local reference environment; no hosted VPS is approved.

### A-024 — O-009 production hosting and data region (founder-approved)

**Decision:** development must begin locally. No production hosting provider is selected yet. No production data region is selected yet. Production hosting decisions are deferred until deployment planning. The architecture must support future worldwide deployment and must be designed to migrate from local development to cloud infrastructure without requiring a complete rebuild.

**Implications:** local Docker Compose is the immediate development environment. Hosting provider, region, data residency, backups and production deployment remain undecided. This decision does not approve spending, hosting activation, account creation or deployment.

**Record:** O-009 is decided by this record and is no longer open.

### A-025 — O-018 Oracle staging (founder-approved)

**Decision:** Oracle Cloud Always Free may be evaluated as a future staging option. Oracle is **not approved for activation now**. Do not create an Oracle account. Do not activate Oracle services. Do not purchase a VPS. Local development is the immediate priority.

**Implications:** Oracle is not a current staging environment. Any future evaluation requires separate founder approval and a privacy/security review. No production customer data may be placed on Oracle staging.

**Record:** O-018 is decided by this record and is no longer open.

### A-026 — Zero-budget development policy (founder-approved)

**Decision:** the available service budget is **$0**. Prefer free and open-source technologies. No paid hosting, paid APIs, paid GPU services, subscriptions, paid email services, payment integrations or payment-service activation. Do not borrow money or spend money to continue development. The proposed **$50/month cap is NOT approved**. No real customer data during development.

**Implications:** local development may use free/open-source components only. Any paid service, account, hosting, email, GPU, API or payment path requires a separate founder decision. Estimates in planning documents are not spending authorization.

**Record:** this policy controls all development until the founder changes it in writing.

### A-027 — O-010 backend repository boundary (founder-approved)

**Decision:** the public frontend, documentation and existing tests remain in the `golden-ai-advertising` repository. The backend API, video-processing workers, database migrations, backend tests, deployment configuration and API contracts will live in a separate private service repository. This separates the public browser application from private server code. This decision does not decide frontend repository visibility; **O-001 remains open**.

**Implications:** frontend and backend are developed and released independently. The API boundary is versioned. The public `site/` is never used to publish backend code or secrets. The exact backend repository name, owner, access rules and secret-management configuration are tracked as **O-029** and require separate founder approval; this decision does not create a repository or choose a name. A private repository is not a security guarantee: access control, 2FA, secret management and server-side authorization remain mandatory. GOLDEN DIGITAL integration remains a separate decision; no repository merge or shared secret is approved.

**Record:** O-010 is decided by this record and is no longer open.

### A-028 — O-011 authentication provider (founder-approved)

**Decision:** **Supabase Auth is the approved preferred authentication provider.** Initially use the **Supabase Free plan** when a hosted project is separately authorised. Do not activate or configure a Supabase project now. Local development uses the free/open-source Supabase Auth/GoTrue container, not a hosted project. No paid auth service is approved.

**Free-plan limits recorded for planning:** Supabase’s current published Free plan provides 2 active projects, 50,000 monthly active users, 500 MB database size, 1 GB file storage, 5 GB egress, 5 GB cached egress and community support. Free projects are paused after one week of inactivity. Automatic backups, point-in-time recovery and SSO are not included on Free. The Free plan is not a production SLA. Sources: <https://supabase.com/pricing> and <https://supabase.com/docs/guides/platform/billing-on-supabase>.

**Migration considerations:** auth user IDs and app-profile mappings must remain stable; password hashes, MFA enrolments and provider-specific tokens may not migrate cleanly and must be verified before any move; sessions and refresh tokens should be treated as non-portable, so users may need to sign in again; verification and reset tokens are not portable; export auth records and workspace mappings before migration; test migration with synthetic data; keep the API/BFF auth adapter provider-agnostic so self-hosted GoTrue, a later Supabase plan or another provider can be adopted without rewriting the application. No migration is approved or performed now.

**Boundary:** the browser never receives the service-role key or auth admin secret. Hosted Supabase must not be used to store large video media; media remains in the private object-storage design. Any hosted project, paid upgrade, hosted email provider or production use requires separate founder approval.

**Record:** O-011 is decided by this record and is no longer open.

### A-029 — O-012 object storage backend (founder-approved)

**Decision:** **SeaweedFS is approved for initial local/self-hosted development storage.** **Cloudflare R2 is approved as a possible future managed cloud-storage option, subject to separate founder authorization.** The application must use an **S3-compatible storage abstraction** so storage providers can be changed without rebuilding the application. Original uploaded files must be preserved as **immutable source assets**. Storage must remain **private**, with controlled access and **time-limited upload/download URLs where appropriate**.

**Boundary:** SeaweedFS is not activated or deployed. No Cloudflare account or R2 bucket may be created. No hosting or storage may be purchased. No paid storage service is approved. This decision does not begin backend implementation.

**Outstanding requirements:** encryption-key rotation schedule; Object Lock/versioning support; R2 commercial terms and any future activation; and the exact storage adapter interface. Retention and deletion are approved by A-034; backup storage, frequency, encryption, RPO, RTO, restore testing and failure alerts are approved by A-035 through A-041.

**Record:** O-012 is decided by this record and is no longer open.

### A-030 — O-016 Phase 1 upload limits and storage requirements (founder-approved)

**Decision:** the following Phase 1 limits are approved exactly:

| Limit | Approved value |
|---|---:|
| Maximum product photograph size | **20 MB per file** |
| Maximum short demonstration video size | **500 MB per file** |
| Maximum original demonstration video duration | **10 minutes** |
| Maximum generated advertisement duration | **60 seconds** |
| Maximum accepted source-video resolution | **4K** |
| Maximum simultaneous upload sessions per user | **2** |

The 4K limit applies to accepted source uploads. It does **not** require every video to be processed, edited or exported at 4K.

**Storage requirements:** resumable uploads so interrupted mobile uploads can continue; visible upload progress indicators; automatic file-type and file-size validation; malware and file-integrity checks; preservation of original uploaded videos as immutable source assets; separate optimized copies for editing and preview; cleanup of abandoned incomplete uploads; and per-account storage quotas to prevent abuse.

**Related approvals:** the numerical total storage quota was approved as **10 GB per account by A-031**. Temporary/incomplete-upload accounting was approved by **A-032**. The abandoned incomplete-upload expiry was approved as **7 days (168 hours) by A-033**. No completed-upload retention policy is changed by A-033.

**Boundary:** this decision records limits and requirements only. It does not implement uploads, storage, validation, malware scanning, quota enforcement, cleanup jobs or backend functionality. It does not activate storage or approve spending.

**Record:** O-016 is decided by this record and is no longer open.

### A-031 — O-026 10 GB per-account logical storage quota (founder-approved)

**Decision:** the initial logical storage quota is **10 GB per account**. The quota covers **all stored files belonging to the account/workspace**, including original uploaded product photographs, original uploaded demonstration videos, optimized editing copies, preview copies and proxies, generated advertisements and exported outputs, and other stored project assets.

**Nature of the quota:** it is a **logical per-account quota**, not a claim that 10 GB of physical storage is available. It must be **configurable and changeable without rebuilding the application**. Account quota accounting must avoid double-counting the same object.

**Temporary/incomplete uploads:** the founder approved the accounting policy in **A-032**: temporary and incomplete data counts against the quota; quota is reserved as an upload progresses; successful completion converts reserved usage to permanent usage; cancellation or expiry releases the reservation; the same object is never double-counted; and users see usage and remaining quota. The abandoned-upload expiry is approved by **A-033** as 7 days (168 hours) from the last successful upload activity.

**Preserved controls:** original source assets remain immutable. No paid storage dependency is introduced. SeaweedFS, Cloudflare R2 and other storage services remain unactivated. This approval is not authorization to accept real customer data. The abandoned incomplete-upload expiry is approved separately by **A-033** as 7 days (168 hours); the earlier 24-hour planning reference is superseded.

**Record:** O-026 is decided by this record and is no longer open.

### A-032 — O-028 temporary/incomplete-upload quota accounting (founder-approved)

**Decision:** the following quota-accounting policy applies to the approved **10 GB per-account logical quota** in A-031:

1. Temporary and incomplete uploaded data counts against the account's 10 GB logical storage quota.
2. Quota is reserved as an upload progresses.
3. When an upload completes successfully, its reserved usage is converted into permanent storage usage.
4. When an upload is cancelled or expires, its reservation is released.
5. The same stored object must never be double-counted.
6. Users must be shown their storage usage and remaining available quota.

**Concurrency:** quota reservations must be atomic and must not allow concurrent uploads to exceed the account's 10 GB quota. A reservation must be established before the corresponding bytes are accepted as usage.

**Transitions:** a successful completion must convert reserved usage to permanent usage without counting the same bytes in both states. Cancellation and expiry release must be idempotent; repeated cancellation, expiry or cleanup must not release the same reservation twice. The stored object identity must remain unique so source and derived views do not double-count it.

**Expiry boundary:** the abandoned incomplete-upload expiry is approved by **A-033** as **7 days (168 hours)** from the last successful upload activity. The earlier **24-hour** figure is superseded historical planning information. A-032 itself did not approve or enforce an expiry duration.

**Boundary:** this is an architecture and documentation decision only. It does not implement quota reservation, quota enforcement, upload handling, cleanup jobs, usage indicators or backend functionality. No storage service is activated and this is not authorization to accept real customer data.

**Record:** O-028 is decided by this record and is no longer open.

### A-033 — O-027 7-day abandoned incomplete-upload expiry (founder-approved)

**Decision:** the abandoned incomplete-upload expiry policy is:

1. **Expiry duration:** 7 days (**168 hours**).
2. **Timer start:** the inactivity timer starts from the last successful upload activity.
3. **Cleanup eligibility:** when an incomplete upload reaches the approved expiry threshold, it becomes eligible for cleanup.
4. **Cleanup effect:** cleanup removes the abandoned incomplete-upload data.
5. **Quota effect:** the upload's reserved quota is released.
6. **Idempotency:** reservation release must be idempotent; repeated cleanup or expiry processing must not release the same reservation twice.
7. **Compatibility:** the policy works with A-031's 10 GB per-account logical quota and A-032's reservation/accounting rules.
8. **Resumability:** resumable uploads remain available, and an interrupted upload may be continued before expiry.

**Boundary:** this is a documentation and architecture decision only. It does not implement or activate cleanup jobs, upload handling, quota enforcement, storage services or backend functionality. It does not authorize real customer data. It does not approve or change retention or deletion policies for completed uploads.

**Superseded planning:** the earlier **24-hour** abandoned-upload figure is superseded and must not be used as an active policy.

**Record:** O-027 is decided by this record and is no longer open. A-034 later approved completed-asset retention and deletion; it does not change the A-033 abandoned-upload rule.

### A-034 — O-021 retention and deletion policy (founder-approved)

**Decision:** the following retention periods are approved. All periods begin after the **last qualifying project activity**.

| Asset category | Approved retention |
|---|---:|
| Original product photographs | **90 days** |
| Original demonstration videos | **90 days** |
| Optimized editing copies | **7 days** |
| Preview files | **7 days** |
| Video proxies | **7 days** |
| Generated advertisements | **30 days** |
| Exported videos | **30 days** |
| Thumbnails | **30 days** |
| Transcripts | **90 days** |
| Captions and subtitles | **90 days** |
| EDL versions | **90 days** |
| Job metadata | **90 days** |

Eligible assets are automatically deleted after their retention periods.

**Last qualifying project activity:** the following actions reset the applicable project's retention countdown: uploading or replacing project content; editing or modifying an advertisement; generating a new advertisement; updating captions, voiceovers or subtitles; and saving project changes. **Simply logging into an account does not reset the countdown.**

**Project archiving:** Archiving does not extend retention periods. Archived files retain their existing expiry deadlines. Users receive warnings before permanent deletion and may restore an archived project while its required files remain within their retention periods. No unlimited retention is created by archiving.

**Early deletion:** users may request deletion before normal expiry. Deletion includes original files, associated derived copies, preview files, thumbnails and temporary copies. Valid legal holds are exceptions. Users receive confirmation when deletion is completed.

**Account deletion:** the approved grace period is **30 days**. The state machine remains `active → pending_deletion → deleting → deleted`. The user can cancel and recover the account during the grace period. After 30 days, permanent deletion begins and includes associated projects, original media and derived assets, subject to applicable legal requirements. The user receives confirmation when deletion is completed. This workflow is not implemented.

**Backups:** approved backup retention is **30 days**. Backups must be securely protected. Deleted user data may remain in existing backups until those backups expire. Following backup restoration, previously recorded deletion requests must be reapplied before the system serves users.

**Legal holds and disputes:** a valid legal hold temporarily pauses deletion. Only data covered by the hold is preserved; access remains restricted. Deletion resumes after formal release. Every hold and release is recorded in an audit log.

**Consent withdrawal:** when a user withdraws consent for a particular data use, the affected processing stops; data with no valid reason to retain is deleted; only data that must legally be retained is preserved; and the withdrawal and resulting actions are recorded.

**Deletion receipts and audit logs:** approved retention is **2 years** for deletion receipts and deletion/legal-hold audit logs. Records include request date, affected data categories, deletion status and completion date. Deleted media is never retained merely as proof of deletion. Access to deletion records is restricted.

**Equal treatment:** free and premium accounts receive identical retention and deletion protections. There are no plan-based retention differences, no reduced deletion rights for free users and no weaker privacy protections for free users.

**Warnings:** users must receive warnings before permanent deletion, with affected asset categories and applicable deadlines made understandable. This decision does not specify a warning schedule or notification channel.

**Preserved decisions:** A-030 upload limits, A-031 10 GB logical quota, A-032 reservation/accounting, A-033 abandoned incomplete-upload expiry and immutable-original requirements remain in force.

**Boundary:** this is a documentation and architecture decision only. It does not implement deletion jobs, archival, account-deletion workflows, warnings, backups, storage changes or backend functionality. It does not activate services or authorize real customer data.

**Record:** O-021 is decided by this record and is no longer open.

### A-035 — O-020 initial backup storage (founder-approved)

**Decision:** initial backup storage is:

1. Local, self-hosted backups during development.
2. Stored separately from the main application data.
3. No paid cloud storage during initial development.
4. Secure off-site backups may be considered later when suitable infrastructure becomes available.
5. Any future paid service requires separate founder authorization.

**Boundary:** no backup system, bucket, account, host or paid service is created or activated by this decision.

### A-036 — O-020 backup frequency and verification (founder-approved)

1. Automated backups must run **daily**.
2. Additional backups must be created before major database migrations.
3. Additional backups must be created before risky system changes.
4. Backup integrity must be verified after creation.
5. Failed integrity verification must be reported.
6. An unsuccessful backup must never be silently classified as successful.

**Boundary:** no scheduler, backup job, integrity checker or reporting channel is implemented.

### A-037 — O-020 backup encryption and key protection (founder-approved)

1. Backups must be encrypted before storage.
2. Strong, modern encryption must be used.
3. Encryption keys must be stored separately from backup files.
4. Key access must be restricted to authorized administrators.
5. Encryption keys must never be exposed in frontend code.

**Boundary:** no key-management system, encryption job or administrator interface is implemented. The key-rotation schedule is not specified by this decision.

### A-038 — O-020 recovery point objective (founder-approved)

The initial approved **RPO is 24 hours**. The platform aims to limit data loss to no more than **24 hours** following a disaster.

This is a **target, not a verified achievement**. It must be validated through actual backup and recovery testing. No recovery test has been executed.

### A-039 — O-020 recovery time objective (founder-approved)

The initial approved **RTO is 12 hours**. The platform should aim to restore operational service within **12 hours** following a serious failure.

The **4-hour** target is a future improvement objective, not a current guarantee. Both targets must be validated through recovery testing. No recovery test has been executed.

### A-040 — O-020 backup restoration testing (founder-approved)

1. Restoration tests must be performed **monthly**.
2. Testing must be repeated after major backup-system changes.
3. Restored databases must be verified.
4. Restored files must be verified.
5. Previously recorded deletion requests must be reapplied before the restored system serves users.
6. Every restoration test must be recorded.
7. Failures and corrective actions must be recorded.

**Boundary:** no restoration test has been performed, no restore environment exists and no test record has been produced.

### A-041 — O-020 backup failure monitoring and alerts (founder-approved)

Authorized administrators must be alerted immediately when:

1. A backup fails.
2. Backup integrity verification fails.
3. Available storage capacity becomes insufficient.

Failures must be recorded. Recovery actions must be recorded. A failed backup must never be silently classified as successful.

**Boundary:** no monitoring, alerting, storage-capacity check or incident log is implemented. No paid monitoring service is approved.

**Record:** O-020 is decided by A-035 through A-041 and is no longer open. A-034's 30-day backup retention, deletion reapplication requirement and secure-backup requirement remain in force.

### A-042 — O-015 H.264/AAC patent-licensing posture (founder-approved)

**Decision:**

1. H.264/AAC MP4 remains a required export format in the GOLDEN AI ADVERTISING STUDIO product vision.
2. Commercial codec patent clearance is deferred until before commercial launch.
3. The export architecture must remain codec-flexible so codecs can be changed or added without rebuilding the entire platform.
4. No codec patent licences are to be purchased now.
5. No paid commitments, service activation or spending are authorized.
6. Commercial H.264/AAC distribution must not be described as legally cleared until the appropriate review has been completed.
7. Before commercial launch, obtain a qualified legal review of applicable codec patent obligations in the intended markets and the actual platform business model.

**Preserved requirement:** A-021 remains in force: 9:16 1080×1920, 1:1 1080×1080 and 16:9 1920×1080 exports at 30 fps, H.264/AAC MP4, -14 LUFS. This decision does not remove or downgrade any approved export format.

**Codec flexibility:** codec and container profiles must be separable from the timeline, EDL, render job and delivery layer. Changing or adding a codec must not require rebuilding the platform.

**Boundary:** this is an architectural and planning decision, not a legal opinion or proof of patent clearance. It does not purchase a licence, activate a paid service, authorize spending or implement a codec change. No exemption, price or worldwide clearance is claimed.

**Record:** O-015 is decided by this record and is no longer open. The pre-launch qualified legal review remains an unresolved legal gate, not an open architectural decision.

### A-043 — O-019 local email capture and hosted email deferral (founder-approved)

**Decision:**

1. Use **Mailpit** for local development email capture and testing.
2. Do not send real emails during local development.
3. Do not select or activate a hosted email provider yet.
4. Defer hosted email delivery until real hosted account-verification or password-reset emails become necessary.
5. Any hosted email provider selection or activation requires separate founder approval.
6. No paid email services, subscriptions, accounts or spending are authorized.

**Local versus hosted:** Mailpit is a local test sink only. It is not a production mail service, does not deliver mail to real inboxes and must not be treated as verification or password-reset delivery for real users. Hosted email remains disabled and unconfigured.

**Boundary:** this is a documentation and planning decision only. It does not install Mailpit, configure SMTP, create credentials, send email, activate a hosted provider, create an account, authorize spending or implement authentication flows.

**Preserved decisions:** A-028 Supabase Auth approval, the hosted Supabase Free plan remaining inactive, A-026 zero budget and the requirement for separate approval of any hosted service remain in force.

**Record:** O-019 is decided by this record and is no longer open. Hosted email provider selection remains deferred, not approved.

### A-044 — Milestone 2 local WebM renderer (engineering decision, not a founder spending or deployment approval)

**Decision:** the first actual-render milestone uses the browser's
`MediaRecorder` API through `site/studio-renderer.js`. It renders the selected
source range to WebM with these hard limits: 100 MB source, 60-second selected
range, 1280 px longest edge, 30 fps. It includes source audio when the browser
exposes an audio track and the user has not selected mute. It never uploads or
overwrites the source.

**Why not FFmpeg.wasm:** the official `@ffmpeg/core` 0.12.10 package is
GPL-2.0-or-later, the official build uses `--enable-gpl`, the core is about
31 MB of WebAssembly, multithreading needs cross-origin isolation, and the
current CSP does not permit the required worker/WASM execution. Bundling it
without a founder decision would create an unreviewed GPL obligation. The full
evidence is in `docs/FFMPEG_WASM_EVALUATION.md`.

**Boundary:** this decision does not approve MP4/H.264 export, paid services,
GPU rendering, multi-clip editing, captions, cinematic scenes, AI presenters or
deployment. A-042's codec patent gate and A-026's zero budget remain in force.
The adapter boundary is deliberately replaceable by a native FFmpeg worker or
an approved FFmpeg.wasm core later.

**Verification:** `node tests/check_renderer.js` checks limits, range validation,
codec selection, output planning and page integration. `python3
tests/check_renderer_browser.py` records a synthetic source with audio, renders
a 1.5-second trimmed clip, checks duration/dimensions/audio/playback, verifies a
real downloaded WebM file and exercises muted render, cancel and corrupt-source
error states. It skips only when Chromium is unavailable.

### A-045 — Milestone 3A ordered multi-clip sequence (engineering decision, not a founder spending or deployment approval)

**Decision:** Milestone 3A composes an ordered list of up to six local video
clips into one sequential WebM. Each clip keeps a non-destructive trim range.
The sequence renderer uses one canvas capture stream, one audio graph and one
`MediaRecorder`, switching the hidden video element from clip to clip. Clips are
decoded one at a time; all source files remain selected in memory so the user
can re-trim or reorder without re-uploading.

**Limits:** 6 clips, 100 MB per clip, 60 seconds per selected clip range,
180 seconds total selected duration, 300 MB aggregate source, 1280 px longest
edge, 30 fps, WebM. The first clip sets the output frame; other aspect ratios
are letterboxed. Source audio is included when the browser exposes it and the
user has not selected mute.

**Why these limits:** they keep the browser within the same conservative
single-clip envelope while bounding total decode time and memory. They are not
a server-quality promise. A phone may not encode a long sequence reliably.

**Boundary:** this decision does not approve MP4/H.264 export, transitions,
overlays, per-clip audio mixing, captions, ASR, cinematic scenes, AI presenters,
paid services or deployment. A-042's codec patent gate, A-044's single-clip
renderer decision and A-026's zero budget remain in force.

**Verification:** `node tests/check_multi_clip.js` checks ordering, duration,
limits, invalid ranges, plan safety and page integration. `python3
tests/check_multi_clip_browser.py` records two synthetic clips with audio,
loads both through the real multiple-file input, reorders and trims them,
previews the sequence, renders and downloads a 2.0-second WebM, checks audio and
muted output, cancels a render, saves the sequence plan, removes a clip and
checks the 390 px layout. It skips only when Chromium is unavailable.

## Not decided by an agent

Agents may prepare options and evidence. They may not set prices, approve spending, activate paid services, change repository visibility, merge repositories or deploy the public site.
