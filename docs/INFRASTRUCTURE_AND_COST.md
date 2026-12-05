# Infrastructure and cost analysis

**Status:** planning estimate. No infrastructure has been purchased or activated.
**Currency:** US dollars unless stated. All costs are planning envelopes, not vendor quotes or financial commitments.

The founder has a zero-naira starting budget. The architecture therefore separates what is free today, what can run on a small CPU server, and what must wait for a deliberate GPU budget.

---

## 1. Cost tiers at a glance

| Tier | What it enables | Planning cost | Paid activation |
|---|---|---:|---|
| T0 — current | Existing browser-only studio: posters, copy, browser video, device voice | **$0/month** | None |
| T1 — real video pilot | Upload/record, FFmpeg proxy, transcript, cuts, captions, 1080p MP4 | **$15–$40/month planning only; not approved** | None; free/open-source stack |
| T2 — photo and campaign | Background removal, product photography, campaign versions, more storage | **$80–250/month** | None, unless GPU image generation is enabled |
| T3 — GPU generation | Wan/Cog/FLUX/presenter experiments, queued and capped | **$0.30–$1.50 per GPU-hour** + storage/egress | Requires founder cap |
| T4 — commercial scale | Multiple workers, CDN, monitoring, support | Usage-based | Requires pricing and payment decisions |

The T1 range assumes a single small CPU worker, a small database and roughly 100–120 GB of usable media on a 160 GB pilot disk. It excludes a paid domain, SMS, email, support staff and payment fees.

---

## 2. Reference architecture by phase

### Phase 1 — CPU pilot

```
Static site (existing)
  -> API (FastAPI)
  -> PostgreSQL
  -> queue (Celery + RabbitMQ or Valkey)
  -> CPU worker (FFmpeg, faster-whisper, Kokoro)
  -> object storage (SeaweedFS local; S3-compatible adapter; R2 future option)
  -> signed downloads
```

Minimum sizing:

| Component | Pilot sizing | Notes |
|---|---|---|
| API | 1–2 vCPU, 1–2 GB RAM | Stateless |
| Worker | 4–8 vCPU, 8–16 GB RAM | FFmpeg and Whisper are CPU-heavy |
| PostgreSQL | 2 vCPU, 2–4 GB RAM, 20–50 GB disk | Start small; back up |
| Queue | 1 small broker | RabbitMQ or Valkey |
| Object storage | 160 GB future pilot disk, approx. 100–120 GB usable media; later 100–500 GB shared tier | Originals, proxies, renders, thumbnails; the 10 GB per-account logical quota is approved by A-031 and is not the disk size |
| Bandwidth | Metered | Downloads can exceed compute cost at scale |

A local Docker Compose stack can run Phase 1 on a developer laptop for $0 in service fees. That is the recommended first build and test environment.

### Phase 1 pilot envelope and hosting comparison

The Phase 1 contract narrows the pilot to CPU-only real video. The **10 GB per-account logical quota is approved by A-031**; temporary/incomplete-upload accounting is approved by **A-032**. The **$15–$40** figure is a future planning estimate only. No paid service, hosting or spending cap is approved; the founder-approved service budget is **$0**.

| Hosting option | Advantages | Disadvantages | Planning cost |
|---|---|---|---:|
| **Single VPS + Docker Compose** | Fixed cost, full control, persistent disk, easy CPU worker | Single point of failure; founder operates backups and patching | **$15–$40/month** |
| **Oracle Cloud Always Free** | **Confirmed:** 1,500 OCPU-hours and 9,000 GB-hours/month, equivalent to 2 OCPU/12 GB, plus 200 GB block storage | Capacity varies; ARM; terms can change; no production SLA; **not approved for activation** | **$0** within allowance |
| **Managed PaaS** | Faster setup, managed TLS/logs, API scaling | Usage-based cost, ephemeral disks, cold starts, limited workers | **$20–$100+/month** when real |
| **Kubernetes** | Horizontal scale and isolation | Heavy operational and cost overhead | Not justified |
| **Home server** | Near-zero monthly fee | Power, outages, residential IP, physical risk | Not recommended |

**Confirmed source:** <https://docs.oracle.com/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm>
**Reference for current VPS prices:** <https://www.hetzner.com/cloud/> (verify before purchase).

**Future evaluation only:** a 4 vCPU / 8 GB / 160 GB SSD VPS is a planning reference, not a purchase. No host or region is selected. Oracle Always Free may be evaluated later for staging only; it is not approved for activation, no account may be created, and it must never be the only copy of customer footage. Local development is the immediate priority.

### Phase 2–3 — product photography and campaigns

Add:

- a second CPU worker for renders and segmentation;
- 0.5–2 TB object storage;
- a separate preview/CDN path;
- monitoring and backups;
- optional GPU image generation only after a separate founder decision.

### Phase 4 — GPU generation and presenters

Add:

- one on-demand GPU worker (24 GB class is the practical starting point for experiments);
- a model registry and weights volume;
- a GPU job queue with a per-job cap and auto-shutdown;
- separate cold storage for generated clips;
- a benchmark log for latency, failures and cost per accepted output.

Do not keep a GPU running idle. Start it per job or per batch and stop it when the queue is empty.

---

## 3. Storage and bandwidth model

A rough planning model for one uploaded minute:

| Artifact | Approximate size | Notes |
|---|---:|---|
| Original 1080p source | 50–150 MB | Depends on codec and bitrate |
| Analysis proxy | 20–60 MB | Lower bitrate, same duration |
| Audio / waveform / transcript | < 5 MB | Text and small audio files |
| One 30 s 1080p export | 20–80 MB | H.264/AAC |
| Three format variants | 60–240 MB | 9:16, 1:1, 16:9 |
| Thumbnails and preview | 5–20 MB | Derived |
| **Planning total** | **~0.2–0.6 GB per source minute + variants** | Use 0.5 GB as a conservative planning unit |

At 1,000 uploaded minutes per month, plan for roughly 0.5–1 TB before backups and failed renders. That workload is at or beyond the top of the later 100–500 GB shared tier and is outside Phase 1. A-034 fixes completed-asset retention; failed and partial renders remain on an unapproved 24-hour operational recommendation.

**Codec cost note:** H.264/AAC MP4 remains the required export under A-021. No codec patent licence purchase is included in any cost figure. Commercial codec patent clearance is deferred to a qualified pre-launch legal review under A-042, and the export architecture must remain codec-flexible so a codec change does not require a platform rebuild.

### 3.1 Capacity reconciliation

Planning documents use three different storage numbers for three different things; only the 160 GB and 100–500 GB figures are capacity planning, and none is an approved purchase:

| Figure | Meaning |
|---|---|
| **10 GB** | Approved per-account logical quota (A-031); covers all stored account files; not physical capacity. |
| **160 GB** | Future pilot host disk. Reserve about 40 GB for the OS, PostgreSQL, containers, queue, logs and safety, leaving about 120 GB for media. |
| **100–500 GB** | Later shared object-storage tier. It is not the Phase 1 quota and does not fit on the 160 GB pilot disk. |

Planning unit: **one source-minute equivalent = 0.5 GB**. This means one minute of source plus its normal proxy, transcript, thumbnails and one approved three-format render set. Actual size varies with codec, bitrate, resolution and retention.

| Capacity | Calculation | Planning result |
|---|---:|---|
| One 10 GB account | 10 / 0.5 | About **20 source-minute equivalents** at the planning unit. |
| One maximum 10-minute upload | 10 × 0.5 | About **5 GB including normal derivatives**; compare with the approved 10 GB quota. |
| 160 GB pilot disk | (160 − 40) / 0.5 = 240; apply 20% headroom | About **180–240 source-minute equivalents across all accounts**, not per account. |
| Later 100–500 GB shared tier | 100 / 0.5 to 500 / 0.5 | About **200–1,000 source-minute equivalents** before backups. |

These are planning bounds, not guarantees. Measure the actual source bitrate and derivative retention on the pilot. The approved 10 GB per-account logical quota (A-031) is authoritative; physical capacity is separate.

Egress is a separate cost. A single 30 s 1080p download can be 20–80 MB; 10,000 downloads can be 0.2–0.8 TB. Use signed URLs, expiry, download limits and a CDN only when the volume justifies it.

### 3.2 Backup and disaster recovery (A-035 through A-041)

- **Storage:** local, self-hosted backups during development, stored separately from primary application data. No paid cloud storage initially. Secure off-site backups may be considered later; any paid service requires separate founder authorization.
- **Frequency:** automated daily backups, plus additional backups before major database migrations and risky system changes.
- **Integrity:** verify after creation; report failures; never silently classify an unsuccessful backup as successful.
- **Encryption:** encrypt before storage with strong modern encryption; store keys separately from backup files; restrict access to authorized administrators; never expose keys in frontend code.
- **RPO:** target no more than **24 hours** of data loss; this is a target, not a verified achievement.
- **RTO:** aim to restore operational service within **12 hours**; **4 hours** is a future improvement target, not a current guarantee.
- **Restore testing:** monthly, and after major backup-system changes; verify databases and files; reapply recorded deletions before serving users; record tests, failures and corrective actions.
- **Alerts:** immediately alert authorized administrators on backup failure, integrity failure or insufficient storage; record failures and recovery actions.
- **Retention:** A-034's **30-day** backup retention remains in force.

No backup system, scheduler, encryption job, key manager, monitoring service, restore environment or test record is implemented. Key rotation is not specified by A-037.

---

## 4. GPU cost model

The published Wan2.1 example is the anchor:

- Wan2.1 T2V-1.3B: 8.19 GB VRAM;
- 5-second 480p clip: about 4 minutes on an RTX 4090 without extra optimisation.

At a planning rate of **$0.50 per GPU-hour**:

```
4 minutes = 0.0667 GPU-hours
0.0667 × $0.50 ≈ $0.033 per generated 5-second clip
```

That is only the successful generation. Add retries, failed jobs, model loading, upscaling and assembly. A practical planning range is **$0.05–$0.15 per accepted 5-second generated clip** at a $0.50/hour GPU rate, before storage and egress.

At **$1.50/hour**, the same 4-minute generation is about **$0.10**, and a 10%–30% retry rate raises the accepted-output cost further.

For presenters and lip-sync, do not publish a price until a benchmark exists. Measure:

- seconds of output per GPU-minute;
- VRAM at the chosen resolution;
- failure and retry rate;
- manual review time;
- storage per accepted clip.

A 30-second presenter clip could plausibly consume from a fraction of a GPU-hour to several GPU-hours depending on the model and resolution. That is a benchmark question, not a guess to put on a pricing page.

---

## 5. Monthly planning envelopes

### T1 — unconstrained component estimate (not approved)

The component range below is an unconstrained estimate and is **not** spending authorization. No paid hosting or spending cap is approved. The founder-approved service budget is **$0**; the proposed **$50/month cap is not approved**.

| Item | Low | High |
|---|---:|---:|
| CPU worker + API | $10 | $45 |
| Database | $3 | $15 |
| Object storage | $1 | $10 |
| Backups / monitoring | $1 | $10 |
| **Total** | **$15** | **$80 unconstrained; no approved cap** |

Assumptions: one small region; about 180–240 source-minute equivalents across all accounts on a 160 GB pilot after overhead; a single account is capped at 10 GB (about 20 source-minute equivalents); later 100–500 GB shared storage is a separate cost; no CDN, no paid AI, no 24/7 GPU.

### T2 — photo and campaign

| Item | Low | High |
|---|---:|---:|
| 2–3 CPU workers | $40 | $120 |
| Database and queue | $10 | $30 |
| 1 TB object storage + backups | $10 | $30 |
| Monitoring / email / domain | $5 | $20 |
| **Total** | **$65** | **$200** |

### T3 — GPU experiments

| Item | Planning figure |
|---|---:|
| GPU | $0.30–$1.50 per GPU-hour |
| 20 GPU-hours/month | $6–$30 |
| 100 GPU-hours/month | $30–$150 |
| Storage/egress | Add 10–30% |
| Recommended first cap | **No paid GPU budget approved; $0** |

The first cap should be a hard stop, not a target to spend. A GPU job that would exceed the cap must be blocked before it starts.

---

## 6. Cost controls

1. **CPU first.** Trim, captions, loudness and MP4 export do not need a GPU.
2. **Preview before render.** Do not render every variant at full quality while the seller is still editing.
3. **Estimate before paid work.** Show the cost and require approval.
4. **Per-job cap.** Reject a job whose estimate exceeds the cap.
5. **Monthly cap.** Stop paid jobs at the cap; queue or reject with a clear message.
6. **Idempotency.** A retry must not create a second charge.
7. **Auto-shutdown.** Stop GPU workers when the queue is empty.
8. **Retention.** Apply the approved A-034 periods by asset category; delete failed/partial renders and old proxies on a schedule, with the 24-hour failed/temporary figure still an unapproved recommendation.
9. **Backup.** Keep local self-hosted backups separate from primary data, run them daily, verify integrity, encrypt with separately stored keys and alert administrators on failure or low capacity (A-035 through A-041).
10. **No idle GPU.** A development GPU is not a production service.
11. **Measure accepted output.** Track cost per approved advertisement, not cost per API call.

### 6.1 Phase 1 hard limits

| Limit | Phase 1 value |
|---|---:|
| Max product photograph | 20 MB per file |
| Max short demonstration video | 500 MB per file |
| Max source duration | 10 minutes |
| Max accepted source resolution | 4K (acceptance only) |
| Max simultaneous upload sessions | 2 per user |
| Output duration | 5–60 seconds |
| Per-account logical storage quota | **10 GB (A-031)** |
| Temporary/incomplete upload quota accounting | **Approved (A-032)** |
| Abandoned incomplete-upload expiry | **7 days / 168 hours (A-033)** |
| Completed-asset retention | **A-034 table** |
| Account deletion grace | **30 days (A-034)** |
| Backup storage | **Local, self-hosted, separate from primary data (A-035)** |
| Backup frequency | **Daily; extra before major migrations/risky changes (A-036)** |
| Backup encryption | **Encrypted before storage; keys separate (A-037)** |
| RPO target | **24 hours, not verified (A-038)** |
| RTO target | **12 hours; 4 hours future, not verified (A-039)** |
| Restore testing | **Monthly; after major changes (A-040)** |
| Backup failure alerts | **Immediate administrator alerts (A-041)** |
| Backup retention | **30 days (A-034)** |
| Deletion receipts and audit logs | **2 years (A-034)** |
| Concurrent jobs per workspace | 2 |
| Global worker concurrency | 2 |
| Renders per day | 10 |
| Retries | 3 |
| Render timeout | 30 minutes |
| GPU | Disabled |
| Paid AI APIs | Disabled |

The 10 GB per-account logical quota is approved by A-031; temporary/incomplete-upload accounting is approved by A-032; abandoned incomplete uploads expire after 7 days (168 hours) under A-033. Completed-asset retention and deletion are approved by A-034: 90 days for original photos, original videos, transcripts, captions, EDL versions and job metadata; 7 days for optimized editing copies, previews and proxies; 30 days for generated advertisements, exported videos and thumbnails. Account deletion has a 30-day grace period, backups are retained 30 days and deletion receipts/audit logs are retained 2 years. The 160 GB figure is the future host disk. See §3.1 for the capacity reconciliation. The full policy is in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) §12.

---

## 7. What remains free

- The current static studio and its 110 automated non-browser checks.
- Local browser posters, copy, Creative Director, intelligence review and WebM recording.
- Local Docker Compose development.
- FFmpeg, faster-whisper, Kokoro, Piper, BiRefNet, PySceneDetect, PostgreSQL, Celery and SeaweedFS under their respective licences.
- Generated tone beds and simple sound effects.

Free software still has operating costs: CPU time, storage, bandwidth and engineering time are not free.

---

## 8. What must not be claimed

- That GPU video generation is free.
- That a phone can run FLUX, Wan, CogVideoX or a presenter model.
- That a monthly plan price is set.
- That a credit balance or payment provider is active.
- That a storage or egress estimate is a vendor quote.

Pricing, credit definition and provider selection remain open founder decisions. See [`COMMERCIAL_FOUNDATION.md`](COMMERCIAL_FOUNDATION.md) and [`DECISIONS.md`](DECISIONS.md).
