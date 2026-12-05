# Documentation index

**Product:** GOLDEN AI ADVERTISING STUDIO
**Current runtime:** v1.2.1, with Real Product Demonstration Editor milestones 1–3A (ordered multi-clip trim plans and single-clip or sequential local WebM render).
**Target architecture:** the approved expansion described in these documents; **not implemented**.
**Founder and final authority:** Godwin Jonathan

This index separates what is working today from what is approved for later phases. A document describing a future capability is not evidence that the capability exists.

## 1. Current application

| Document | Purpose |
|---|---|
| [`../README.md`](../README.md) | Product overview, quick start, tests and repository layout |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Current local-first architecture, plus the target platform architecture |
| [`FEATURES.md`](FEATURES.md) | Current feature status and the complete approved expansion register |
| [`SECURITY.md`](SECURITY.md) | Current posture and the future video / voice / upload security requirements |
| [`TEST_REGISTER.md`](TEST_REGISTER.md) | Current automated and browser verification evidence |
| [`GOLDEN_DIGITAL_INTEGRATION.md`](GOLDEN_DIGITAL_INTEGRATION.md) | Relationship with the separate GOLDEN DIGITAL product |
| [`COMMERCIAL_FOUNDATION.md`](COMMERCIAL_FOUNDATION.md) | Planned offers, credits and payment boundaries; nothing active |
| [`DECISIONS.md`](DECISIONS.md) | Recorded decisions and open founder decisions |
| [`CHANGELOG.md`](CHANGELOG.md) | Release and documentation history |
| [`PROVENANCE.md`](PROVENANCE.md) | Source history of the inherited studio engine |
| [`ADVERTISING_STUDIO_AUDIT_V1_1.md`](ADVERTISING_STUDIO_AUDIT_V1_1.md) | Inherited v1.1 completeness audit |

## 2. Approved expansion design

| Document | Purpose |
|---|---|
| [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) | **Phase 1 contract:** hosting, storage, accounts, upload, ffprobe, proxy, transcript, proposal, EDL, captions, audio, three MP4s, signed downloads, errors, retries, quotas, languages and acceptance criteria |
| [`PRODUCTION_ENGINE.md`](PRODUCTION_ENGINE.md) | Real product-video architecture and the video / voice engine blueprint |
| [`AI_PRODUCTION_DIRECTOR.md`](AI_PRODUCTION_DIRECTOR.md) | Coordinating production director and specialist capabilities |
| [`TECHNOLOGY_AND_LICENSES.md`](TECHNOLOGY_AND_LICENSES.md) | Model and technology research, code and weight licences, commercial-use findings |
| [`FFMPEG_WASM_EVALUATION.md`](FFMPEG_WASM_EVALUATION.md) | Milestone-2 FFmpeg.wasm evaluation: GPL core, 31 MB download, browser limits, decision not to bundle and open O-030 |
| [`INFRASTRUCTURE_AND_COST.md`](INFRASTRUCTURE_AND_COST.md) | CPU, GPU, storage, queue and operating-cost analysis |
| [`QUALITY_AND_TEST_STRATEGY.md`](QUALITY_AND_TEST_STRATEGY.md) | Future test pyramid, media validation and release gates |
| [`ROADMAP.md`](ROADMAP.md) | Phased delivery plan and acceptance criteria |
| [`EXTERNAL_SERVICES.md`](EXTERNAL_SERVICES.md) | Provider boundaries and approval gates |
| [`CUSTOMER_SUPPORT_AND_INCIDENT_RESPONSE.md`](CUSTOMER_SUPPORT_AND_INCIDENT_RESPONSE.md) | Proposed support, complaint, outage, backup, deletion and security-incident procedures; nothing implemented |
| [`LOCAL_DEVELOPMENT_PLAN.md`](LOCAL_DEVELOPMENT_PLAN.md) | Proposed local-only Docker Compose skeleton, fixtures, testing and recovery plan; not started |

## 3. Reading order for a new contributor

1. `AGENTS.md` at the repository root.
2. `README.md`.
3. `docs/FEATURES.md` — distinguish working from approved/not built.
4. `docs/ARCHITECTURE.md` — current and target shapes.
5. `docs/SECURITY.md` — privacy and consent obligations.
6. The blueprint for the phase being proposed.
7. `docs/DECISIONS.md` — confirm no founder decision is missing.
8. `docs/LOCAL_DEVELOPMENT_PLAN.md` — confirm the local-only boundaries before building.
9. `docs/CUSTOMER_SUPPORT_AND_INCIDENT_RESPONSE.md` — confirm support and incident duties before public launch.

## 4. Status language

| Label | Meaning |
|---|---|
| **Working** | Implemented in `site/` and exercised by an automated or browser check |
| **Working, limited** | Implemented with a stated constraint |
| **Prepared** | Data or interface exists; external service or backend is absent |
| **Approved, not built** | Founder-approved scope with architecture only |
| **Not built** | No implementation |

Do not turn **Approved, not built** into a product claim. Do not turn a provider demo into a tested integration.
