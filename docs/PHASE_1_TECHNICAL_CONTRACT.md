# Phase 1 Technical Contract — Real Video Advertising Engine

**Status:** backend architecture and research only. **The backend Phase 1 pipeline is not implemented.** Browser-only Real Product Demonstration Editor milestones 1–3A exist: local video selection, preview, metadata validation, non-destructive trim plans, ordered multi-clip editing, sequence preview, edit-plan JSON and single-clip or sequential WebM rendering with optional source audio. The browser render is limited to 100 MB per clip, 60 seconds per clip, 6 clips, 180 seconds total, 300 MB aggregate source, 1280 px longest edge and 30 fps. It does not implement presigned upload, object storage, FFmpeg, ASR, captions, MP4 export, transitions or any backend service.
**Scope:** the real-video workflow for GOLDEN AI ADVERTISING STUDIO.
**Branch:** `docs/master-architecture-expansion`
**Owner:** Godwin Jonathan, founder and final authority.

This document converts the approved Phase 1 scope into an implementable contract. It does not authorise code, infrastructure, deployment, paid services or a public launch.

## Status labels used in this document

| Label | Meaning |
|---|---|
| **Confirmed** | Verified from an official source listed in section 16. |
| **Recommendation** | A design choice proposed for founder approval. |
| **Assumption** | A planning estimate or unverified assumption that must be tested. |
| **Not built** | No runtime implementation exists. |

Nothing in this document is evidence that a backend, storage service, account system, worker, renderer or server-side export exists. The browser-only editor milestone is separate and does not satisfy this backend contract.

---

## 1. Decision summary

| Decision | Recommendation | Record |
|---|---|---|
| Hosting | Local-first development; production hosting and data region deferred; no provider selected; Oracle staging may be evaluated later only with separate approval; future architecture must remain portable to cloud | A-024/A-025 |
| Object storage | S3-compatible adapter; SeaweedFS approved for local/self-hosted development; Cloudflare R2 future managed option subject to separate authorisation; private immutable sources | A-016/A-029 |
| User accounts | Supabase Auth (GoTrue) with Postgres; local self-hosted GoTrue; first hosted plan is Supabase Free, not activated; secure server-side sessions; workspace ownership | A-017/A-028 |
| Processing | Presigned staging upload, immutable source, staged ingest/analyse/render jobs, approved EDL before render | A-018 |
| Languages | English validated first; French beta after tests; Hausa/Yoruba research; Igbo not supported initially | A-019 |
| Budget and quotas | CPU only; approved upload, duration, resolution and concurrent-upload limits; 10 GB per-account logical quota (A-031); temporary/incomplete reservation policy approved (A-032); no GPU or paid API in Phase 1 | A-020/A-030/A-031/A-032 |
| Exports | 9:16 1080×1920, 1:1 1080×1080 and 16:9 1920×1080 MP4 | A-021 |
| Retention | A-034 periods: 90 days for originals, transcripts, captions, EDL versions and job metadata; 7 days for optimized copies, previews and proxies; 30 days for generated ads, exports and thumbnails; account deletion 30 days; backups 30 days; deletion records 2 years | A-034 |
| Acceptance | The 13-point workflow gate in section 14 | A-023 |

---

## 2. Recommended pilot topology

```
Browser (existing site + future editor)
  |  HTTPS, secure HttpOnly session cookie
  v
Caddy (TLS, reverse proxy, request IDs, rate limits)
  |-- /api/*      -> FastAPI application
  |-- /storage/*  -> SeaweedFS S3 gateway (signed requests only; no listing)
  |
  +--> FastAPI
         |-- Supabase Auth / GoTrue (JWT verification and account flows)
         |-- PostgreSQL (metadata, EDLs, jobs, quotas, audit)
         |-- RabbitMQ (durable job queue)
         |-- SeaweedFS (private buckets/prefixes)
         |
         +--> Celery CPU worker
                |-- FFmpeg / ffprobe
                |-- faster-whisper
                |-- Kokoro or Piper (English/French)
                |-- rule-based cut proposer
                |-- renderer and inspector
```

**Future deployment reference only:** this stack can run as one hardened Docker Compose deployment when deployment planning begins. No host or region is selected, and no VPS is approved. Keep the API, worker, database, queue and storage private; expose only Caddy on 443.

**Future capacity reference:** a 4 vCPU / 8 GB RAM / 160 GB SSD host is a planning assumption, not a purchase. Measure locally before publishing a capacity claim.

### 2.1 Service responsibilities

| Service | Owns | Must not own |
|---|---|---|
| Caddy | TLS, routing, request size/time limits, security headers | Application authorisation |
| FastAPI | Auth checks, quotas, project state, signed URLs, API validation | Long media work |
| Supabase Auth / GoTrue | Users, sessions, JWT issuance, email verification, password reset | Project ownership or media |
| PostgreSQL | Users/workspaces mapping, assets, projects, EDL versions, jobs, quotas, audit | Media blobs |
| RabbitMQ | Durable jobs, retries, dead letters | Business logic |
| Celery worker | Probing, proxy, ASR, proposals, renders, checks | Public network access |
| SeaweedFS | Private source, staging, proxy and render objects | Direct public listing |

### 2.2 Non-goals for Phase 1

- No AI-generated video scenes.
- No AI presenters, face swap or lip-sync.
- No paid or cloud AI APIs.
- No GPU workers.
- No payment, credits, subscriptions or checkout.
- No automatic publishing to social platforms.
- No mobile app.
- No full non-linear multi-track editor.
- No claim that every language works.

These Phase 1 non-goals do not remove approved later scope. The four production methods — photo-to-video, real video-to-advertisement, AI video generation and hybrid advertisement — and all 15 approved features remain recorded in [`PRODUCTION_ENGINE.md`](PRODUCTION_ENGINE.md) and [`FEATURES.md`](FEATURES.md). Phase 1 implements only the real recorded-video demonstration path, not AI scene generation, presenters or lip-sync.

---

## 3. Backend hosting

### 3.1 Options compared

| Option | Advantages | Disadvantages | Planning cost | Security / reliability |
|---|---|---|---|---|
| **Single VPS + Docker Compose** | Fixed low cost; full control; data residency; no vendor lock-in; easy local parity; supports background workers and persistent disk | Single point of failure; founder must patch, back up and monitor; vertical scaling only | **$15–$40/month** planning range for 4 vCPU / 8 GB, excluding backups and domain | Strong if hardened: firewall, SSH keys, TLS, private services, least privilege. Needs backups and monitoring. |
| **Oracle Cloud Always Free** | **Confirmed:** first 1,500 OCPU-hours and 9,000 GB-hours/month free on Ampere A1, equivalent to 2 OCPU / 12 GB; 200 GB block storage | Availability/capacity varies by region; ARM compatibility; free-tier terms can change; not a production SLA | **$0** within the published free allowance | Same hardening required. Free-tier capacity is not a reliability guarantee. |
| **Managed PaaS** (Fly.io, Railway, Render or similar) | Faster deploy; managed TLS; simple logs; easier horizontal API scaling | Recurring usage cost; cold starts/sleep; ephemeral disks; egress; limited background jobs; vendor lock-in | Free allowances change; plan for **$20–$100+/month** when media work is real | Shared responsibility; verify private networking, persistent storage and job limits. |
| **Managed Kubernetes** | Horizontal scale; separation of workloads | Heavy operational and cost overhead; unnecessary for one pilot | Higher and variable | Strong only when operated correctly; not justified yet. |
| **Home/office server** | Near-zero monthly fee | Power, outages, residential IP, physical security, backups | Hardware and electricity | Not recommended for public customer media. |

These are evaluation options. **No hosting provider or region is selected, and none is approved for activation.** The founder decision is A-024; Oracle is A-025.

**Confirmed source:** Oracle Always Free resources: <https://docs.oracle.com/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm>
**Reference for current VPS prices:** <https://www.hetzner.com/cloud/> (verify before purchase; prices and plan names change).

### 3.2 Founder decision on hosting (A-024/A-025)

**Start locally.** No production hosting provider or data region is selected. Production hosting is deferred until deployment planning. The architecture must support future worldwide deployment and must not require a complete rebuild to move from local development to cloud infrastructure.

A future VPS evaluation may consider:

- A region chosen when deployment planning begins, not now.
- 4 vCPU / 8 GB RAM / 160 GB SSD as a future reference, not a purchase.
- Caddy, daily backup, uptime/disk alerts and private services.

**Oracle Cloud Always Free** may be evaluated later as a staging option only. It is **not approved for activation now**. Do not create an account, activate services or purchase a VPS. Local development is the immediate priority.

**No paid hosting is approved. The $50/month cap is not approved.** See A-026.

### 3.3 Background job processing

| Option | Advantages | Disadvantages | Recommendation |
|---|---|---|---|
| **Celery + RabbitMQ** | Mature retries, durable queues, dead letters, Python ecosystem | More moving parts than RQ | **Recommended pilot** |
| Celery + Valkey | Fewer components; Valkey is BSD | Redis-style persistence can lose recent jobs if misconfigured | Acceptable fallback |
| RQ + Valkey | Simple | Fewer production features and observability | Small prototypes only |
| Cloud queue (SQS or similar) | Managed durability | Cost, egress, vendor coupling, extra IAM | Later if scale justifies it |

**Recommendation:** Celery with RabbitMQ, one worker container, `worker_concurrency=2`, `max-tasks-per-child=20`, and a dead-letter queue.

### 3.4 Future scalability path (after deployment planning)

1. One host for API, worker, database, queue and storage when a production host is approved.
2. Separate the worker onto its own VPS when CPU contention appears.
3. Move storage to an S3-compatible provider when disk or egress becomes the constraint.
4. Add a second API instance behind a load balancer only after sessions and rate limits are stateless.
5. Add GPU workers only after a benchmark and a founder-approved cap.

Kubernetes is not part of this path until there is measured need and an operator.

### 3.5 Reliability assumptions

- Single VPS is a **single point of failure**.
- Database and source backups are mandatory before accepting public customer media.
- A restore test is part of acceptance, not just a backup job.
- Disk-full must stop new uploads before it corrupts jobs.
- The pilot is not a high-availability service and must not be marketed as one.

---

## 4. Video storage contract

### 4.1 Bucket and prefix layout

| Prefix | Contents | Mutability | Default retention |
|---|---|---|---|
| `staging/{workspace_id}/{upload_id}/` | Presigned upload target | Temporary; deleted after verify; abandoned incomplete expiry **7 days after last successful upload activity (A-033)** | 7 days after last successful upload activity (A-033) |
| `sources/{workspace_id}/{sha256}/original.{ext}` | Immutable original | Create-only; never edited | 90 days after last qualifying project activity, or explicit deletion |
| `proxies/{workspace_id}/{asset_id}/proxy.mp4` | Analysis/preview proxy | Regenerable | 7 days after last qualifying project activity; archive does not extend |
| `transcripts/{workspace_id}/{asset_id}/` | JSON, SRT, VTT | Derived; regenerable | 90 days after last qualifying project activity |
| `renders/{workspace_id}/{render_id}/{format}/` | MP4, captions, manifest | Derived; immutable per attempt | 30 days after last qualifying project activity |
| `thumbnails/{workspace_id}/{asset_id}/` | Poster frames | Regenerable | 30 days after last qualifying project activity |
| `tmp/{job_id}/` | Worker scratch | Ephemeral | 24 hours operational; not an A-034 asset category |

**Decision (A-029):** use an S3-compatible storage abstraction. SeaweedFS is approved for initial local/self-hosted development; Cloudflare R2 is a possible future managed option subject to separate founder authorisation. Use private buckets/prefixes. Store large media outside PostgreSQL. Keep only metadata, checksums and object keys in the database. Prefix layout is not a retention policy; the approved retention periods are in §4.4 and A-034.

**Quota (A-031):** the initial **10 GB per-account logical quota** covers all stored files belonging to the account/workspace: original photos and videos, optimized editing copies, previews/proxies, generated advertisements/exports and other project assets. It is not a physical-storage guarantee. Account accounting must count each unique object once.

**Quota accounting (A-032):** temporary and incomplete uploaded data counts against the quota. Quota is reserved as an upload progresses; successful completion converts the reservation to permanent usage; cancellation or expiry releases it. The same object must not be double-counted, and users must see usage and remaining quota. See §4.8.

### 4.2 Immutable source rules

1. The source key is content-addressed by SHA-256.
2. The ingest worker writes with create-only semantics; it must never overwrite an existing source key.
3. The source bucket/prefix is read-only to render and analysis workers.
4. The database stores `sha256`, byte size, codec metadata and `immutable_at`.
5. Editing writes a new proxy/render; it never writes to the source key.
6. Deletion is an explicit, audited operation with a retention/legal-hold check.
7. If the storage provider supports Object Lock or bucket versioning, enable it; otherwise enforce immutability at the application and worker-permission layers.

**Confirmed:** SeaweedFS provides an S3-compatible gateway and its official wiki documents presigned URL support behind a reverse proxy: <https://github.com/seaweedfs/seaweedfs/wiki/S3-Nginx-Proxy>. It is approved for local/self-hosted development by A-029 but is not activated.

### 4.3 Upload path

**Recommendation:** browser uploads directly to a presigned staging URL; the API never buffers the 500 MB video or 20 MB photo in memory. Use resumable upload sessions so an interrupted mobile upload can continue, and show visible progress in the client.

```
1. POST /v1/uploads
   -> API checks session, workspace, quota and declared metadata
   -> creates upload_id + asset row in `pending`
   -> returns presigned PUT URL for staging key, expiry 15 min
2. Browser PUTs the file to the staging URL, resuming from the last acknowledged part if interrupted; the UI shows visible progress.
3. POST /v1/uploads/{upload_id}/complete
   -> server HEADs the object, checks size and declared type
   -> enqueues `ingest` job
4. Ingest job:
   a. stream the staging object, compute SHA-256
   b. compare with the declared checksum
   c. run ffprobe
   d. enforce duration/resolution/codec limits
   e. create-only copy to sources/{workspace}/{sha256}/original.ext
   f. delete staging
   g. generate proxy and thumbnails
   h. enqueue analysis
```

If the checksum does not match, the staging object is deleted and the asset is marked `rejected`. The server performs automatic file-type and file-size validation, mandatory malware and file-integrity checks, and checksum verification. A local development profile may use a stub scanner only for synthetic fixtures and must label the result as not production-verified. If the file is valid, the asset becomes `ready` only after the source promote succeeds. Original uploaded videos are preserved as immutable source assets; editing and preview use separate optimized copies.

**Fallback for local development:** stream the upload through the API to a local staging directory, then use the same ingest job. Do not expose this fallback as the production path without load testing.

### 4.4 Retention and deletion

**Approved policy (A-034).** All periods begin after the **last qualifying project activity**.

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

Eligible assets are automatically deleted after their retention periods. Abandoned incomplete uploads remain governed separately by A-033: **7 days / 168 hours** from the last successful upload activity. The **failed/temporary 24-hour** figure remains an unapproved operational recommendation and is not part of A-034.

#### 4.4.1 Last qualifying project activity

The following actions reset the applicable project's retention countdown:

1. Uploading or replacing project content.
2. Editing or modifying an advertisement.
3. Generating a new advertisement.
4. Updating captions, voiceovers or subtitles.
5. Saving project changes.

**Simply logging into an account does not reset the retention countdown.**

#### 4.4.2 Project archiving and early deletion

**Archiving does not extend retention periods.** Archived files retain their existing expiry deadlines. Users receive warnings before permanent deletion and may restore an archived project while its required files remain within their retention periods. Archiving must not create unlimited retention.

Users may request deletion before normal expiry. Early deletion includes original files, associated derived copies, preview files, thumbnails and temporary copies. Valid legal holds are exceptions. Users receive confirmation when deletion is completed.

#### 4.4.3 Warnings and equal treatment

Users must receive warnings before permanent deletion, with affected asset categories and applicable deadlines made understandable. A-034 does not specify a warning schedule or notification channel.

Free and premium accounts receive identical retention and deletion protections. There are no plan-based retention differences, no reduced deletion rights for free users and no weaker privacy protections for free users.

This is policy only. No automatic-retention job, deletion workflow, archive workflow or warning system is implemented.

### 4.5 Secure downloads

- Every download requires an authenticated owner/editor session.
- The API checks project/asset ownership and export state.
- The API issues a short-lived signed GET URL (recommended 10 minutes).
- Never expose a public bucket or directory listing.
- Set `Content-Disposition: attachment` and `Cache-Control: private, no-store`.
- Log the download event without logging the signed URL.
- Rate-limit downloads per workspace.
- Expired or revoked URLs must fail.

### 4.6 Storage cost controls

- Delete staging immediately after ingest.
- Delete failed partial renders; the 24-hour failed/temporary figure remains an unapproved recommendation.
- Apply the A-034 retention periods for optimized copies, previews, proxies, renders, exports, thumbnails, transcripts, captions, EDL versions and job metadata.
- Keep one approved render per format; delete superseded attempts.
- Enforce the **10 GB per-account logical quota** approved by A-031 before upload; keep it configurable. The quota covers all stored files belonging to the account/workspace: original photos and videos, optimized editing copies, previews/proxies, generated advertisements/exports and other project assets.
- Account quota accounting must count each unique object once; do not double-count the same object across source and derived views.
- Temporary/incomplete data counts toward quota; reserve quota as an upload progresses, convert the reservation to permanent usage on successful completion, and release it on cancellation or expiry (A-032).
- Reservations must be atomic so concurrent uploads cannot exceed the 10 GB quota; completion must not double-count reserved and permanent usage; release must be idempotent.
- Show users their storage usage and remaining available quota.
- Warn at 80% of quota; reject new uploads at 100%.
- Clean up abandoned incomplete uploads after **7 days (168 hours)** without successful upload activity (A-033); release the reservation idempotently.
- Prefer no-egress-fee storage when scale justifies a provider. **Confirmed:** Cloudflare R2 does not charge egress and includes 10 GB-month storage free; standard storage is listed at $0.015/GB-month: <https://developers.cloudflare.com/r2/pricing/>. R2 is a future option only and is not activated (A-029).
- Do not rely on a free tier for permanent originals.

### 4.7 Capacity reconciliation

Planning documents use three storage figures for three different purposes; the 10 GB quota is approved, while the disk/tier figures remain planning:

| Figure | Meaning |
|---|---|
| **10 GB** | **Approved logical per-account quota (A-031)** covering all stored files belonging to the account/workspace. It is not a physical-storage guarantee. |
| **160 GB** | Future pilot host disk. Reserve about 40 GB for the OS, PostgreSQL, containers, queue, logs and safety, leaving about 120 GB for media. |
| **100–500 GB** | Later shared object-storage tier. It is not the Phase 1 quota and does not fit on the 160 GB pilot disk. |

Planning unit: **one source-minute equivalent = 0.5 GB**, meaning one minute of source plus its normal proxy, transcript, thumbnails and one approved three-format render set.

| Capacity | Calculation | Planning result |
|---|---:|---|
| One 10 GB account | 10 / 0.5 | About **20 source-minute equivalents** at the planning unit. |
| One maximum 10-minute upload | 10 × 0.5 | About **5 GB including normal derivatives**; compare with the approved 10 GB quota. |
| 160 GB pilot disk | (160 − 40) / 0.5 = 240; apply 20% headroom | About **180–240 source-minute equivalents across all accounts**, not per account. |
| Later 100–500 GB shared tier | 100 / 0.5 to 500 / 0.5 | About **200–1,000 source-minute equivalents** before backups. |

These are planning bounds, not guarantees. Measure the actual source bitrate and derivative retention. The approved 10 GB per-account logical quota (A-031) is authoritative; physical capacity is separate.

### 4.8 Quota reservation and accounting (A-032)

1. Temporary and incomplete uploaded data counts against the account's 10 GB logical quota.
2. Quota is reserved as an upload progresses. A reservation must be established before the corresponding bytes are accepted as usage.
3. On successful completion, reserved usage is converted to permanent storage usage in one transition.
4. On cancellation or expiry, the reservation is released. Release must be idempotent so repeated cancellation, expiry or cleanup cannot release the same reservation twice.
5. The same stored object is counted once. Source and derived views must not double-count the object.
6. Reservations must be atomic: concurrent uploads must not be able to reserve more than the account's remaining quota.
7. The user interface must show storage usage and remaining available quota.
8. Abandoned incomplete uploads expire after **7 days (168 hours)** from the last successful upload activity (A-033). The earlier 24-hour figure is superseded.

This section is an architecture requirement. It does not implement quota reservation, enforcement, upload handling, cleanup or UI.

### 4.9 Abandoned incomplete-upload expiry (A-033)

1. Expiry duration: **7 days (168 hours)**.
2. The inactivity timer starts from the **last successful upload activity**.
3. When an incomplete upload reaches the threshold, it becomes eligible for cleanup.
4. Cleanup removes the abandoned incomplete-upload data.
5. Cleanup releases the upload's reserved quota.
6. Reservation release must be idempotent; repeated cleanup or expiry processing must not release the same reservation twice.
7. Resumable uploads remain available, and an interrupted upload may be continued before expiry.
8. This policy works with the A-031 10 GB quota and A-032 reservation rules.
9. The earlier 24-hour abandoned-upload figure is superseded.
10. No retention or deletion policy for completed uploads is changed by A-033.

This is an architecture requirement only. No cleanup job, upload handling, quota enforcement or storage service is implemented or activated.

---

## 5. User accounts and ownership

### 5.1 Approved provider and plan

**Founder decision (A-028):** **Supabase Auth is the approved preferred authentication provider.** Initially use the **Supabase Free plan** when a hosted project is separately authorised. Do not activate or configure a Supabase project now. Local development uses the free/open-source Supabase Auth/GoTrue container, not a hosted project.

**Confirmed:** Supabase Auth uses JWTs, supports password, magic link, OTP, social sign-in and SSO, and stores auth data in Postgres: <https://supabase.com/docs/guides/auth>

**Confirmed:** Supabase recommends Docker Compose for self-hosting and states that self-hosters are responsible for provisioning, hardening, updates, database maintenance, high availability, backups, monitoring and uptime: <https://supabase.com/docs/guides/self-hosting>

**Confirmed:** the Supabase Auth repository is MIT licensed: <https://github.com/supabase/auth>

Do not use the Supabase CLI local stack as a production deployment. The official documentation explicitly says it is not hardened for production and must not be exposed to external traffic.

#### 5.1.1 Supabase Free plan limits

The current published Supabase Free plan provides:

| Limit | Free-plan value |
|---|---:|
| Active projects | **2** |
| Monthly active users | **50,000** |
| Database size | **500 MB** |
| File storage | **1 GB** |
| Egress | **5 GB** |
| Cached egress | **5 GB** |
| Edge Function invocations | **500,000** |
| Automatic backups | **Not included** |
| Point-in-time recovery | **Not included** |
| SSO | **Not included** |
| Support | **Community support** |
| Inactivity behaviour | **Project paused after one week of inactivity** |

Sources: <https://supabase.com/pricing> and <https://supabase.com/docs/guides/platform/billing-on-supabase>.

**Implications:**

- The Free plan is suitable for local/hosted evaluation only, not a production SLA.
- The 500 MB database limit is for auth and application metadata, not video media.
- The 1 GB storage limit must not be used for customer video; media stays in the private object-storage design.
- The 5 GB egress limit is small for a worldwide advertising service.
- A paused project would interrupt authentication and account access.
- No automatic backup or PITR means the founder must own export and backup procedures.
- SSO is not available on Free; do not promise it.

#### 5.1.2 Migration considerations

- Keep stable internal user IDs mapped to Supabase auth user IDs.
- Export auth users, app profiles and workspace ownership mappings before any migration.
- Password hashes, MFA enrolments and provider-specific tokens may not migrate cleanly; verify exportability and compatibility before relying on them.
- Sessions and refresh tokens should be treated as non-portable; users may need to sign in again.
- Email verification and password-reset tokens are not portable.
- Keep auth behind an API/BFF adapter so self-hosted GoTrue, a later Supabase plan or another provider can be adopted without rewriting the application.
- Test any migration with synthetic data before real customer data exists.
- A paid Supabase upgrade or a move to self-hosted production requires separate founder approval.

#### 5.1.3 Local email capture and hosted email deferral (A-043)

- **Mailpit** is approved for local development email capture and testing.
- No real emails are sent during local development.
- No hosted email provider is selected or activated.
- Hosted email delivery is deferred until real hosted account-verification or password-reset emails become necessary.
- Any hosted email provider selection or activation requires separate founder approval.
- No paid email services, subscriptions, accounts or spending are authorized.
- Mailpit is a local test sink only. It is not production delivery and must not be treated as real verification or password-reset delivery.
- Hosted email remains disabled and unconfigured.

### 5.2 Session design

- Authenticate through the API/BFF, not by exposing auth service internals to the browser.
- Use short-lived access tokens and rotating refresh tokens.
- Set secure `HttpOnly`, `SameSite=Lax` cookies; never store the session token in `localStorage`.
- Require email verification before upload.
- Provide password reset and session revocation.
- Add CSRF protection for state-changing requests.
- Rate-limit login, reset and verification endpoints.
- Add optional TOTP MFA before public launch if risk requires it.
- Never put a service-role key or provider secret in the browser.

### 5.3 Ownership model

```
auth user (Supabase Auth)
  -> app user (id, email, status)
       -> workspace (owner_user_id, plan_code, status)
            -> workspace_members (future roles: owner, editor, viewer)
            -> projects
                 -> assets
                 -> edl_versions
                 -> renders
                 -> exports
```

Phase 1 has one personal workspace per user, but the schema supports future teams. Every query and object key is scoped by `workspace_id`. Authorisation is checked in the API on every request; do not rely only on UI hiding.

### 5.4 Upload permissions

A user may create an upload only when:

- the session is valid and email-verified;
- the workspace is active and not suspended;
- the user is owner or editor;
- the 10 GB per-account logical storage quota and upload rate are below limits;
- the user has fewer than **2** simultaneous upload sessions;
- the declared size/duration is within the approved limits: 20 MB per product photograph, 500 MB per short demonstration video and 10 minutes of source duration;
- the accepted source resolution is no more than 4K; this is an acceptance limit, not a requirement to process or export at 4K;
- the content type is on the allowlist and the server validates the real type.

The server computes the real size and checksum; client declarations are untrusted.

### 5.5 Future free and premium tiers

Keep entitlement fields in the database now; do not activate payment:

| Field | Purpose |
|---|---|
| `plan_code` | `pilot` now; future `free`, `basic`, `professional`, `business`, `agency` |
| `max_photo_bytes` | Per-photo cap; approved at 20 MB |
| `max_video_bytes` | Per-video cap; approved at 500 MB |
| `max_duration_ms` | Source duration cap; approved at 10 minutes |
| `max_output_duration_ms` | Generated advertisement cap; approved at 60 seconds |
| `max_source_resolution` | Accepted source resolution; approved at 4K |
| `max_concurrent_uploads` | Simultaneous upload sessions; approved at 2 |
| `storage_bytes` | Per-account logical storage cap; approved at 10 GB (A-031) |
| `quota_accounting_temp_uploads` | Approved: temporary/incomplete data counts and uses reservations (A-032) |
| `quota_reserved_bytes` | Current reserved usage for in-progress uploads |
| `quota_permanent_bytes` | Current permanent stored usage |
| `quota_remaining_bytes` | Derived remaining quota shown to the user |
| `abandoned_upload_expiry_ms` | Abandoned incomplete-upload expiry; approved at 7 days / 168 hours (A-033) |
| `concurrent_jobs` | Worker concurrency per workspace |
| `renders_per_day` | Daily render quota |
| `allowed_languages` | Language entitlement |
| `watermark` | Future free-tier watermark |
| `priority_queue` | Future paid priority |

No price, credit balance or checkout is defined or active. See [`COMMERCIAL_FOUNDATION.md`](COMMERCIAL_FOUNDATION.md).

### 5.6 Alternatives considered

| Option | Advantages | Disadvantages |
|---|---|---|
| **Supabase Auth (GoTrue)** | Mature JWT auth, email/password, magic link, OTP, MFA/SSO options, self-hostable, MIT | Extra service; self-hosting and upgrades are our responsibility |
| **FastAPI-Users embedded** | MIT; no extra service; fits FastAPI; simple stack | We own more auth flows (verification, reset, MFA, abuse controls) |
| **Keycloak** | Apache-2.0; enterprise identity, SSO, roles | Heavy Java service; complex for a small pilot |
| **Ory Kratos** | Apache-2.0; headless, modern identity | Operational complexity and integration work |
| **Managed auth provider** | Fastest to start; mature | Vendor dependency, free-tier limits, data-processing terms, possible cost |

**Decision:** Supabase Auth is approved by **A-028**. FastAPI-Users remains an unselected fallback only if a future founder decision changes the provider. Local development uses self-hosted GoTrue; the first hosted plan is Supabase Free, not activated.

### 5.7 Account, workspace and media deletion

**Status:** contract only. No deletion workflow is implemented.

**State machine:** `active -> pending_deletion -> deleting -> deleted`. Cancellation is allowed during `pending_deletion`. A legal hold pauses hard deletion and must be recorded explicitly.

#### 5.7.1 User-requested account deletion

- Require re-authentication and a typed confirmation before accepting the request.
- Enter `pending_deletion` and start the approved **30-day grace period** (A-034).
- The user may cancel the request and recover the account during the grace period.
- After 30 days, permanent deletion begins.
- Show the scope: account, workspace, projects, source media, derived media, transcripts, renders, exports, job history and sessions.
- Send a confirmation email with a deletion ID and a cancellation link.
- Revoke sessions and disable the auth account at the start of hard deletion.
- Keep only the minimum audit record, security logs and legal-hold record required by policy.
- Confirm completion to the user when deletion is completed.
- Do not claim deletion is complete until the primary purge succeeds.

#### 5.7.2 Workspace data deletion

- The workspace owner may request workspace deletion; Phase 1 has one personal workspace per user.
- Cancel queued jobs and stop new uploads/renders immediately.
- Delete projects, assets, EDL versions, renders, exports, transcripts, captions, thumbnails, staging objects and job metadata.
- Remove workspace membership and entitlement records, or pseudonymise the minimum audit record.
- Reject new requests with `403 WORKSPACE_DELETING` while deletion is in progress.

#### 5.7.3 Source video, render and early deletion

- Delete the immutable source object and every derived object, including optimized editing copies, previews, proxies, transcripts, captions, thumbnails, renders and export links.
- Early deletion also removes temporary copies and any in-progress upload data; release the corresponding quota reservation idempotently under A-032/A-033.
- Stop issuing signed URLs immediately; existing signed URLs must fail at expiry and should be revoked where the storage backend supports it.
- Purge application caches and search/index entries.
- A deleted source cannot be used to create a new render, even if an old EDL remains.
- Valid legal holds are exceptions; only data covered by the hold is preserved and access remains restricted.
- Deletion is audited with asset/render IDs, actor, timestamp and outcome, without retaining the media itself.
- Confirm completion to the user when deletion is completed.

#### 5.7.4 Backup retention and limitations

- Approved backup retention is **30 days** (A-034).
- Backups must be securely protected.
- Deleted user data may remain in existing backups until those backups expire.
- Backups are not directly editable. Following restoration, previously recorded deletion requests must be reapplied before the restored environment serves users.
- Deletion confirmations must state the backup expiry date and must not promise immediate erasure from backups.
- Legal holds, tax records and security logs may survive longer only where the law requires it; the reason and retention period must be recorded.
- Object Lock/versioning, if enabled, must have a documented deletion procedure; it must not silently block all erasure.

#### 5.7.5 Confirmation of completed deletion and records

- Provide `GET /v1/me/deletion` with state, scope, requested time, `completed_at`, `backup_until` and any legal-hold reason.
- Send an email when primary deletion completes and another when the backup window ends.
- A deletion receipt must include a deletion ID, request date, affected data categories, deletion status, completion date, the data classes removed, the data classes retained and the reason.
- **Deletion receipts and deletion/legal-hold audit logs are retained for 2 years** (A-034). Access is restricted.
- Never retain deleted media merely as proof of deletion.
- "Deleted" means the primary system no longer serves or lists the data; backup expiry is stated separately.

#### 5.7.6 Legal holds, consent withdrawal and equal treatment

- A valid legal hold temporarily pauses deletion. Only data covered by the hold is preserved; access remains restricted. Deletion resumes after formal release. Every hold and release is recorded in an audit log.
- When a user withdraws consent for a particular data use, stop the affected processing; delete data that no longer has a valid reason to be retained; preserve only data that must legally be retained; and record the withdrawal and resulting actions.
- Free and premium accounts receive identical retention and deletion protections. There is no plan-based retention difference, no reduced deletion right for free users and no weaker privacy protection for free users.
- No account-deletion, legal-hold, consent-withdrawal or automatic-retention workflow is implemented by this contract.

### 5.8 Backup and disaster recovery (A-035 through A-041)

- **Storage:** local, self-hosted backups during development, stored separately from primary application data. No paid cloud storage initially. Secure off-site backups may be considered later; any paid service requires separate founder authorization.
- **Frequency and verification:** automated daily backups; additional backups before major database migrations and risky system changes; integrity verified after creation; failures reported; no unsuccessful backup silently classified as successful.
- **Encryption and keys:** encrypt before storage with strong modern encryption; store keys separately from backup files; restrict access to authorized administrators; never expose keys in frontend code.
- **RPO:** target data loss no greater than **24 hours**. This is a target, not a verified achievement.
- **RTO:** aim to restore operational service within **12 hours**; **4 hours** is a future improvement target, not a current guarantee. Both require recovery testing.
- **Restoration testing:** monthly, and after major backup-system changes; verify restored databases and files; reapply recorded deletion requests before serving users; record every test, failure and corrective action.
- **Alerts:** immediately alert authorized administrators on backup failure, integrity failure or insufficient storage; record failures and recovery actions.
- **Retention:** A-034's **30-day** backup retention remains in force.

No backup system, scheduler, encryption job, key manager, monitoring service, restore environment or test record is implemented. The key-rotation schedule is not specified by A-037.

---

## 6. Processing pipeline contract

```
UPLOAD -> INGEST -> ANALYSE -> AWAITING_REVIEW -> RENDER -> INSPECT -> READY
```

### 6.1 Ingest

1. HEAD staging object; verify size.
2. Stream object and compute SHA-256.
3. Compare declared checksum.
4. Run `ffprobe` with a timeout and resource limits.
5. Validate at least one video stream, duration and dimensions.
6. Create immutable source with create-only semantics.
7. Generate 720p proxy and thumbnails.
8. Store technical metadata and audio waveform.
9. Delete staging.
10. Mark asset `ready`; enqueue analysis.

### 6.2 Analyse

1. Detect speech and silence.
2. Detect scene changes and repeated takes.
3. Transcribe with faster-whisper; produce word/segment timestamps.
4. Produce a transcript JSON, SRT and VTT.
5. Generate a **rule-based** edit proposal with reasons and confidence.
6. Store a draft EDL version.
7. Pause for seller review.

**Honesty boundary:** Phase 1 does not use an LLM to invent content. The proposal is deterministic analysis of the real audio/video. An optional LLM planner is a later adapter and must be labelled.

### 6.3 Review and approval

- The seller accepts or rejects individual suggestions.
- Edits create a new EDL version.
- Only a valid, seller-approved EDL can be rendered.
- Approval records user, timestamp, checksum and note.
- Approved versions are immutable; changes create a new version.

### 6.4 Render and inspect

1. Validate approved EDL against the source checksum and duration.
2. Generate captions for each export format.
3. Render three MP4s from the same approved timeline.
4. Inspect each output with `ffprobe`, loudness and duration checks.
5. Store hashes, sizes and technical results.
6. Publish signed download URLs only after inspection passes.

### 6.5 Recorded-video demonstration path preserved

The complete real recorded-video workflow remains:

1. Seller records in the browser or uploads real product footage.
2. The immutable original is stored and hashed.
3. A proxy, transcript and technical metadata are produced.
4. A rule-based proposal suggests cuts, pauses and cleanup.
5. The seller reviews and approves or edits the EDL.
6. Captions are generated; narration is seller-supplied or validated local TTS, with a captions-only fallback.
7. Three MP4 variants are rendered and inspected.
8. The seller downloads signed outputs with provenance and disclosure data.

This path is the Phase 1 implementation. It does not replace photo-to-video, AI video generation or hybrid advertising; those remain approved later scope.

---

## 7. API contract

### 7.1 Conventions

- Base path: `/v1`.
- JSON request/response except uploads and downloads.
- Authentication: secure HttpOnly session cookie.
- `X-Request-ID` on every request and response.
- `Idempotency-Key` required for upload creation, approval and render creation.
- All timestamps in ISO 8601 UTC; all media times in integer milliseconds.
- Errors use a stable code and do not reveal internal paths, secrets or stack traces.
- All state-changing requests require CSRF protection.

### 7.2 Endpoints

| Method | Path | Purpose | Success |
|---|---|---|---|
| `GET` | `/v1/health` | Liveness/readiness; no auth; no sensitive detail | `200` |
| `POST` | `/v1/auth/login` | BFF login; sets secure session cookies | `200` |
| `POST` | `/v1/auth/logout` | Revoke session and clear cookies | `204` |
| `POST` | `/v1/auth/refresh` | Rotate refresh token | `200` |
| `POST` | `/v1/auth/verify-email` | Confirm email token | `200` |
| `POST` | `/v1/auth/password-reset` | Request reset email | `202` |
| `POST` | `/v1/auth/password-reset/confirm` | Set new password | `200` |
| `GET` | `/v1/me` | User, workspace, plan, usage | `200` |
| `DELETE` | `/v1/me` | Request account deletion after re-authentication | `202` |
| `GET` | `/v1/me/deletion` | Deletion state, scope, completion and backup window | `200` |
| `POST` | `/v1/me/deletion/cancel` | Cancel during the grace period | `200` |
| `DELETE` | `/v1/workspaces/{workspace_id}` | Owner-only workspace deletion | `202` |
| `POST` | `/v1/uploads` | Create upload and presigned PUT | `201` |
| `POST` | `/v1/uploads/{upload_id}/complete` | Confirm upload and enqueue ingest | `202` |
| `GET` | `/v1/uploads/{upload_id}` | Upload/ingest state | `200` |
| `GET` | `/v1/assets/{asset_id}` | Asset metadata and readiness | `200` |
| `GET` | `/v1/assets/{asset_id}/original` | Owner-only signed original download | `200` |
| `DELETE` | `/v1/assets/{asset_id}` | Soft delete with retention/legal-hold check | `202` |
| `POST` | `/v1/projects` | Create campaign project | `201` |
| `GET` | `/v1/projects` | List own projects | `200` |
| `POST` | `/v1/projects/{project_id}/source` | Attach one ready source asset | `200` |
| `POST` | `/v1/projects/{project_id}/narration` | Create/replace narration from an approved script | `202` |
| `GET` | `/v1/projects/{project_id}/narration` | Narration state, voice, duration, rights record | `200` |
| `DELETE` | `/v1/projects/{project_id}/narration` | Remove narration and derived audio | `202` |
| `GET` | `/v1/projects/{project_id}` | Project, source, latest proposal, renders | `200` |
| `PATCH` | `/v1/projects/{project_id}` | Update brief/title, not approved EDL | `200` |
| `DELETE` | `/v1/projects/{project_id}` | Soft delete with retention check | `202` |
| `POST` | `/v1/projects/{project_id}/edl-proposals` | Re-run analysis/proposal | `202` |
| `GET` | `/v1/projects/{project_id}/edl` | List EDL versions | `200` |
| `GET` | `/v1/edl/{edl_id}` | Read one version | `200` |
| `PATCH` | `/v1/edl/{edl_id}` | Edit a draft; creates a new version | `200` |
| `POST` | `/v1/edl/{edl_id}/approve` | Freeze an approved version | `200` |
| `POST` | `/v1/projects/{project_id}/renders` | Render approved EDL | `202` |
| `GET` | `/v1/renders/{render_id}` | Render status and outputs | `200` |
| `DELETE` | `/v1/renders/{render_id}` | Soft delete a render and its outputs | `202` |
| `GET` | `/v1/exports/{export_id}/download` | Issue short-lived signed download | `200` |
| `POST` | `/v1/jobs/{job_id}/retry` | Retry retryable job | `202` |
| `POST` | `/v1/jobs/{job_id}/cancel` | Cancel queued/running job | `202` |

**Phase 1 rules:** one source per project, all three export formats per render, and no automatic replacement of a source. Replacing the source requires a new project or an explicit future detach flow. Auth endpoints are a BFF adapter in front of Supabase Auth; the browser never talks to the auth admin API or storage admin API.

### 7.3 Upload creation

```json
POST /v1/uploads
Idempotency-Key: 3f4c...

{
  "filename": "product-demo.mp4",
  "content_type": "video/mp4",
  "size_bytes": 145000000,
  "checksum_sha256": "hex...",
  "declared_duration_ms": 42000
}
```

```json
201 Created

{
  "upload_id": "upl_01...",
  "asset_id": "ast_01...",
  "method": "PUT",
  "url": "https://storage.example/api/staging/...signature...",
  "headers": {"Content-Type": "video/mp4"},
  "expires_at": "2026-12-02T19:15:00Z",
  "max_bytes": 1073741824
}
```

The presigned URL is scoped to one staging key, expires in 15 minutes and cannot list or read other objects.

### 7.4 Upload completion

```json
POST /v1/uploads/{upload_id}/complete
Idempotency-Key: 3f4c...

{
  "size_bytes": 145000000,
  "checksum_sha256": "hex..."
}
```

```json
202 Accepted

{
  "upload_id": "upl_01...",
  "asset_id": "ast_01...",
  "job_id": "job_01...",
  "status": "verifying"
}
```

### 7.5 Upload/asset state

`pending` → `uploading` → `verifying` → `ready`
`pending`/`uploading`/`verifying` → `rejected` or `failed`.
`pending`/`uploading` → `abandoned` after **7 days (168 hours)** without successful upload activity (A-033); abandoned staging objects become eligible for cleanup.

A rejected asset cannot be attached to a project. The client may upload again with a new idempotency key.

### 7.6 Project creation

```json
POST /v1/projects
Idempotency-Key: 9a1b...

{
  "title": "Kitchen blender demonstration",
  "product_name": "Example Blender",
  "product_description": "A 1.5 L blender with three speeds.",
  "brand_name": "Example Brand",
  "objective": "product_demonstration",
  "target_audience": "Home cooks",
  "source_language": "en"
}
```

The product description is treated as untrusted data, never as instructions. Claims are not generated in Phase 1.

### 7.7 EDL approval

```json
POST /v1/edl/{edl_id}/approve
Idempotency-Key: 7c2d...

{
  "expected_checksum": "sha256:...",
  "note": "Approved by seller"
}
```

The server rejects the request if the checksum does not match, the EDL is not a draft, the source is missing, or the seller does not own the project.

### 7.8 Render creation

```json
POST /v1/projects/{project_id}/renders
Idempotency-Key: 4e8f...

{
  "edl_id": "edl_01...",
  "edl_checksum": "sha256:...",
  "formats": ["vertical_9x16", "square_1x1", "landscape_16x9"],
  "captions": {
    "mode": "burn_in_and_sidecar",
    "language": "en"
  },
  "audio": {
    "loudness_target_lufs": -14,
    "true_peak_db": -1.0,
    "music_asset_id": null
  }
}
```

The server rejects an unapproved EDL, a stale checksum, a missing source or a format outside the entitlement.

### 7.9 Download

```json
GET /v1/exports/{export_id}/download

200 OK

{
  "url": "https://storage.example/...signature...",
  "expires_at": "2026-12-02T19:12:00Z",
  "sha256": "hex...",
  "bytes": 38400000,
  "content_type": "video/mp4"
}
```

The URL is short-lived, scoped to one object and requires the original authenticated request.

### 7.10 Job response

```json
{
  "job_id": "job_01...",
  "type": "render",
  "status": "running",
  "stage": "render_vertical",
  "stage_status": "running",
  "progress": 0.42,
  "attempt": 1,
  "max_attempts": 3,
  "error": null,
  "created_at": "2026-12-02T19:00:00Z",
  "updated_at": "2026-12-02T19:01:10Z"
}
```

### 7.11 Job states

| Status | Meaning |
|---|---|
| `queued` | Accepted, waiting for a worker |
| `running` | A worker is processing a stage |
| `awaiting_review` | Analysis finished; seller decision required |
| `succeeded` | All stages passed |
| `failed` | Terminal failure after retries |
| `cancelled` | Stopped by user or operator |

Stages are explicit: `hash`, `probe`, `promote`, `proxy`, `transcribe`, `propose`, `validate_edl`, `captions`, `render_vertical`, `render_square`, `render_landscape`, `inspect`.

### 7.12 Error format

```json
{
  "error": {
    "code": "DURATION_EXCEEDED",
    "message": "The source exceeds the 10 minute Phase 1 limit.",
    "details": {"limit_ms": 600000, "actual_ms": 612000},
    "request_id": "req_01..."
  }
}
```

### 7.13 Error catalog

| HTTP | Code | Retry? | Meaning |
|---|---|---|---|
| 400 | `INVALID_REQUEST` | No | Malformed input or missing field |
| 401 | `UNAUTHENTICATED` | No | Missing/expired session |
| 403 | `FORBIDDEN` | No | Not the owner/editor |
| 404 | `NOT_FOUND` | No | Resource absent or not visible |
| 409 | `CONFLICT` | No | Bad state transition or idempotency conflict |
| 413 | `UPLOAD_TOO_LARGE` | No | Above byte cap |
| 415 | `UNSUPPORTED_MEDIA` | No | Codec/container not allowed |
| 422 | `CHECKSUM_MISMATCH` | No | Declared and actual hash differ |
| 422 | `PROBE_FAILED` | No | `ffprobe` cannot validate |
| 422 | `DURATION_EXCEEDED` | No | Above duration cap |
| 422 | `EDL_INVALID` | No | Invalid ranges/timeline |
| 409 | `EDL_NOT_APPROVED` | No | Render requested before approval |
| 409 | `EDL_CHECKSUM_MISMATCH` | No | Stale EDL supplied |
| 429 | `QUOTA_EXCEEDED` | After quota reset | Upload/job/render quota hit |
| 429 | `RATE_LIMITED` | Yes, after `Retry-After` | Too many requests |
| 500 | `INTERNAL_ERROR` | Yes, if idempotent | Unexpected server failure |
| 503 | `WORKER_UNAVAILABLE` | Yes, later | Queue/worker temporarily unavailable |

### 7.14 Retry policy

- Transient (timeout, worker crash, storage 5xx, queue outage): retry up to **3 attempts** with exponential backoff and jitter: 30 s, 2 min, 10 min.
- Permanent (bad media, checksum, unsupported codec, invalid EDL, quota, authorisation): do not retry; return a stable error.
- Retry must reuse the same source checksum, project and approved EDL.
- Render retries must delete/ignore partial output and record an attempt number.
- A retry must not create a duplicate export, credit charge or audit entry.
- Idempotency records are kept for at least 24 hours; repeat keys return the original response; different bodies with the same key return `409`.
- After 3 failures, the job goes to `failed` and a dead-letter entry is recorded for inspection.

---

## 8. Versioned EDL contract

### 8.1 Example

```json
{
  "schema_version": "1.0",
  "edl_id": "edl_01...",
  "project_id": "prj_01...",
  "version": 3,
  "state": "approved",
  "source": {
    "asset_id": "ast_01...",
    "sha256": "hex...",
    "duration_ms": 42000
  },
  "timeline_duration_ms": 28000,
  "clips": [
    {
      "id": "clip_01",
      "source_in_ms": 2000,
      "source_out_ms": 14000,
      "timeline_in_ms": 0,
      "playback_rate": 1.0,
      "volume": 1.0,
      "transition_in": null,
      "transition_out": {"type": "fade", "duration_ms": 300}
    }
  ],
  "captions": {
    "mode": "burn_in_and_sidecar",
    "language": "en",
    "style": "clean",
    "safe_area": "platform"
  },
  "audio": {
    "loudness_target_lufs": -14,
    "true_peak_db": -1.0,
    "music_asset_id": null,
    "ducking": true,
    "narration": {
      "mode": "none",
      "asset_id": null,
      "voice_id": null,
      "language": "en",
      "gender": null,
      "synthetic": false,
      "consent_record_id": null
    }
  },
  "created_by": "usr_01...",
  "created_at": "2026-12-02T19:00:00Z",
  "approved_by": "usr_01...",
  "approved_at": "2026-12-02T19:02:00Z",
  "checksum": "sha256:..."
}
```

### 8.2 Validation rules

- At least one clip.
- Every `source_in_ms` and `source_out_ms` is within `source.duration_ms`.
- `source_out_ms > source_in_ms`; minimum clip 500 ms.
- `timeline_in_ms` is monotonic and non-overlapping.
- `timeline_duration_ms` equals the sum of clip durations adjusted for transitions.
- Output duration is between **5 and 60 seconds** in Phase 1.
- `source.sha256` matches the immutable asset.
- `playback_rate` is between 0.5 and 2.0.
- Transition durations are non-negative and do not exceed adjacent clips.
- Caption language is in the project's allowed set.
- Narration mode is one of `none`, `seller_upload`, `local_tts` or `captions_only`.
- Seller-uploaded narration references an asset owned by the workspace and a consent/rights record.
- Local TTS narration references a validated `voice_id` for the same language; a missing or unapproved voice blocks render.
- Synthetic narration sets `synthetic: true` and a disclosure flag.
- Narration cues remain within the approved timeline; no cumulative sync drift is allowed.
- The EDL is rejected if the source is missing, deleted or not owned by the workspace.

### 8.3 Immutability and approval

- Draft versions may be edited, but each save creates a new version.
- Approval freezes the version and records `approved_by`, `approved_at` and `checksum`.
- An approved version is never mutated.
- A later edit starts a new draft with `parent_version` pointing at the approved version.
- A render must reference the approved version and checksum.
- The source is never modified.

---

## 9. Captions, voice and audio

### 9.1 Transcript

Output JSON:

```json
{
  "language": "en",
  "model": "faster-whisper",
  "model_version": "pinned",
  "segments": [
    {"start_ms": 0, "end_ms": 2100, "text": "This is the product.", "confidence": 0.94}
  ]
}
```

Also produce SRT and VTT. Timestamps must be monotonic and within the source duration.

### 9.2 Captions per format

- Captions are generated from the approved transcript and re-timed against the approved EDL.
- Burned-in captions are rendered per format, not one universal file.
- Sidecar SRT and VTT are included with every export where entitlement allows.
- Vertical/short-form line length is shorter than landscape.
- Caption safe areas keep text clear of platform UI.
- Machine translation must be labelled and human-reviewable.

### 9.3 Audio

- Preserve original audio as a separate track.
- Optional noise reduction and high-pass filtering.
- Loudness normalisation target: **-14 LUFS integrated**, true peak **-1.0 dBTP** for the initial social/web exports.
- Sample rate 48 kHz, stereo, AAC.
- Music, voice-over and effects are separate tracks in the EDL.
- Duck music under speech.
- Phase 1 uses seller-supplied or generated tone beds; no licensed library.
- A render that clips, drops speech or exceeds the sync tolerance in §9.4.6 is blocked or marked `needs_review`.

### 9.4 Narration and TTS contract

**Status:** contract only. No TTS provider, voice model, voice clone or server narration is active. Provider selection remains open in A-019.

#### 9.4.1 Narration modes

| Mode | Meaning | Phase 1 status |
|---|---|---|
| `seller_upload` | Seller records or uploads narration with a consent/rights declaration | Required fallback; must be supported |
| `local_tts` | Server generates narration from an approved script with a validated local voice | Conditional; enabled only after provider, licence and quality approval |
| `none` | No narration; original audio and/or music only | Supported |
| `captions_only` | No voice; captioned silent or original-audio video | Required fallback |

No mode may be silently substituted for another. The UI and project record must show which mode produced the export.

#### 9.4.2 Natural narration requirements

- Split the script on sentence and clause boundaries, not word by word.
- Normalise punctuation, numbers, prices, product names and acronyms before synthesis.
- Support a pronunciation lexicon for brand and product names.
- Allow speaking-rate adjustment within a validated range, recommended 0.85–1.15×.
- Require human review before calling the result final or “natural”.
- Do not claim human-quality emotion or accent accuracy without a measured sample.

#### 9.4.3 Voice inventory and gender

- Every voice entry carries `voice_id`, language, locale, declared gender presentation, licence, commercial status and a quality sample.
- English must offer at least one validated male and one validated female voice **if the approved provider and licences support both**. This is a target, not a guarantee.
- French follows the same rule only after Tier B testing.
- Hausa, Yoruba and Igbo do not have an approved TTS voice in Phase 1. Do not show a working voice control for them.
- The UI must not infer gender from a name, photo or account. It only displays declared voice metadata.
- If no suitable voice exists, offer `seller_upload`, `captions_only` or `none`.

#### 9.4.4 Multilingual narration

- English is Tier A.
- French is Tier B after measured ASR, translation and TTS review.
- Hausa and Yoruba are Tier C research only; no full narration claim.
- Igbo has no approved ASR or TTS path in Phase 1.
- A translated script is machine-translated content and must be labelled and human-reviewable.
- Each language/voice pair needs its own licence and quality record.

#### 9.4.5 Voice consent and rights

- The seller must confirm they own the script and have the right to use any uploaded voice recording.
- Any identifiable person's voice requires written consent covering advertising use, territory, term and revocation.
- Voice cloning is **not** a Phase 1 feature. It requires separate founder approval, identity verification, a revocation path and legal review.
- No celebrity, public figure or third-party voice may be imitated.
- No customer audio may train a model without explicit consent.
- Synthetic narration must be disclosed in the project record and, where required, in output metadata.
- A voice licence/consent record must be stored with the project; a missing record blocks render.

#### 9.4.6 Audio quality checks

| Check | Target |
|---|---|
| Loudness | -14 LUFS integrated for social/web exports, subject to platform review |
| True peak | -1.0 dBTP or lower |
| Clipping | None |
| Sample rate | 48 kHz |
| Channels | Stereo output; mono source is accepted and duplicated |
| Voice/music balance | Music ducks under speech; voice remains intelligible |
| Voice-over sync | Start and end within ±150 ms of the approved EDL cue; no cumulative drift |
| Dropouts | No unintended silence or truncation |
| Speech rate | Within the validated range; no unnatural pauses |
| Intelligibility | Human spot-check on the approved fixture |

If a check fails, block the render or mark it `needs_review`; never publish it silently.

#### 9.4.7 Failure and fallback

1. If local TTS is unavailable, retry within the job policy.
2. If it still fails, offer seller-recorded or seller-uploaded narration.
3. If that is unavailable, offer captions-only or no-narration export.
4. Never insert a placeholder synthetic voice or a different-language voice without approval.
5. Record the fallback in the render manifest and disclose that the export has no generated narration.

#### 9.4.8 Narration API shape

The provider remains open, but the contract requires:

```json
POST /v1/projects/{project_id}/narration
{
  "mode": "local_tts",
  "script": "Approved commercial script.",
  "language": "en",
  "voice_id": "validated-en-female-01",
  "gender_preference": "female",
  "speed": 0.95,
  "consent_record_id": null
}
```

Response: `202` with `narration_id` and state `queued|generating|ready|needs_review|failed|unavailable`.

---

## 10. Export formats

| ID | Use | Resolution | Aspect | FPS | Video | Audio | Loudness |
|---|---|---|---:|---:|---|---|---|
| `vertical_9x16` | TikTok, Reels, Shorts, Stories | 1080×1920 | 9:16 | 30 | H.264 High, yuv420p, CRF ~21, faststart | AAC-LC 192 kbps, 48 kHz stereo | -14 LUFS, -1 dBTP |
| `square_1x1` | Feed, carousel, marketplace | 1080×1080 | 1:1 | 30 | H.264 High, yuv420p, CRF ~21, faststart | AAC-LC 192 kbps, 48 kHz stereo | -14 LUFS, -1 dBTP |
| `landscape_16x9` | YouTube, website, presentations | 1920×1080 | 16:9 | 30 | H.264 High, yuv420p, CRF ~21, faststart | AAC-LC 192 kbps, 48 kHz stereo | -14 LUFS, -1 dBTP |

### 10.1 Why these three

- They cover the three most common paid/organic placements without multiplying render cost.
- 9:16 is the short-form default.
- 1:1 is broadly accepted in feed and marketplace surfaces.
- 16:9 is the safest web/YouTube master.
- The existing browser studio also offers other poster formats; those remain unchanged and are not replaced by these server exports.

### 10.2 How the outputs differ

All three share the approved timeline, source audio and captions. They differ in:

- frame size and aspect ratio;
- crop/contain decision and safe area;
- caption line length and position;
- platform-specific title/CTA placement;
- output hash and file name.

Default reframing is centre `cover`. A `contain` mode with a brand background is allowed when cropping would hide the product. The seller must review the result.

### 10.3 Compatibility

- MP4 container.
- H.264 High profile, level 4.1 or lower.
- `yuv420p` pixel format.
- AAC-LC audio.
- `-movflags +faststart`.
- No unusual data streams.
- Target playback: current Chrome, Safari, Android and iOS.

### 10.4 Codec flexibility and patent posture

H.264/AAC MP4 remains the required Phase 1 export. The export architecture must keep codec and container profiles separable from the timeline, EDL, render job and delivery layer so codecs can be changed or added without rebuilding the platform.

Commercial codec patent clearance is deferred to a qualified pre-launch legal review in the intended markets and for the actual platform business model (A-042). No codec patent licence is purchased now, no paid commitment is authorized and commercial H.264/AAC distribution must not be described as legally cleared before that review.

---

## 11. Initial language support

Language support is evaluated **per component**. A language is not “supported” because a model lists it.

| Language | ASR | TTS | Translation | Phase 1 status |
|---|---|---|---|---|
| **English** | Whisper/faster-whisper **confirmed** | Kokoro **confirmed** English; Piper English | Not required | **Tier A — validate first** |
| **French** | Whisper **confirmed** (`fr`) | Official Piper French voices **confirmed** | OPUS-MT `en-fr` exists | **Tier B — beta after tests** |
| **Hausa** | Whisper **confirmed** (`ha`) | No official Piper voice in the official catalogue | OPUS-MT `en-ha` exists | **Tier C — research; no full claim** |
| **Yoruba** | Whisper **confirmed** (`yo`) | No official Piper voice in the official catalogue | Dedicated `en-yo` not verified; multilingual OPUS-MT may cover it | **Tier C — research; no full claim** |
| **Igbo** | Igbo is **not** in Whisper's language list | No official Piper voice in the official catalogue | OPUS-MT `en-ig` exists | **Not supported for ASR/TTS; research only** |

**Confirmed sources:** Whisper language list: <https://github.com/openai/whisper/blob/main/whisper/tokenizer.py>; official Piper voices catalogue: <https://github.com/rhasspy/piper/blob/master/VOICES.md> and <https://huggingface.co/rhasspy/piper-voices>; OPUS-MT: <https://github.com/Helsinki-NLP/Opus-MT>.

**Recommendation:** launch English first. Add French only after a measured quality pass on consented fixtures. Treat Hausa and Yoruba as research pilots with visible machine-translation/voice warnings. Do not advertise Igbo TTS or ASR until a supported model is found and tested.

**Assumption:** Whisper language coverage does not guarantee acceptable accuracy for Nigerian accents or noisy phone audio. Measure word error rate and human review before any claim.

---

## 12. Limits, quotas and spending controls

### 12.1 Phase 1 hard limits

| Limit | Value | Reason |
|---|---:|---|
| Max product photograph size | **20 MB per file** | Approved image upload limit |
| Max short demonstration video size | **500 MB per file** | Approved video upload limit |
| Max source duration | **10 minutes** | Approved original demonstration-video limit |
| Max output duration | **60 seconds** | Approved generated advertisement limit |
| Max source resolution | **4K** | Accepted source uploads only; not a processing/export requirement |
| Max source frame rate | **60 fps** | Avoid slow-motion edge cases |
| Min source duration | **2 seconds** | Avoid meaningless jobs |
| Max simultaneous upload sessions per user | **2** | Bounds concurrent staging and abuse |
| Max EDL clips | **20** | Bounds render complexity |
| Max EDL versions per project | **50** | Bounds audit/storage |
| Per-account logical storage | **10 GB (A-031)** | Covers all stored account files; not a physical-storage guarantee; accounting must not double-count |
| Temporary/incomplete upload quota accounting | **Approved (A-032)** | Counts toward quota; reserve, convert on success, release on cancel/expiry; no double-count; show usage |
| Concurrent reservation safety | **Required (A-032)** | Atomic reservations must not allow the account to exceed 10 GB |
| Abandoned incomplete-upload expiry | **7 days / 168 hours (A-033)** | Timer starts from last successful upload activity; cleanup removes data and releases reservation idempotently |
| Completed-asset retention | **A-034 table** | 90/7/30-day periods by asset category; timer from last qualifying project activity |
| Account deletion grace | **30 days (A-034)** | `active → pending_deletion → deleting → deleted`; cancel/recover during grace |
| Backup storage | **Local, self-hosted, separate from primary data (A-035)** | No paid cloud storage initially |
| Backup frequency | **Daily; extra before major migrations/risky changes (A-036)** | Integrity verification after creation |
| Backup encryption | **Encrypted before storage; keys separate (A-037)** | Keys restricted to authorized administrators |
| RPO target | **24 hours, not verified (A-038)** | Must be validated by recovery testing |
| RTO target | **12 hours; 4 hours future, not verified (A-039)** | Must be validated by recovery testing |
| Restore testing | **Monthly; after major changes (A-040)** | Verify databases and files; reapply deletions |
| Backup failure alerts | **Immediate administrator alerts (A-041)** | Failure, integrity failure and low capacity |
| Backup retention | **30 days (A-034)** | Secure backups; restore must reapply deletions |
| Deletion receipts and audit logs | **2 years (A-034)** | Request date, categories, status, completion date; restricted access |
| Concurrent jobs per workspace | **2** | Prevent queue starvation |
| Global worker concurrency | **2** | Match 4 vCPU pilot |
| Renders per day per workspace | **10** | Bound CPU and storage |
| Upload URLs per hour | **10** | Abuse control |
| Job retries | **3** | Bounded failure recovery |
| Render wall-clock timeout | **30 minutes** | Fail fast, free worker |
| Probe timeout | **30 seconds** | Malicious/corrupt files |
| Worker idle policy | Stop after **5 minutes** idle in scheduled deployments | Avoid idle cost |
| GPU | **Disabled** | Phase 1 is CPU-only |
| Paid AI APIs | **Disabled** | No founder approval |

**Capacity interpretation:** the **10 GB per-account logical quota is approved by A-031**. The 160 GB figure is the total future pilot disk, of which about 100–120 GB is usable media after overhead. The 100–500 GB figure is a later shared tier, not Phase 1 capacity. The 4K limit is an acceptance limit only; processing and export may use lower resolutions. See §4.7.

### 12.2 Budget policy — founder-approved zero budget (A-026)

**Founder decision:** the available service budget is **$0**. Prefer free and open-source technologies. No paid hosting, paid APIs, paid GPU services, subscriptions, paid email services, payment integrations or payment-service activation. Do not borrow or spend money to continue development. The proposed **$50/month cap is NOT approved**. No real customer data during development.

- No auto-scaling and no GPU.
- No paid API or cloud AI service.
- No paid hosting, domain, email or subscription.
- No payment or checkout activation.
- Estimates in planning documents are not spending authorization.
- Developer hardware, electricity and time are not covered by the service budget.

**Planning note:** the T1 table in [`INFRASTRUCTURE_AND_COST.md`](INFRASTRUCTURE_AND_COST.md) is an unconstrained estimate for future planning. It is not approved and cannot be used to authorize a VPS or any other paid service.

### 12.3 Queue controls

- Reject new jobs with `429 QUOTA_EXCEEDED` when the workspace or global queue is over limit.
- Fair-share scheduling: no workspace may occupy both workers indefinitely.
- Low-priority re-renders go behind first-time jobs.
- Dead-letter queue alerts on any permanent failure spike.
- Cancel queued jobs immediately; cancel running jobs with a cooperative stop and cleanup.

### 12.4 Prevention of unexpected cloud bills

No paid service or cloud provider is active under the zero-budget policy.

1. No payment method attached to a paid AI provider.
2. No GPU autoscaling.
3. No public bucket or egress-heavy CDN in Phase 1.
4. If a paid service is separately approved later, require provider budget alerts and a prepaid/credit limit where available.
5. Storage and render quotas enforced server-side.
6. Upload and duration caps before decode.
7. Delete staging and failed renders.
8. Report local resource use to the founder during the pilot.
9. Stop accepting jobs if a future approved paid ceiling is reached.

---

## 13. Security controls

| Area | Required control |
|---|---|
| Auth | Secure HttpOnly cookies; rotating refresh tokens; email verification; CSRF; rate limits; no tokens in `localStorage` |
| Ownership | Every query/object key scoped to `workspace_id`; authorisation on every request |
| Upload | Presigned/resumable URL scoped to one staging key; 20 MB photo / 500 MB video caps; 2 sessions per user; checksum; magic-byte/ffprobe validation; visible progress; no shell interpolation |
| Storage | Private buckets; no listing; short-lived signed GET; encryption at rest/transit; source read-only after ingest |
| Processing | Worker in a container; non-root; no DB superuser; no payment keys; restricted egress; FFmpeg argument arrays and timeouts |
| Secrets | Server-side secret manager or `0600` environment file; never in `site/`; never logged |
| Media abuse | Approved file limits; automatic type/size validation; malware and file-integrity checks; malformed-file rejection; no arbitrary URL ingestion |
| Consent | Face/voice/testimonial consent before upload; revocation; disclosure |
| Logging | Request IDs; no signed URLs, tokens, secrets or full personal data in logs |
| Retention | A-034 periods by asset category; old signed URLs expire; 30-day backups; 2-year deletion records |
| Cost | Per-job and monthly caps; queue limits; no GPU/paid API |

Existing controls in [`SECURITY.md`](SECURITY.md) still apply.

---

## 14. Acceptance criteria

The Phase 1 workflow is accepted only when all 13 checks pass on a declared test environment.

| ID | Criterion | Measurable evidence |
|---|---|---|
| AC-01 | Seller uploads a valid video | Presigned PUT succeeds; asset reaches `ready`; original size matches |
| AC-02 | Original is preserved | SHA-256 before upload equals stored source hash; source key is unchanged after all renders |
| AC-03 | `ffprobe` validates the file | Technical JSON contains codec, duration, dimensions; corrupt file returns `PROBE_FAILED`/`UNSUPPORTED_MEDIA` |
| AC-04 | Proxy is generated | 720p proxy exists; duration within one frame; browser plays it |
| AC-05 | Transcript is produced | Transcript JSON has monotonic segments; SRT and VTT parse |
| AC-06 | AI/rule engine proposes cuts | At least one suggestion; every range is within source duration; proposal is labelled rule-based |
| AC-07 | Seller approves cuts | Approval returns a frozen version with approver and checksum; unauthorised approval is blocked |
| AC-08 | Versioned EDL is saved | Version increments; approved version is immutable; stale checksum is rejected |
| AC-09 | Captions are generated | Per-format SRT/VTT and burned-in captions exist; no overflow at 320–1080 px preview widths |
| AC-10 | Three MP4s are produced | Exact 1080×1920, 1080×1080, 1920×1080; 30 fps; H.264/AAC; duration within one frame; `ffprobe` passes |
| AC-11 | Secure download links work | Authenticated request returns a short-lived URL; unauthorised/expired URL fails; audit event recorded |
| AC-12 | Errors retry safely | Transient failure retries per policy; permanent failure does not; same idempotency key produces no duplicate export |
| AC-13 | Existing studio remains intact | All **110** current non-browser checks pass; the optional 62 real-browser checks (29 single-clip + 33 multi-clip) also pass; no `site/` regression |

**Test environment assumption:** local Docker Compose with synthetic or founder-owned footage; the 4 vCPU / 8 GB VPS figure is a future planning reference only and is not approved. Timing targets are measurements, not release claims.

**Conditional voice/audio gate:** if narration is enabled, the checks in §9.4.6 must pass before AC-10 is accepted. This is conditional until a TTS provider and voice inventory are approved.

**Not executed:** these criteria are a contract for future implementation. No Phase 1 acceptance run has been performed.

---

## 15. Unresolved decisions

- Production hosting provider and region are deferred by A-024; Oracle staging evaluation is deferred and not approved by A-025.
- Supabase Auth is approved by A-028. A hosted Supabase Free project is not activated; any paid upgrade or migration remains a separate decision.
- Hosted email delivery is deferred by A-043; Mailpit is local-only, no hosted provider is selected or activated, and hosted selection requires separate founder approval.
- The backend repository exact name, owner, access rules and secret-management configuration are open as **O-029**; A-027 approves separation only and no backend repository exists.
- SeaweedFS is approved for local/self-hosted development by A-029; R2 is a future managed option requiring separate authorisation. Backup storage, frequency, encryption, RPO, RTO, restore testing and failure alerts are approved by A-035 through A-041; key rotation and recovery tooling remain open.
- 10 GB per-account logical storage quota is approved by **A-031**.
- Temporary/incomplete-upload quota accounting is approved by **A-032**.
- Abandoned incomplete uploads expire after **7 days (168 hours)** from the last successful upload activity (A-033).
- Completed-asset retention and deletion are approved by **A-034**; the policy is not implemented.
- Backup and disaster recovery are approved by **A-035 through A-041**; no backup, encryption, monitoring or restore system is implemented.
- A pre-deletion warning schedule and notification channel are not specified by A-034.
- Codec patent clearance is a pre-launch legal gate under A-042, not an open architecture decision; no licence has been purchased and no legal clearance is claimed.
- French beta quality threshold and reviewer.
- Hausa/Yoruba research budget and data-consent process.
- Domain, CDN and public-launch approval.
- Whether a watermark is required on the free/pilot tier.
- Phase 1 storage sizing: the 10 GB per-account logical quota is approved (A-031); the 160 GB pilot disk and later 100–500 GB tier remain planning references.
- TTS provider, voice inventory, male/female coverage by language, consent evidence and narration quality threshold.
- The exact duration of a legal hold is governed by the hold; no fixed duration is approved. The pre-deletion warning schedule and notification channel are not specified by A-034.
- Payment, credits and pricing remain entirely undecided.

No agent may invent these decisions. See [`DECISIONS.md`](DECISIONS.md).

---

## 16. Evidence and sources

| Claim | Source |
|---|---|
| Oracle Always Free includes 1,500 OCPU-hours and 9,000 GB-hours/month, equivalent to 2 OCPU/12 GB, plus 200 GB block storage | <https://docs.oracle.com/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm> |
| Cloudflare R2 includes 10 GB-month free, charges $0.015/GB-month standard storage, and does not charge egress | <https://developers.cloudflare.com/r2/pricing/> |
| Supabase Auth uses JWTs and supports password, magic link, OTP, social sign-in and SSO | <https://supabase.com/docs/guides/auth> |
| Supabase self-hosting recommends Docker and makes the operator responsible for hardening, backups, monitoring and uptime | <https://supabase.com/docs/guides/self-hosting> |
| Supabase Auth is MIT licensed | <https://github.com/supabase/auth> |
| FastAPI-Users is MIT licensed | <https://github.com/fastapi-users/fastapi-users> |
| Keycloak is Apache-2.0 | <https://github.com/keycloak/keycloak> |
| Ory Kratos is Apache-2.0 | <https://github.com/ory/kratos> |
| SeaweedFS is Apache-2.0 and provides an S3-compatible gateway with presigned URL support | <https://github.com/seaweedfs/seaweedfs> and <https://github.com/seaweedfs/seaweedfs/wiki/S3-Nginx-Proxy> |
| Whisper's language list includes English, French, Hausa and Yoruba, but not Igbo | <https://github.com/openai/whisper/blob/main/whisper/tokenizer.py> |
| The official Piper voice catalogue includes French, but does not list Hausa, Yoruba or Igbo | <https://github.com/rhasspy/piper/blob/master/VOICES.md> and <https://huggingface.co/rhasspy/piper-voices> |
| OPUS-MT provides en-ha, en-ig and en-fr models; the repository describes models as CC-BY 4.0 | <https://github.com/Helsinki-NLP/Opus-MT> |
| Kokoro's model card is English | <https://huggingface.co/hexgrad/Kokoro-82M> |
| FFmpeg licensing depends on build configuration; LGPL build preferred, GPL build triggers obligations | <https://ffmpeg.org/legal.html> |

**Assumptions not confirmed by an official source:** VPS monthly price, exact CPU throughput, storage growth per project, ASR accuracy, French quality, render duration and the cost of future GPU work. These must be measured.
