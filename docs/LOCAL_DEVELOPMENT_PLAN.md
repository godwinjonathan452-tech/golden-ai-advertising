# Local Development Plan — Phase 1 Skeleton

**Status:** planning only. **No service, container, database or worker has been created.**
**Scope:** local and private testing for the Phase 1 real-video workflow.
**Owner:** Godwin Jonathan, founder and final authority.

This plan explains how the Phase 1 skeleton could be built and tested locally without paid hosting, paid APIs, GPU subscriptions, payment services or production customer data. It does not authorise implementation.

---

## 1. Goals and non-goals

### Goals

- Reproduce the Phase 1 architecture on one developer machine.
- Test upload, ingest, analysis, EDL approval, rendering and download paths.
- Test authorisation, tenant isolation, quota enforcement, retries and deletion.
- Keep every external service optional and disabled by default.
- Use synthetic or founder-owned sample media only.

### Non-goals

- Public pilot.
- Real customer uploads.
- Paid AI or GPU generation.
- Payment, credits, subscriptions or checkout.
- Production high availability.
- Presenter, lip-sync or AI scene generation.
- Replacing the existing static studio.

---

## 2. Minimum development requirements

| Requirement | Proposed minimum | Reason |
|---|---|---|
| Operating system | Linux or macOS; Windows with Docker Desktop/WSL2 | Container support |
| CPU | 4 physical cores | FFmpeg and transcription are CPU-heavy |
| RAM | 8 GB, 16 GB preferred | API, database, queue, worker and storage |
| Free disk | 50 GB minimum, 100 GB preferred | Images, fixtures, proxies and three renders |
| Docker Engine / Compose | Current stable version | Local stack |
| Python | 3.11 or 3.12 | API and worker |
| Node.js | Current LTS | Existing browser tests |
| FFmpeg / ffprobe | LGPL build, pinned version | Media validation and render |
| Network | Internet only for initial image pulls and documentation checks | Normal operation stays local |

No GPU is required. No paid account is required.

---

## 3. Proposed Docker Compose services

| Service | Local role | Published port | Notes |
|---|---|---:|---|
| `caddy` | Local TLS/reverse proxy and request IDs | `8443` | Local certificate or HTTP on `localhost` |
| `api` | FastAPI application and auth BFF | internal | Never publicly exposed |
| `auth` | Local Supabase Auth / GoTrue | internal | Approved provider A-028; hosted Free plan not activated; email captured locally under A-043 |
| `postgres` | Users, workspaces, projects, assets, EDLs, jobs, quotas, audit | `5432` optional | Local only; no production dump |
| `rabbitmq` | Durable job queue | `5672` optional | Management UI optional |
| `worker` | Celery CPU worker: ffprobe, proxy, ASR, proposal, render, inspect | none | Non-root; resource-limited |
| `seaweedfs` | Private S3-compatible object storage | internal | Approved for local development by A-029; not deployed |
| `mailpit` | Local email capture for verification/reset tests | `8025` optional | A-043: local test sink only; no real email; hosted email disabled and unconfigured |
| `minio-client` or AWS CLI | Test-only bucket inspection | none | Never used against production |

The exact image versions must be pinned before any build. Do not use floating `latest` tags. A-043 approves Mailpit for local capture only; it does not approve a hosted email provider, SMTP credentials or real email delivery.

### 3.1 Proposed service boundaries

```text
Browser
  -> Caddy :8443
     -> api
        -> auth
        -> postgres
        -> rabbitmq
        -> seaweedfs
        -> worker
```

Only Caddy should be reachable from the host browser. Database, queue, auth internals and storage should use the Compose network.

### 3.2 Local environment rules

- No paid provider key in `.env`, Compose or the browser.
- Use placeholders and a local `.env.example`; never commit `.env`.
- Keep the existing `site/` application separate from the future backend. **A-027:** the backend will live in a separate private service repository; no backend repository exists yet.
- Use a dedicated local volume for Postgres and another for object storage.
- Bind services to `127.0.0.1` where possible.
- Do not expose the stack to the public internet or a public tunnel.
- Do not point the local stack at production buckets or databases.

---

## 4. Local data and fixtures

### Allowed

- Synthetic product images generated locally.
- Founder-owned sample videos.
- Public-domain or explicitly licensed sample clips.
- Generated colour bars, tone beds and test captions.
- Clearly labelled fake customer, brand and project records.

### Not allowed

- Real customer footage.
- Faces or voices without written consent.
- Production database dumps.
- Production object-storage dumps.
- Paid-provider keys.
- Real payment data.
- Personal data copied from the public site or social media.

### Suggested fixtures

- A 10-second 1080p H.264/AAC clip.
- A 30-second clip with speech, pauses and scene changes.
- A 60-second clip for render and caption tests.
- A corrupt file with a valid filename.
- A file with a mismatched SHA-256.
- A vertical 9:16 clip, a square 1:1 clip and a landscape 16:9 clip.
- A file above the local byte limit for rejection tests.

Fixtures must be stored outside the production media path and marked `test-only`.

---

## 5. Testing strategy

### 5.1 Existing regression

Run before and after every local change:

```bash
python3 tests/check_app.py
node tests/check_text.js
node tests/check_image.js
node tests/check_studio.js
node tests/check_webm.js
node tests/check_editor.js
node tests/check_renderer.js
python3 tests/check_renderer_browser.py
```

The current suite must remain **110/110** non-browser checks, plus the optional 62 real-browser checks (29 single-clip + 33 multi-clip).

### 5.2 Local backend tests

| Layer | Proposed test |
|---|---|
| Unit | Quota maths, checksum validation, EDL validation, error mapping, retention calculations |
| Integration | API + Postgres + queue + storage + worker on synthetic fixtures |
| Security | Cross-workspace access, expired session, CSRF, signed-URL expiry, malformed upload |
| Media | `ffprobe` metadata, proxy duration, caption timing, render dimensions, loudness, true peak |
| Reliability | Retry policy, idempotency, dead-letter, worker crash recovery |
| Retention | A-034 periods by asset category; last qualifying activity; login does not reset; archive does not extend; warnings |
| Deletion | Early deletion of originals, derived copies, previews, thumbnails and temporary copies; legal hold; consent withdrawal; 30-day account grace and cancellation; 2-year deletion receipt/audit record |
| Recovery | 24-hour RPO and 12-hour RTO targets, 30-day backup retention, restore, re-apply deletion, checksum verification |
| Equality | Free and premium accounts receive identical retention and deletion protections |

### 5.3 Contract acceptance

Use the 13 criteria in `PHASE_1_TECHNICAL_CONTRACT.md` §14. The formal gate is the contract, not the 12-point milestone summary in `PRODUCTION_ENGINE.md`.

### 5.4 No-mock rule

Use the real local stack for integration tests where practical. Do not replace the upload, storage or render path with a mock and then claim it works. A mock may isolate a unit test, but it is not acceptance evidence.

---

## 6. Local acceptance sequence

1. Start the stack with no paid service.
2. Create a synthetic account and workspace.
3. Upload a valid synthetic clip; verify checksum and immutable source.
4. Reject a corrupt file and a checksum mismatch.
5. Generate a proxy and transcript.
6. Produce a rule-based cut proposal.
7. Approve an EDL; verify immutability and stale-checksum rejection.
8. Render three MP4s; inspect dimensions, duration, codec and loudness.
9. Download through a short-lived signed URL; verify expiry and authorisation.
10. Retry a transient failure; verify no duplicate export.
11. Delete a source and render; verify derived objects and URLs fail.
12. Restore a local backup; verify deletion records are re-applied.
13. Run all 110 current non-browser checks.

No step may use real customer data.

---

## 7. Recovery procedures

### 7.1 Corrupt local stack

```bash
docker compose down
docker compose up --build
```

If state is corrupt, recreate the local volumes and reseed synthetic fixtures. Never copy a broken local volume into production.

### 7.2 Database backup and restore

**Policy status (A-035 through A-041):** local, self-hosted backups during development, stored separately from primary application data; no paid cloud storage; daily automated backups; extra backups before major migrations and risky changes; encrypt before storage; keep keys separate; verify integrity; alert on failure or low capacity; 24-hour RPO and 12-hour RTO are targets, not verified achievements.

Proposed local commands:

```bash
docker compose exec postgres pg_dump -U app golden > backup.sql
docker compose exec -T postgres psql -U app golden < backup.sql
```

The example writes plaintext `backup.sql`; any retained backup must be encrypted before storage and the key kept separately. These commands are examples, not an implemented backup system.

A restore test must verify:

- table counts and foreign keys;
- workspace isolation;
- job and EDL references;
- deletion records;
- object checksums;
- restored database and files.

### 7.3 Object-storage recovery

- Back up the local storage volume.
- Verify object checksums after restore.
- Reconcile database keys with stored objects.
- Mark missing objects as `needs_review`, never as ready.
- Re-apply deletion before serving a restored environment.

### 7.4 Queue recovery

- Inspect the dead-letter queue.
- Requeue only idempotent jobs.
- Delete partial outputs before retry.

### 7.5 Backup and disaster recovery policy

- Local self-hosted backups are stored separately from primary application data (A-035).
- Automated backups run daily; extra backups run before major database migrations and risky system changes (A-036).
- Integrity is verified after creation; failures are reported; no unsuccessful backup is silently classified as successful (A-036).
- Backups are encrypted before storage; keys are stored separately and restricted to authorized administrators; keys never appear in frontend code (A-037).
- The approved RPO target is **24 hours**; the approved RTO target is **12 hours**, with **4 hours** as a future target. These are targets, not verified achievements (A-038/A-039).
- Restoration tests run monthly and after major backup-system changes; databases and files are verified; deletions are reapplied before serving; tests, failures and corrective actions are recorded (A-040).
- Authorized administrators receive immediate alerts on backup failure, integrity failure or insufficient storage; failures and recovery actions are recorded (A-041).
- Backup retention remains **30 days** (A-034).

No backup system, scheduler, encryption job, key manager, monitoring service, restore environment or test record is implemented.
- Do not duplicate exports, charges or audit entries.

### 7.5 Worker crash

- Confirm the source and approved EDL are intact.
- Delete or ignore partial output.
- Retry with the same source checksum, EDL and idempotency key.
- Record the attempt number.

### 7.6 Accidental deletion during local testing

- Recreate from synthetic fixtures when possible.
- If a backup exists, restore into a separate local environment.
- Re-apply deletion records before using the restored data.
- Do not claim recovery until checksums and permissions are verified.

---

## 8. Cost and isolation

| Item | Local cost |
|---|---:|
| Hosting | **$0** |
| Paid API | **$0** |
| GPU | **$0** |
| Payment service | **$0** |
| Email | **$0** with local mail capture |
| Storage | Local disk only |
| Software | Free/open-source components under their licences |

The only real costs are the developer's hardware, electricity and time. No purchase is authorised.

---

## 9. Entry conditions

Do not start the local skeleton until:

1. The six documentation inconsistencies are reconciled.
2. The founder records the blocking decisions in `docs/DECISIONS.md`.
3. The support and incident-response plan is approved as a proposed procedure.
4. The local stack is confirmed to use synthetic/founder-owned data only.
5. The existing 110 non-browser checks pass.

The local plan does not authorise a public deployment, real customer data or a paid service.
