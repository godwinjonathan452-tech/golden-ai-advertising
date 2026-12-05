# Security and privacy posture

## 1. Current posture

| Area | State |
|---|---|
| Server | None in this repository |
| Database | None |
| Accounts | None |
| Payments | None |
| Paid AI keys | None |
| Product images and videos | Processed in the browser; not uploaded |
| Local real-footage render | Browser `MediaRecorder`; source and output stay on the device; no server render |
| Campaign records | `localStorage` on the user's device |
| Public deployment | Not performed |
| Repository visibility | Public — founder decision pending |

## 2. Upload controls

The studio accepts image files up to 12 MB and local product videos up to 500 MB, 10 minutes and 4K. Images are decoded locally; videos are previewed locally and a separate edit plan is stored or downloaded. Neither is sent to a server. The editor never overwrites the selected source file.

The local renderer has stricter, separate limits: 100 MB per clip, 60 seconds per clip, at most 6 clips, 180 seconds total selected duration, 300 MB aggregate source, 1280 px longest edge and 30 fps. It reads the selected clips through the browser, writes one WebM blob in memory and offers a download. It does not upload the sources or output. A clip larger than the render limit remains editable through the trim plan, but the render control is disabled with an explanation.

The browser is not a trusted security boundary. A future server must repeat every validation: file type, decoded dimensions, byte size, content policy and malware handling.

## 3. Browser storage

The application stores:

- `goldenAdvertisingDraftV1`
- `goldenAdvertisingBrandV1`
- `goldenAdvertisingLearningV1`
- `goldenAdvertisingLowDataV1`

These values are not encrypted. Anyone with access to the browser profile can read them. The dashboard states that records are local and can be deleted. Clearing browser data removes them.

Do not store passwords, payment data, identity documents or confidential client material in these fields.

## 4. Content Security Policy

Every page sets:

- `default-src 'self'`
- `script-src 'self'`
- `connect-src 'self'`
- `object-src 'none'`
- `base-uri 'self'`
- `form-action 'self'`
- images and media from `self`, `data:` and `blob:`
- Google Fonts styles and font files only

No inline script is used. The application makes no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` or `sendBeacon` call.

The local renderer uses `MediaRecorder`, canvas capture and blob URLs. It does not require `wasm-unsafe-eval`, a worker from a blob, `SharedArrayBuffer` or a relaxed `connect-src`. FFmpeg.wasm is **not loaded**; adding it would require a CSP review because the core needs WebAssembly execution and, for the multithread build, cross-origin isolation. See `docs/FFMPEG_WASM_EVALUATION.md`.

## 5. Secrets

- No service-role key, paid AI key, private key, password or personal data is committed.
- The browser never receives a paid provider key.
- A future provider integration must use a server-side proxy with a cost cap and audit log.
- `tests/check_app.py` scans public files for common key patterns.

## 6. Claims and advertising safety

The rule-based claim scanner flags absolute language such as “guaranteed”, “100%”, “risk-free”, “cure” and “best”. It is a writing aid, not legal advice.

- Healthcare copy receives additional caution.
- Generated copy must not invent certifications, awards, medical outcomes or customer numbers.
- Every advertisement requires human review before publication.
- The Quality Gate score is a heuristic, not a guarantee of compliance or performance.

## 7. Commercial controls

- No checkout, subscription or credit balance is active.
- Plan cards are display-only.
- No price is invented.
- A future payment integration must be server-side, auditable and approved in writing.
- The five-free-use offer is not active and has no eligibility or abuse controls yet.

## 8. Repository visibility

The frontend repository’s public/private visibility is **not decided**. **O-001 remains open.** A-027 approves repository separation only: the frontend remains in this repository, while the backend API, workers, migrations, backend tests and deployment configuration will live in a separate private service repository. A-027 does **not** approve public repository visibility. No backend repository has been created; its exact name, owner, access rules and secret-management configuration are tracked as **O-029**. A private repository is not a security guarantee: access control, two-factor authentication, secret management and server-side authorization remain mandatory.

## 9. Known risks

| Risk | Mitigation |
|---|---|
| Local storage is readable by anyone with the browser profile | Do not store sensitive data; provide a clear delete action |
| Public repository exposes commercial source | A-027 keeps server code in a separate private repository; frontend repository visibility remains open as **O-001** |
| Background removal is a heuristic | Label it; allow manual replacement |
| Generated claims may be misleading | Claim scanner, quality gate and human review |
| Video export depends on `MediaRecorder` | Desktop-first label and capability check |
| Local render can consume CPU and memory on a large source | Hard 100 MB per-clip / 60-second per-clip / 6-clip / 180-second / 300 MB aggregate / 1280 px limits; sources are never uploaded; cancel stops the recorder and clears the partial result; only one clip is decoded at a time during sequence render |
| A long multi-clip sequence can exhaust a phone browser | The render control is disabled above the limits; only one clip is decoded at a time; the UI labels the sequence as desktop-first; cancel stops the recorder and clears the partial result |
| Sequence audio capture may fail in a browser | The renderer reports the unsupported/blocked state and offers a muted path; it never claims audio was included when it was not |
| Local output is not server-validated or malware-scanned | The user downloads their own browser-generated file; no output is uploaded or shared; the interface does not claim server quality control |
| FFmpeg.wasm would add GPL and CSP obligations | Not bundled; O-030 and a CSP/security review are required before any FFmpeg.wasm integration |
| Device voices vary by browser and operating system | Label browser speech, not neural voice |
| No authentication means no user isolation | Do not add multi-user features until auth exists |
| No server means no abuse controls for a future free tier | Server-side eligibility and rate limits required |

## 10. Reporting

Report a security concern to the founder. Do not open a public issue containing personal data, credentials or an exploitable detail.

The proposed support, complaint, outage, backup, deletion and security-incident procedures are in [`CUSTOMER_SUPPORT_AND_INCIDENT_RESPONSE.md`](CUSTOMER_SUPPORT_AND_INCIDENT_RESPONSE.md). They must be approved and staffed before public launch; no support desk or incident system exists today.

---

## 11. Future platform data classes

The expansion introduces data that the current browser-only app does not hold.

| Class | Examples | Required handling |
|---|---|---|
| Account data | Name, email, workspace, role | Encrypted at rest; access-controlled; deletion path |
| Product evidence | Photos, videos, descriptions, price, claims | Private object storage; seller consent; retention rule |
| Personal media | Face, voice, testimonial, location | Explicit consent; strict access; deletion and revocation |
| Derived media | Proxy, transcript, thumbnail, EDL, render | Same tenant boundary as the source |
| Generated media | AI scenes, synthetic voice, presenter output | Provenance label; disclosure; provider record |
| Commercial records | Credits, payments, invoices | Server-side ledger; audit; PCI scope review |
| Model/provider records | Version, licence, prompt, cost | Audit log; no secret in the record |

Do not place large media blobs in PostgreSQL. Use private object storage and store only metadata. A-029 approves SeaweedFS for initial local/self-hosted development and R2 only as a future option; both remain behind an S3-compatible adapter, with no public buckets and no activation yet.

---

## 12. Consent and personal media

Before accepting a face, voice or testimonial:

1. Explain what will be recorded, why, where it will be processed and how long it will be kept.
2. Capture an affirmative consent record with timestamp, version and scope.
3. Verify that the person is entitled to consent for themselves, or has authority for a minor.
4. Provide a revocation path.
5. Do not use the media for a different purpose without new consent.
6. Do not create a synthetic presenter or voice clone without a separate, specific consent.
7. Do not use a customer testimonial as if it were a paid actor or a scripted claim.

Synthetic media must be disclosed. A synthetic presenter must not imply that a real customer or expert said something they did not say.

---

## 13. Upload and media validation

The server repeats every validation; browser checks are not trusted.

- Check magic bytes, container, codec, duration, dimensions and frame count.
- Enforce file-size and duration limits before decoding.
- Run `ffprobe` with a timeout and resource limits.
- Reject malformed, encrypted or unsupported files.
- Use a malware scanner for uploaded files where the deployment permits it.
- Normalise to a controlled proxy; do not process the raw upload in a privileged context.
- Store the original with a SHA-256 checksum.
- Never pass a user-controlled filename or metadata directly into a shell command.

FFmpeg must be invoked with an argument array, not a concatenated shell string. Disable unnecessary protocols and external resource loading. Run each job in a constrained worker/container.

---

## 14. Storage and tenant isolation

- Private buckets only; no public object listing.
- Short-lived signed URLs for upload and download.
- Every object key includes a tenant/workspace boundary.
- Authorisation is checked on every request, not only in the UI.
- Separate development, test and production buckets.
- Encryption in transit and at rest.
- Versioning or immutable retention for originals.
- Deletion removes the object, derived assets and search/index entries within a stated window.
- Backups are encrypted and access-controlled under A-035 through A-041; encryption keys are stored separately from backup files.

A signed URL is a bearer capability. Do not log it, put it in analytics or share it across users.

---

## 15. Processing isolation

- CPU and GPU workers run in separate containers or sandboxes.
- The worker has no database superuser credential and no payment credential.
- The worker can read only the job's asset prefix.
- Network egress is restricted where possible.
- Model weights are mounted read-only.
- The queue message contains IDs, not secrets or signed URLs.
- A worker crash is contained; the original and approved EDL survive.

---

## 16. Provider and key management

- Provider keys live in a server-side secret manager, never in `site/`.
- The browser receives job IDs and signed asset URLs, not keys.
- Each provider call has a per-job and monthly cap.
- Provider requests carry only the minimum data needed.
- Provider retention and training-use terms must be reviewed before sending customer media.
- A provider adapter records model, version, cost and output provenance.
- A failed provider does not silently fall back to a more expensive one.

---

## 17. Truthfulness and synthetic-media controls

- Maintain a claims register and evidence links for product facts.
- Block absolute claims without evidence; keep the existing claim scanner.
- Do not generate a product demonstration, testimonial, result or certification that did not occur.
- Label generated scenes in the project record.
- Add visible disclosure for a synthetic presenter or synthetic voice where required.
- Preserve the original footage and the approved EDL.
- A human must approve the final export before publication.
- Keep an audit trail of who approved what and when.

---

## 18. Retention and deletion

The approved retention and deletion policy is **A-034**. Retention periods begin after the last qualifying project activity.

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

Eligible assets are automatically deleted after their retention periods. Abandoned incomplete uploads remain governed separately by A-033: 7 days / 168 hours from the last successful upload activity.

The following actions reset the applicable project's countdown: uploading or replacing content; editing or modifying an advertisement; generating a new advertisement; updating captions, voiceovers or subtitles; saving project changes. Logging into an account does not reset it.

Archiving does not extend retention. Archived files retain their expiry deadlines; users may restore an archived project while its required files remain within their retention periods. No unlimited retention is created by archiving.

Phase 1 deletion requirements:

- A user can request early deletion before normal expiry. It includes original files, derived copies, preview files, thumbnails and temporary copies, subject to valid legal holds.
- A user can request account deletion with re-authentication and typed confirmation. The approved grace period is 30 days; the user can cancel and recover during it. After 30 days, permanent deletion begins and includes associated projects, original media and derived assets, subject to applicable legal requirements.
- A workspace owner can request workspace deletion; the request stops new uploads, renders and jobs.
- Account/workspace deletion removes projects, source media, optimized copies, previews, proxies, transcripts, captions, thumbnails, renders, exports and job metadata.
- Source and render deletion removes all derived objects, purges caches and stops issuing download URLs.
- Existing signed URLs must fail at expiry and are revoked where the storage backend supports it.
- Backups are retained for the approved **30 days**. Deleted data may remain in existing backups until they expire. A restore must re-apply the recorded deletion before serving traffic.
- Confirmation must include a deletion ID, request date, affected data categories, deletion status, completion date, scope, `completed_at`, `backup_until` and any legal-hold reason.
- Deletion receipts and deletion/legal-hold audit logs are retained for **2 years**; access is restricted. Deleted media is never retained merely as proof of deletion.
- The UI and support material must not claim immediate erasure from backups.
- Object Lock/versioning must have a documented deletion procedure and must not silently block erasure.
- A valid legal hold temporarily pauses deletion. Only data covered by the hold is preserved; access remains restricted; deletion resumes after formal release; every hold and release is audit-logged.
- Consent withdrawal stops affected processing, deletes data without a valid reason to retain, preserves only legally required data and records the withdrawal and actions.
- Free and premium accounts receive identical retention and deletion protections. There are no plan-based retention differences, no reduced deletion rights for free users and no weaker privacy protections for free users.

Users must receive understandable warnings before permanent deletion. A-034 does not specify a warning schedule or notification channel.

Deletion receipt and backup-window disclosure are release-gate requirements, not optional UI copy. No deletion or automatic-retention workflow is implemented.

### 18.1 Backup and disaster recovery (A-035 through A-041)

- **Storage (A-035):** local, self-hosted backups during development, stored separately from primary application data. No paid cloud storage initially. Secure off-site backups may be considered later; any paid service requires separate founder authorization.
- **Frequency and verification (A-036):** automated backups daily; additional backups before major database migrations and risky system changes; integrity verified after creation; failed verification reported; no unsuccessful backup may be silently classified as successful.
- **Encryption and keys (A-037):** encrypt backups before storage with strong modern encryption; store keys separately from backup files; restrict key access to authorized administrators; never expose keys in frontend code.
- **RPO (A-038):** target data loss no greater than **24 hours**. This is a target, not a verified achievement.
- **RTO (A-039):** aim to restore operational service within **12 hours**; **4 hours** is a future improvement target, not a current guarantee. Both require recovery testing.
- **Restoration testing (A-040):** monthly tests; repeat after major backup-system changes; verify databases and files; reapply recorded deletion requests before serving users; record every test, failure and corrective action.
- **Alerts (A-041):** immediately alert authorized administrators on backup failure, integrity failure or insufficient storage; record failures and recovery actions; never silently classify a failed backup as successful.
- **Retention (A-034):** backup retention remains **30 days**. Deleted data may remain in existing backups until expiry, and restores must reapply recorded deletions before serving users.

No backup system, scheduler, encryption job, key manager, monitoring service, restore environment or test record exists. The key-rotation schedule is not specified by A-037.

---

## 19. Expanded threat table

| Threat | Impact | Control |
|---|---|---|
| Unauthorised access to another seller's footage | Severe privacy breach | Tenant isolation, per-request authorization, private buckets |
| Malicious upload / decoder exploit | Worker compromise | Size limits, ffprobe sandbox, patched FFmpeg, no shell interpolation |
| FFmpeg filter injection | Arbitrary file/network access | Argument arrays, allow-listed filters, disabled protocols |
| Voice/face impersonation | Fraud, reputational harm | Consent, identity verification, disclosure, revocation |
| Synthetic testimonial | Consumer deception | Prohibit synthetic testimonials; human review |
| Prompt injection in a product description | Policy bypass | Treat product text as data, not instructions; schema validation |
| Provider key leak | Financial loss | Server-side secret manager; never send to browser |
| Cost runaway | Financial loss | Per-job and monthly caps; queue stop; alerts |
| Music/footage rights dispute | Takedown/liability | Per-asset licence record; user confirmation; review |
| Training-data/likeness claim | Legal risk | Licence register; legal review; provenance |
| Old signed URL after deletion | Data retention breach | Short expiry; revocation; object deletion |

---

## 20. Security release gate

No backend, upload, voice, presenter or payment feature is public until:

1. Tenant isolation and authorisation tests pass.
2. Upload validation and FFmpeg sandbox tests pass.
3. Secret scanning and dependency scanning pass.
4. Consent and deletion flows are tested.
5. Provider keys are server-side only.
6. Cost caps are enforced and tested.
7. The retention policy is approved by A-034; the privacy notice must be approved before real customer data.
8. A human truthfulness review is complete.
9. The founder approves the release.

---

## 21. Phase 1 account and session controls

Recommended implementation controls from [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md):

- Use Supabase Auth (approved by A-028); local development uses self-hosted GoTrue. Do not use the Supabase CLI local stack as production. The hosted Supabase Free plan is not activated and is not a production SLA: it has no automatic backups/PITR, is paused after inactivity and must not hold large video media.
- Require email verification before upload. Local development captures verification/reset messages in Mailpit under A-043; no real email is sent and hosted email remains disabled and unconfigured.
- Use short-lived access tokens and rotating refresh tokens.
- Deliver sessions in secure `HttpOnly`, `SameSite=Lax` cookies; never store tokens in `localStorage`.
- Require CSRF protection for state-changing requests.
- Rate-limit login, password reset, verification and upload URL creation.
- Scope every query and object key to `workspace_id`.
- Check authorisation on every request, not only in the UI.
- Keep database and storage roles least-privilege.
- Never expose the service-role key or auth admin secret to the browser.

A single personal workspace is sufficient for Phase 1, but the schema must support future members and roles.

## 22. Phase 1 upload and download controls

- Presigned, resumable upload session scoped to one staging key, 15-minute URL expiry; show visible progress and allow interrupted mobile uploads to continue.
- Enforce 20 MB per product photograph, 500 MB per short demonstration video, 10 minutes of source duration, 4K maximum accepted source resolution and 2 simultaneous upload sessions per user before and after upload.
- Treat 4K as an acceptance limit only; do not require processing or export at 4K.
- Automatically validate file type and file size; compute SHA-256 server-side and reject a mismatch.
- Run malware and file-integrity checks; run `ffprobe` with a timeout and resource limits.
- Validate magic bytes/container/codec, not only the filename or declared MIME type.
- Promote to an immutable content-addressed source with create-only semantics; create separate optimized copies for editing and preview.
- Never pass a user filename or metadata into a shell string.
- Keep staging private and delete it after ingest. Abandoned incomplete uploads expire after **7 days (168 hours)** from the last successful upload activity (A-033); the earlier 24-hour figure is superseded.
- Issue download URLs only to an authenticated owner/editor; expire in 10 minutes.
- Do not log signed URLs; log request ID, user/workspace, export ID and outcome.
- Reject downloads for deleted/expired exports.
- Rate-limit downloads and uploads per workspace.

## 23. Phase 1 retention and quota controls

Approved by A-034: original photographs 90 days, original videos 90 days, optimized editing copies 7 days, preview files 7 days, proxies 7 days, generated advertisements 30 days, exported videos 30 days, thumbnails 30 days, transcripts 90 days, captions/subtitles 90 days, EDL versions 90 days and job metadata 90 days. Account deletion has a 30-day grace period; backups are retained 30 days; deletion receipts and audit logs are retained 2 years. Abandoned incomplete uploads remain 7 days under A-033. The failed/temporary 24-hour figure remains an unapproved operational recommendation.

Enforce server-side:

- **10 GB per-account logical storage quota** approved by A-031; configurable; covers all stored account files and must not double-count the same object. Temporary/incomplete data counts and uses atomic reservations under A-032: reserve during upload, convert to permanent usage on success, release on cancellation/expiry, and show usage/remaining quota.
- 2 concurrent jobs per workspace.
- 2 global worker slots.
- 10 renders/day.
- 3 retries.
- 30-minute render timeout.

At 80% of the approved storage quota, warn. At 100%, reject new work with `429 QUOTA_EXCEEDED`. Active work finishes; no new job starts. Deletion must remove derived assets and expire old download URLs. Cleanup must remove abandoned incomplete uploads after 7 days (168 hours) without successful upload activity and release the reservation idempotently (A-033).

The **10 GB per-account logical quota is approved by A-031**; it is not a physical-storage guarantee. Temporary/incomplete-upload accounting is approved by **A-032**; reservations must be atomic, completion must not double-count, and release must be idempotent. Abandoned incomplete uploads expire after **7 days (168 hours)** from the last successful upload activity under **A-033**. The **160 GB** figure is a future pilot host disk; about 100–120 GB is usable for media after overhead. The **100–500 GB** figure is a later shared tier, not Phase 1. See [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) §4.7.

## 24. Phase 1 release gate

No Phase 1 public deployment until:

1. The 13 acceptance criteria in the technical contract pass.
2. Unauthorised access and tenant-isolation tests pass.
3. Upload checksum/malformed-file tests pass.
4. Signed download expiry/revocation tests pass.
5. Retry/idempotency tests pass.
6. Backup and restore are tested against the 24-hour RPO and 12-hour RTO targets, including re-applying deletion after restore.
7. Account/workspace/source/render deletion is tested with a receipt and backup-window disclosure.
8. The A-034 retention policy is approved; the privacy copy must be approved before real customer data.
9. The proposed customer-support and incident-response plan is approved and staffed.
10. All 110 current non-browser checks still pass, plus the optional 62 real-browser checks (29 single-clip + 33 multi-clip).
11. The founder explicitly approves deployment.
