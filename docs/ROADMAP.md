# Roadmap

## v1.2.1 — quality improvement update (current runtime)

- Department deep links for all 12 homepage cards.
- Responsive navigation fix for 761–869px tablet and landscape widths.
- Mobile touch-target improvements.
- Department-specific headlines and description language.
- WebM duration metadata repair for exported video.
- Corrected male/female voice documentation.

**State:** merged to `main`; **not deployed**.

## v1.2 — independent application

- Separate repository and filtered studio history.
- Independent homepage, dashboard and navigation.
- Product branding and namespaced browser storage.
- Architecture, feature, security and commercial documentation.
- Static, text and engine test suites.
- Manual-only Pages workflow.


## v1.3 — accounts and commercial foundation (superseded by Phase 0–1 planning)

This section is retained as history. The expanded roadmap below replaces the former v1.3 / v1.4 / v2.0 sequence.

The earlier commercial prerequisites remain valid:

- Account registration and sign-in.
- Consent, privacy notice and data deletion.
- Server-side GOLDEN Credits ledger.
- Five free AI uses for eligible new accounts.
- Pay-per-advertisement transaction records.
- Basic, Professional, Business and Agency plan definitions.
- Payment-provider adapter behind a server boundary.
- Receipts, refunds and failed-payment states.
- International currency display with a recorded pricing source.

**Do not start until:** pricing, definition of one AI use, provider and refund policy are recorded.

---

## Expanded delivery roadmap (approved scope)

**Current runtime:** v1.2.1, browser-only.
**Planning status:** architecture and research only. No phase below is implemented.

The phases are priorities, not permission to remove or abandon any approved feature. A later phase can start only after the prior phase's release gate is met, unless the founder explicitly funds a parallel track.

### Phase 0 — architecture and research (this task)

**Goal:** turn the approved scope into an implementable, licence-aware plan.

- [x] Inspect the existing repository and application.
- [x] Document the four production methods.
- [x] Register all 15 approved features.
- [x] Blueprint real video, photo, hybrid, voice and AI generation.
- [x] Design the AI Production Director and provider adapters.
- [x] Research free/open-source models and check code/weight licences.
- [x] Estimate CPU, GPU and storage requirements.
- [x] Define security, privacy and quality gates.
- [x] Preserve the existing application and tests.

**Exit gate:** founder review of the documents. No runtime change, no deployment, no paid service.

### Phase 1 — real video upload, editing, captions, voice and export

**Goal:** a seller can upload or record a real product demonstration and receive a reviewable, truthful advertisement.

**Contract status:** technical contract and decisions documented in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md). **Browser editor milestones 1–3A implemented; backend pipeline not started.**

**Scope:**

- Gallery upload and in-browser camera recording.
- Presigned staging upload, immutable content-addressed original + proxy + thumbnails.
- `ffprobe` validation and technical analysis.
- Scene/silence/repeat detection.
- Rule-based proposed EDL with seller approval.
- Trim, remove pauses, improve audio, preserve original.
- faster-whisper transcript and editable captions.
- SRT/VTT, burn-in and per-format caption safe areas.
- Validated English narration or seller-supplied audio; male/female options only where validated; captions-only fallback when TTS is unavailable.
- Music/SFX mixing with ducking and loudness normalisation.
- 9:16 1080×1920, 1:1 1080×1080 and 16:9 1920×1080 MP4 exports.
- Signed downloads, retention and audit record.
- All 110 current non-browser checks still pass, plus the optional 62 real-browser checks (29 single-clip + 33 multi-clip).

**Browser milestones 1–3A:** local video selection, preview, metadata validation, non-destructive trim plans, ordered multi-clip editing, sequence preview and a sequential WebM render with optional source audio. The renderer is browser `MediaRecorder`, limited to 100 MB per clip, 60 seconds per clip, 6 clips, 180 seconds total, 300 MB aggregate source, 1280 px longest edge and 30 fps. Originals are never overwritten or uploaded. No backend, ASR, FFmpeg, MP4, transitions or generated scenes are implemented.

**Phase 1 limits:** 20 MB product photographs, 500 MB short demonstration videos, 10-minute source, 60-second generated output, 4K accepted source resolution, 2 simultaneous upload sessions per user, CPU only, no GPU or paid API. The per-account logical storage quota is **10 GB (A-031)**; temporary/incomplete-upload accounting is **approved by A-032**; abandoned incomplete uploads expire after **7 days (168 hours)** of inactivity (A-033); completed-asset retention and deletion are **approved by A-034** (90/7/30-day periods by asset category, 30-day account-deletion grace, 30-day backups, 2-year deletion records). The 160 GB figure is a future pilot host disk; the 100–500 GB figure is a later shared tier, not Phase 1. See the contract for the full quota and retry policy.

**Features:** F-01, F-05 (real-footage part), F-06 (voice/captions), F-07 (basic format adaptation), F-10 (basic technical QC).

**Infrastructure:** local Docker Compose CPU worker, PostgreSQL, RabbitMQ, SeaweedFS, Caddy and Supabase Auth. SeaweedFS is approved for local/self-hosted development by A-029; R2 is a future option only. Future hosting is deferred by A-024; no VPS, region, GPU or paid provider is selected or approved. **Repository boundary:** the public frontend remains in this repository; the backend will live in a separate private service repository under A-027. Frontend visibility remains O-001; the exact backend repository name, owner, access rules and secret management remain O-029.

**Release gate:** the 13 acceptance criteria in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) §14, including real footage + approved EDL + three playable MP4s + human truthfulness review + all 110 current non-browser checks.

**Phase 1 founder decisions still required:** French beta and TTS/voice inventory. Upload, storage and retention limits are approved by A-030 through A-034 and are not open. Retention and deletion are approved by A-034. Backup storage, frequency, encryption, 24-hour RPO target, 12-hour RTO target (4-hour future target), monthly restore testing and failure alerts are approved by A-035 through A-041; the RPO and RTO are unverified targets and no backup or restore system is implemented. H.264/AAC MP4 remains the required export; codec flexibility is an architectural requirement and commercial patent clearance is a pre-launch legal gate under A-042. No codec licence has been purchased or legal clearance claimed. Supabase Auth is approved by A-028; the hosted Free plan is not activated. Email delivery is local Mailpit capture only under A-043; no hosted email provider is selected or activated, and hosted delivery requires separate founder approval. Production host/region is deferred by A-024. See [`DECISIONS.md`](DECISIONS.md).

### Current open founder decisions

The following are the open O-items in [`DECISIONS.md`](DECISIONS.md). O-016 is resolved by A-030 and O-019 by A-043; neither is open. A-027 approves repository separation only; it does not decide frontend repository visibility or backend repository details.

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

O-020 is resolved by A-035 through A-041; O-021 by A-034; O-026 by A-031, O-027 by A-033 and O-028 by A-032. These are not open decisions.

### Phase 2 — photo advertising, product photography and hybrid creation

**Goal:** combine product photos and real footage into polished advertisements.

**Scope:**

- BiRefNet cut-out, manual mask correction, shadow/edge review.
- Background replacement and product scene composition.
- Photo-to-video motion and product presentation.
- Hybrid timeline: real footage + photo scenes.
- Brand kit and product consistency checks.
- Basic photo/format variants.

**Features:** M-01, M-04 (first stage), F-08, F-05 (photo scenes), F-13 (testimonial capture foundation).

**Infrastructure:** CPU worker; GPU recommended for segmentation but not required for a limited pilot.

**Release gate:** product cut-out quality review on plain and complex backgrounds; photo-to-video export; no deceptive product alteration.

### Phase 3 — AI advertising director, campaigns, versions and quality inspection

**Goal:** move from one advertisement to a reviewable campaign.

**Scope:**

- Advanced AI Advertising Director with evidence-backed planning.
- Campaign manager: brief, audience, channels, variants, approvals.
- Multiple distinct versions with reasons and ranking.
- One-click campaign flow with review gates.
- Advertising Quality Inspector for media and claims.
- Customer psychology assistant with anti-manipulation rules.
- Campaign export pack and provenance record.

**Features:** F-02, F-04, F-09, F-10, F-11, F-12, F-05 (full combination), F-07 (full adaptation).

**Infrastructure:** CPU workers, optional planner model, storage for variants, cost ledger.

**Release gate:** a campaign with distinct variants, quality reports, claims review and human approval.

### Phase 4 — AI presenters, advanced voice and AI video generation

**Goal:** add generated scenes, presenters and advanced narration without losing truthfulness.

**Scope:**

- GPU provider adapter and queue.
- Wan2.1 1.3B and/or CogVideoX-2B experiments.
- Image generation with FLUX.1 schnell or an approved conditional model.
- Presenter/lip-sync research with consent and disclosure.
- Advanced multilingual voice with per-voice licence audit.
- Generated-scene provenance and labels.

**Features:** M-03, F-03, F-06 (advanced), F-10 (synthetic-media checks), F-15 (partial localization).

**Infrastructure:** on-demand GPU worker, model weight storage, hard cost cap.

**Release gate:** accepted-output benchmark, licence review, consent policy, synthetic disclosure, cost per accepted clip, human review.

### Phase 5 — global localization, performance learning and campaign automation

**Goal:** serve international sellers without inventing language, currency or performance claims.

**Scope:**

- Validated ASR/TTS/translation pairs by language tier.
- Localized captions, voice, cultural review and platform formats.
- Currency display with a recorded source; no charge without payment approval.
- Performance learning from seller-supplied or aggregated data.
- Campaign automation that still requires human approval and spend limits.
- Accessibility and mobile validation across target markets.

**Features:** F-15, F-14, F-07 (full), F-09 (automation), F-04 (localized variants).

**Infrastructure:** regional storage/CDN, language model packages, analytics privacy controls.

**Release gate:** a language is advertised only after its full pipeline is tested; performance claims are evidence-based; no covert tracking; payment remains separate.

---

## Phase dependency map

```
Phase 0 (docs/research)
  -> Phase 1 (real video, CPU)
       -> Phase 2 (photo / hybrid, CPU or small GPU)
            -> Phase 3 (director / campaigns / QC, CPU + optional planner)
                 -> Phase 4 (presenters / advanced voice / AI generation, GPU)
                      -> Phase 5 (localization / learning / automation)
```

Phase 4 can be researched in parallel, but it cannot be sold before Phase 1–3 truthfulness and review controls exist.

---

## Feature-to-phase traceability

| Feature | Phase |
|---|---|
| F-01 Real Product Demonstration Editor | 1 |
| F-02 AI Advertising Director | 3 |
| F-03 AI Presenter and Spokesperson Studio | 4 |
| F-04 Multiple Advertisement Versions | 3 |
| F-05 Smart Video Combination | 1–3 |
| F-06 AI Voice and Language Studio | 1 and 4 |
| F-07 Automatic Advertising Adaptation | 3 and 5 |
| F-08 AI Product Photography Studio | 2 |
| F-09 AI Advertising Campaign Manager | 3 |
| F-10 Advertising Quality Inspector | 3 |
| F-11 AI Customer Psychology Assistant | 3 |
| F-12 One-Click Advertisement Creation | 3 |
| F-13 Real Customer Testimonial Studio | 2–3 |
| F-14 Advertisement Performance Learning | 5 |
| F-15 Global Advertisement Localization | 5 |

---

## GOLDEN DIGITAL integration — separate decision

This remains a separate founder decision and is not part of the advertising-production phases:

- Approved link or embed between the two applications.
- Optional shared identity.
- Optional shared credits and billing.
- Shared brand and campaign handoff.
- No shared secrets in the browser.
- No merge of the two repositories without a separate founder decision.

The original GOLDEN DIGITAL repository must remain untouched by this project's work.

---

## Gates and approvals

| Gate | Required evidence |
|---|---|
| Start a phase | Founder approval and a written scope |
| Add a model | Code/weight licence record, commercial status, hardware benchmark |
| Add a paid provider | Founder-approved cap, server-side key, cost estimate, failure test |
| Add accounts | Privacy notice, consent, deletion, tenant isolation |
| Add payments | Pricing, credit definition, provider, refund policy, compliance review |
| Public release | Test evidence, security review, truthfulness review, founder approval |

## Permanent constraints

- The browser never holds a paid API key.
- No price or subscription is invented.
- No feature is advertised as operational before it is tested.
- No deployment, push, merge or paid activation without explicit approval.
- Original footage is preserved; edits are non-destructive.
- No invented product demonstration, testimonial, result or claim.
- The existing browser-only application and its 110 non-browser checks remain working.
