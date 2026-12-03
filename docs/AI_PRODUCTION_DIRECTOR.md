# AI Production Director

**Status:** approved architecture; **not implemented**.
**Current substitute:** rule-based Creative Director and GOLDEN Intelligence in `site/studio-copy.js` and `site/studio-intel.js`.
**Purpose:** coordinate specialist advertising capabilities without hiding human approval, provider cost or factual risk.

---

## 1. What the director is

The AI Production Director is an orchestration layer, not a single model and not an autonomous publisher.

It turns a seller's product evidence and brief into a reviewable production plan, dispatches specialist tasks, assembles approved outputs and sends every deliverable through quality inspection and human approval.

It may use:

- deterministic rules for safety, format and cost;
- a planner model for strategy and shot suggestions;
- specialist models for speech, image, video, voice and translation;
- human reviewers for factual and brand decisions.

It may not:

- invent product demonstrations, testimonials, results or claims;
- publish, spend money or create a paid provider account;
- bypass the founder's approval gates;
- treat a generated scene as evidence of the real product.

The existing Creative Director remains a separate, deterministic feature. The Production Director does not replace it; the director may call it as one specialist.

---

## 2. Responsibilities

| Responsibility | Output |
|---|---|
| Understand the brief | Structured product, audience, market, objective and constraints |
| Select production method | M-01 photo-to-video, M-02 real video, M-03 AI generation, M-04 hybrid |
| Plan the campaign | Concepts, channel variants, scene plan, asset needs, approvals |
| Coordinate specialists | Editing, voice, subtitles, translation, presenters, generation, quality |
| Enforce truthfulness | Evidence links, claim checks, synthetic-scene labels, testimonial consent |
| Control cost | Estimate, cap, queue and record every paid unit |
| Assemble variants | Format-specific renders from approved EDLs |
| Inspect quality | Technical, editorial, brand, accessibility, safety and policy checks |
| Hand off | Review packet, exports, provenance record and disclosure metadata |

---

## 3. Production plan contract

The director emits a machine-readable plan before any expensive task runs.

```json
{
  "planVersion": "1.0",
  "projectId": "prj_...",
  "method": "M-02",
  "objective": "product demonstration",
  "product": {
    "name": "...",
    "category": "...",
    "verifiedFacts": [],
    "unverifiedClaims": []
  },
  "audience": {
    "description": "...",
    "market": "NG",
    "language": "en-NG"
  },
  "sources": [
    {"assetId": "ast_...", "kind": "real_video", "checksum": "sha256:..."}
  ],
  "deliverables": [
    {"format": "9:16", "durationMs": 30000, "channel": "social"}
  ],
  "specialists": [
    {"name": "editor", "task": "propose cuts", "provider": "local"},
    {"name": "captions", "task": "transcribe", "provider": "faster-whisper"},
    {"name": "voice", "task": "narrate", "provider": "kokoro"}
  ],
  "costEstimate": {
    "currency": "USD",
    "amount": 0,
    "basis": "local CPU pilot; no paid provider"
  },
  "approvalGates": [
    "cut_plan",
    "script",
    "voice",
    "final_render"
  ],
  "provenance": {
    "realFootage": true,
    "generatedScenes": false,
    "syntheticVoice": false
  }
}
```

The plan is a proposal. A seller must approve the gates relevant to the work. A plan cannot contain a paid task whose cost is not shown.

---

## 4. Orchestration state machine

```
INTAKE
  -> BRIEF
  -> SOURCE_ASSESSMENT
  -> STRATEGY
  -> SPECIALIST_PLAN
  -> HUMAN_REVIEW (brief / cuts / script)
  -> PRODUCTION
  -> ASSEMBLY
  -> QUALITY_INSPECTION
  -> HUMAN_REVIEW (final variants)
  -> APPROVED_FOR_EXPORT
  -> EXPORT_READY
```

Failure states:

```
BLOCKED_MISSING_EVIDENCE
BLOCKED_RIGHTS
BLOCKED_CONSENT
BLOCKED_COST_CAP
FAILED_TECHNICAL
FAILED_PROVIDER
CANCELLED
```

The director may retry a technical step with the same idempotency key. It may not silently retry a paid step at a higher cost.

---

## 5. Specialist roster

The following 15 approved features are the product scope. The director coordinates them but does not claim that all are built.

| ID | Feature | Director role | Phase | Current state |
|---|---|---|---|---|
| F-01 | Real Product Demonstration Editor | Plan cuts from real footage; preserve evidence | 1 | Approved, not built |
| F-02 | AI Advertising Director | Strategy, concepts, audience, scripts, variants | 3 | Rule-based Creative Director exists; advanced AI director not built |
| F-03 | AI Presenter and Spokesperson Studio | Cast, script, consent, lip-sync, disclosure | 4 | Approved, not built |
| F-04 | Multiple Advertisement Versions | Generate and compare approved variants | 3 | Deterministic variations exist; campaign-grade versions not built |
| F-05 | Smart Video Combination | Select clips, shots, transitions and sequence | 1–3 | Five-scene canvas plan exists; real-footage combination not built |
| F-06 | AI Voice and Language Studio | ASR, TTS, languages, narration, sync | 1 and 4 | Browser preview exists; server voice not built |
| F-07 | Automatic Advertising Adaptation | Reformat safe areas, length, captions per platform | 3 and 5 | Four-format poster plan exists; automated video adaptation not built |
| F-08 | AI Product Photography Studio | Background removal, scene, lighting, product consistency | 2 | Heuristic background removal exists; AI photography not built |
| F-09 | AI Advertising Campaign Manager | Brief, assets, variants, approvals, schedules | 3 | Local draft/autopilot exists; campaign manager not built |
| F-10 | Advertising Quality Inspector | Technical, claim, brand, consent and policy checks | 3 | Rule-based judge exists; media inspector not built |
| F-11 | AI Customer Psychology Assistant | Audience hypotheses and message testing | 3 | Approved, not built |
| F-12 | One-Click Advertisement Creation | Run approved template flow with review gates | 3 | One-Click Campaign exists for posters; video one-click not built |
| F-13 | Real Customer Testimonial Studio | Consent, capture, verification, edit, disclose | 2–3 | Approved, not built |
| F-14 | Advertisement Performance Learning | Learn from approved, aggregated outcomes | 5 | Local star ratings exist; performance learning not built |
| F-15 | Global Advertisement Localization | Language, culture, format, currency display | 5 | Static market/language data exists; validated localization not built |

The same table appears in [`FEATURES.md`](FEATURES.md). Keep both in sync when a status changes.

---

## 6. Specialist capabilities

### 6.1 Advertising strategy and copy

- Analyse the seller's supplied facts and product category.
- Propose audiences, benefits, concepts, headlines, CTAs and scripts.
- Separate facts from hypotheses.
- Run the claim scanner and require human review.
- Never fabricate reviews, awards, certifications, medical outcomes or sales numbers.

### 6.2 Editing direction

- Read the source analysis and propose an EDL.
- Explain every cut in plain language.
- Preserve material actions and conditions.
- Offer alternative cuts rather than one hidden edit.
- Let the seller compare original and proposed.

### 6.3 Voice direction

- Choose only voices whose licence and language are recorded.
- Generate a pronunciation list for brand and product names.
- Align narration to the approved script.
- Flag words that need human pronunciation review.
- Preserve a silent or original-audio option.

### 6.4 Subtitles and translation

- Generate timed captions from the approved audio.
- Keep caption text under reading-speed limits.
- Mark machine translation and provide the source language.
- Require human review for regulated or high-risk categories.
- Never translate a claim into a stronger claim.

### 6.5 Presenter direction

- Require consent and identity verification before any face or voice use.
- Keep a presenter identity record with permitted uses and expiry.
- Add synthetic-media disclosure.
- Never use a real person's likeness to endorse a product without documented permission.
- Provide a no-presenter fallback.

### 6.6 Video generation

- Use generated scenes only where the plan says they are illustrative.
- Keep generated assets separate from real product evidence.
- Label them in the project and in the disclosure metadata.
- Do not generate a product demonstration that did not happen.

### 6.7 Quality inspection

- Technical: duration, codec, resolution, frame count, audio, loudness, black frames.
- Editorial: caption accuracy, readable text, safe areas, brand consistency.
- Truthfulness: claims, testimonials, before/after, product behaviour, price.
- Rights: music, footage, faces, voices, logos, locations.
- Accessibility: captions, contrast, flashing, audio description where required.
- Policy: prohibited categories, platform rules, synthetic-media disclosure.

The inspector may block an export, but a human makes the final publication decision.

### 6.8 Campaign management

The campaign manager holds:

- the brief, objective, audience and market;
- approved product facts and evidence;
- channel plan and format list;
- variants with their objective and EDL version;
- approval state per variant;
- export hashes and delivery record;
- cost records for any paid generation.

It does not connect to an ad account, set a budget or publish. Automatic spend is a separate founder decision and is not part of this architecture.

### 6.9 Performance learning

The learning loop may use:

- seller-entered ratings (already local in v1.2.1);
- seller-supplied campaign results;
- aggregated, de-identified platform metrics after an approved integration.

It must not:

- covertly track users;
- infer protected characteristics;
- attribute causality from a small sample;
- use a customer's private data to train a public model without consent.

### 6.10 Localization

Localization is a coordinated specialist task, not a text replacement:

- source language identification;
- machine translation with a recorded model and confidence;
- cultural and regulatory review;
- voice and caption timing;
- format and safe-area adaptation;
- human approval for each language.

A language remains unadvertised until the full pipeline is tested.

### 6.11 Customer psychology

The assistant may help the seller articulate:

- the practical problem the product solves;
- the evidence the seller can substantiate;
- objections and fair answers;
- message order and clarity.

It may not:

- infer or target protected characteristics;
- exploit fear, insecurity or vulnerability;
- invent urgency, scarcity or social proof;
- create a dark pattern or a deceptive before/after;
- claim a psychological effect that has not been tested.

---

## 7. Human approval gates

| Gate | What the human sees | What is blocked until approval |
|---|---|---|
| Brief and facts | Product facts, claims, audience, objective | Strategy and script |
| Cut plan | Original vs proposed cuts, reasons, duration | Render |
| Script and voice | Script, voice sample, pronunciation notes | Narration render |
| Generated scenes | Prompt, model, source image, generated clip, label | Insertion into timeline |
| Presenter | Identity, consent, disclosure, sample | Presenter render |
| Final variants | Every format, captions, audio, quality report | Download / publish handoff |

A gate may be skipped only for a preview that is clearly labelled preview and cannot be downloaded as a final deliverable.

---

## 8. Provider adapter contract

Every specialist provider implements the same boundary:

```ts
interface ProviderAdapter {
  id: string;
  capability: "asr" | "tts" | "translation" | "segmentation" |
              "image" | "video" | "presenter" | "llm" | "music";
  version: string;
  licence: {
    code: string;
    weights: string | null;
    commercialUse: "cleared" | "restricted" | "unverified";
    notes: string;
  };
  healthCheck(): Promise<{ ok: boolean; detail?: string }>;
  estimate(input: JobInput): Promise<CostEstimate>;
  run(input: JobInput, signal: AbortSignal): Promise<JobOutput>;
  cancel(jobId: string): Promise<void>;
}
```

Rules:

- Keys stay on the server; the browser receives only job IDs and signed asset URLs.
- Every adapter declares code and weight licences and a commercial-use status.
- `unverified` may be used for research, never for a paid production path.
- A provider can be replaced without changing the director's plan format.
- The provider's output includes model identifier, version, seed where available and cost.
- A failed paid provider does not silently fall back to a more expensive one.

---

## 9. Cost and permissions

- The director estimates cost before a paid task.
- The founder sets a monthly cap and per-job cap.
- A job that exceeds the cap returns `BLOCKED_COST_CAP`.
- The browser never holds a paid provider key.
- Users see a plain-language estimate before approving a paid generation.
- Local CPU work is recorded but may be free to the user.
- Credit and subscription activation remain founder decisions. See [`COMMERCIAL_FOUNDATION.md`](COMMERCIAL_FOUNDATION.md).

---

## 10. Data and audit record

For every production project, record:

- seller / workspace ID and consent state;
- source checksums and retention dates;
- brief and approved facts;
- EDL versions and approvals;
- model / provider IDs and versions;
- prompts and negative prompts for generated assets;
- voice, presenter and music licences;
- cost records;
- quality inspection results;
- export hashes and download audit.

This record is the basis for dispute handling, deletion and truthfulness review.

---

## 11. Phase mapping

| Phase | Director maturity |
|---|---|
| 1 | Deterministic plan for real video: cuts, captions, voice, export; no LLM required |
| 2 | Photo and hybrid source planning; background and product photography |
| 3 | AI strategy, campaign manager, multiple versions, quality inspector |
| 4 | Presenter casting, advanced voice, AI video generation with GPU adapters |
| 5 | Localization, performance learning, advanced campaign automation |

Each phase must expose its capabilities honestly in the interface. A director that can plan a task is not the same as a system that can execute it.

---

## 12. Non-negotiable boundaries

1. No invented product demonstration.
2. No fake testimonial or synthetic customer.
3. No presenter without consent and disclosure.
4. No paid provider without a recorded cap and approval.
5. No automatic publishing or ad spend.
6. No claim that an unbuilt specialist is operational.
7. No removal of the current browser-only workflows.
