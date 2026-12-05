# Security and privacy posture

## 1. Current posture

| Area | State |
|---|---|
| Server | None in this repository |
| Database | None |
| Accounts | None |
| Payments | None |
| Paid AI keys | None |
| Product uploads | Processed in the browser; not uploaded |
| Campaign records | `localStorage` on the user's device |
| Public deployment | Not performed |
| Repository visibility | Public — founder decision pending |

## 2. Upload controls

The studio accepts image files up to 12 MB. It validates the file type and decodes the image locally. It does not send the image to a server.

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

The public frontend repository remains public under **A-027**. The backend API, workers, migrations, backend tests and deployment configuration will live in a separate private service repository. No backend repository has been created. A private repository is not a security guarantee: access control, two-factor authentication, secret management and server-side authorization remain mandatory.

## 9. Known risks

| Risk | Mitigation |
|---|---|
| Local storage is readable by anyone with the browser profile | Do not store sensitive data; provide a clear delete action |
| Public repository exposes commercial source | A-027 keeps server code in a separate private repository; the public frontend remains public by design |
| Background removal is a heuristic | Label it; allow manual replacement |
| Generated claims may be misleading | Claim scanner, quality gate and human review |
| Video export depends on `MediaRecorder` | Desktop-first label and capability check |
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
- Backups are encrypted and access-controlled.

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

A future policy must state, at minimum:

- original source retention;
- proxy/render retention;
- transcript and caption retention;
- generated asset retention;
- account deletion window;
- backup deletion window;
- legal hold and dispute exception;
- consent withdrawal effect.

Deletion must be tested, not only described. A deleted asset must not remain downloadable through an old signed URL after expiry.

Phase 1 deletion requirements:

- A user can request account deletion with re-authentication and typed confirmation.
- A workspace owner can request workspace deletion; the request stops new uploads, renders and jobs.
- Account/workspace deletion removes projects, source media, proxies, transcripts, captions, thumbnails, renders, exports and job metadata.
- Source and render deletion removes all derived objects, purges caches and stops issuing download URLs.
- Existing signed URLs must fail at expiry and are revoked where the storage backend supports it.
- Backups may retain deleted data for a bounded 30-day window. A restore must re-apply the deletion before serving traffic.
- Confirmation must include a deletion ID, scope, `completed_at`, `backup_until` and any legal-hold reason.
- The UI and support material must not claim immediate erasure from backups.
- Object Lock/versioning must have a documented deletion procedure and must not silently block erasure.
- Legal holds and required audit records are the only intended exceptions.

Deletion receipt and backup-window disclosure are release-gate requirements, not optional UI copy.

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
7. The privacy notice and retention policy are approved.
8. A human truthfulness review is complete.
9. The founder approves the release.

---

## 21. Phase 1 account and session controls

Recommended implementation controls from [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md):

- Use Supabase Auth (approved by A-028); local development uses self-hosted GoTrue. Do not use the Supabase CLI local stack as production. The hosted Supabase Free plan is not activated and is not a production SLA: it has no automatic backups/PITR, is paused after inactivity and must not hold large video media.
- Require email verification before upload.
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

Recommended defaults: source 90 days, staging 7 days after last successful upload activity for abandoned incomplete uploads (A-033), proxy 7 days, transcript 90 days, renders 30 days, failed temp 24 hours, account soft delete 30 days. These other retention defaults require founder approval.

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
6. Backup and restore are tested, including re-applying deletion after restore.
7. Account/workspace/source/render deletion is tested with a receipt and backup-window disclosure.
8. Retention and privacy copy are approved.
9. The proposed customer-support and incident-response plan is approved and staffed.
10. All 68 existing checks still pass.
11. The founder explicitly approves deployment.
