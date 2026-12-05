# Features

Status legend:

- **Working** — implemented and exercised by a test or browser check.
- **Working, limited** — implemented with a known constraint stated in the interface.
- **Prepared** — data, interface or architecture exists, but the external service is not connected.
- **Not built** — no implementation.

## Application shell — v1.2.1

| Feature | Status | Notes |
|---|---|---|
| Independent homepage | Working | Product positioning, 12 departments, honest capability section |
| Dashboard | Working | Reads local draft, brand and learning records |
| Navigation | Working | Mobile menu, relative links, cross-page links |
| Branding | Working | GOLDEN AI ADVERTISING STUDIO identity; GOLDEN DIGITAL credited as parent |
| Integration descriptor | Working | `site/integration.js`, read-only, no network |
| Department deep links | Working | Each homepage card opens the matching department in the studio |
| Responsive navigation | Working | Mobile menu covers 880px and below; 768px, 851px, 880px and 881px verified |
| Mobile touch targets | Working, improved | Primary controls aim for 44px; compact secondary controls use expanded hit areas |
| Manual Pages workflow | Prepared | Publishes `./site`; not run |

## Advertising engine — inherited v1.1

| Feature | Status | Notes |
|---|---|---|
| 12 departments | Working | Fashion, Food, Beauty, Technology, Automotive, Real Estate, Luxury, Business, Entertainment, Travel, Education, Healthcare |
| Poster formats | Working | 4:5, 1:1, 9:16, 16:9 |
| Poster templates | Working | 5 templates |
| Poster PNG export | Working | Browser download |
| Product photo upload | Working | Local file validation; image stays in browser |
| Image enhancement | Working | Brightness, contrast, saturation |
| Background removal | Working, limited | Plain-background heuristic; not AI segmentation |
| Background replacement | Working, limited | Gradient, solid and image backgrounds |
| Headlines and descriptions | Working | Rule-based |
| Commercial scripts | Working | Rule-based, 5-scene structure |
| Calls to action | Working | Department-aware |
| Campaign variations | Working | Deterministic variations |
| Copy campaign file | Working | Text download |
| Campaign JSON | Working | Download |
| Creative Director | Working, rule-based | Concepts, audience, strategy, CTA and alternatives |
| GOLDEN Intelligence | Working, rule-based | Product brief, workforce, market, competitor, quality, sales, coach, protection |
| Brand Memory | Working, local | Browser storage |
| Local drafts | Working, local | Browser storage |
| Learning loop | Working, local | Ratings influence template choice locally |
| One-Click Campaign | Working | Combines copy, poster and review |
| Marketplace draft | Working, local | Draft only; no submission |
| Low-Data Mode | Working | Reduces motion and some preview work |
| International currencies | Working, display only | No conversion or charge |
| 16 voice languages | Prepared | Browser speech synthesis; availability depends on device |
| Male/female voice selection | Not built | No gender selector exists. Only device voices are exposed; a neural provider and consent policy are required. |
| Background music upload | Working, local | User-supplied file |
| Generated tone bed | Working | Browser oscillator, not licensed music |
| Sound effects | Working | Generated tones |
| Subtitles | Working | SRT export |
| Voice-over preview | Working, limited | Browser speech synthesis only |
| Video scenes | Working | 5-scene plan |
| Video environments | Working | 5 environments |
| Camera movement | Working | Auto plus 5 manual moves |
| Lighting and motion graphics | Working | Canvas effects |
| WebM video export | Working, desktop-first | `MediaRecorder` support varies by browser |
| WebM duration metadata | Working, limited | Duration is patched for player compatibility; seeking remains browser-dependent |
| Real Product Demonstration Editor (local milestones 1–3A) | Working, limited | Up to 6 clips; per-clip trim and order; sequence preview; sequence and single-clip edit-plan JSON; one local WebM render with source audio or mute; originals unchanged; no FFmpeg, MP4, ASR or transitions |
| Local trimmed WebM render | Working, limited | Browser `MediaRecorder`; 100 MB per clip, 60-second per-clip range, 6 clips, 180 seconds total, 300 MB aggregate source, 1280 px longest edge, 30 fps; single-clip and multi-clip downloads verified in a real browser; desktop-first; no server renderer |
| Vertical, square, horizontal video | Working | 720×1280, 720×720, 1280×720 |

## Not connected or not built

| Feature | Status | Requirement |
|---|---|---|
| Paid AI text generation | Not built | Provider, server-side key proxy, cost approval |
| Paid AI image generation | Not built | Provider, moderation, cost approval |
| AI text-to-video | Not built | Provider, job queue, storage, cost approval |
| AI image-to-video | Not built | Provider, job queue, storage, cost approval |
| Cinematic multi-scene generation | Not built | Provider and timeline architecture |
| Realistic AI presenters | Not built | Provider and consent policy |
| Virtual models | Not built | Provider and usage rights |
| Consistent characters | Not built | Provider and identity controls |
| Neural male/female voices | Not built | Voice provider and consent policy |
| Voice-over embedded in video | Not built | Audio mixing and rendering pipeline |
| Lip synchronisation | Not built | Provider and alignment pipeline |
| Licensed music library | Not built | Licensing and payment |
| Advanced multi-clip timeline | Partially built | Ordered multi-clip selection, per-clip trims and sequential WebM render work; transitions, overlays, per-clip audio mixing and multi-scene generated output are not built |
| Accounts and sign-in | Not built | Auth provider and privacy policy |
| Cloud storage | Not built | Backend and data residency decision |
| GOLDEN Credits | Not built | Server-side ledger and transaction policy |
| Five free AI uses | Prepared | Eligibility and abuse controls required |
| Pay-per-advertisement | Prepared | Pricing and payment provider |
| Subscriptions | Prepared | Pricing, billing, cancellation and refund policy |
| Payment checkout | Not built | Provider, compliance and founder approval |
| Marketplace submission | Not built | Marketplace API and review policy |
| Automatic social publishing | Not built | Platform APIs and OAuth |

## Honesty rules

- A control may exist in the interface while its external service is not connected.
- The interface must say “not connected” in that case.
- No test may claim an external AI result was verified when only a rule-based result was produced.
- Every advertisement must be reviewed by a human before publishing.

---

## Approved expansion — production methods

The founder approved the following scope for architecture and later implementation. None of these methods is operational beyond the existing local browser tools.

Status legend for this section:

- **Existing, limited** — a related browser capability exists.
- **Approved, not built** — no production implementation.
- **Research** — provider research only.

| ID | Production method | Status | Current relationship | Target phase |
|---|---|---|---|---|
| M-01 | Photo-to-video | Approved, not built | Current photos become posters and canvas video scenes; no photo-to-video export | 2 |
| M-02 | Real video-to-advertisement | Approved, partially built | A local editor orders up to six seller clips, trims each one and renders one sequential WebM with optional source audio. MP4, transitions, captions, voice-over mixing and backend export are not built | 1 |
| M-03 | AI video generation | Approved, not built | No generative model connected | 4 |
| M-04 | Hybrid advertisement | Approved, not built | No real-footage + generated-scene timeline | 2–4 |

---

## Complete approved feature register — 15 features

| ID | Feature | Approved scope | Status | Phase | Dependency |
|---|---|---|---|---|---|
| F-01 | Real Product Demonstration Editor | Upload or record real product footage; analyse, propose cuts, remove pauses/mistakes, improve audio, caption, narrate, export; preserve original | **Browser milestones 1–3A working, limited: up to six clips, per-clip trims, reorder, sequence preview, edit plans and one sequential WebM render with source audio or mute; ASR, FFmpeg, MP4, transitions and backend not built** | 1 | CPU backend, FFmpeg, ASR |
| F-02 | AI Advertising Director | Analyse the product, recommend audience, style, strategy, concepts, headlines, scripts, CTAs and alternatives | **Rule-based Creative Director exists; advanced AI director approved, not built** | 3 | Planner adapter, evidence rules |
| F-03 | AI Presenter and Spokesperson Studio | Choose or create a presenter, script, voice, lip-sync and disclosure | **Approved, not built** | 4 | GPU, consent, presenter licence |
| F-04 | Multiple Advertisement Versions | Generate several distinct approved versions and rank them | **Deterministic variations exist; campaign-grade versions not built** | 3 | Director, EDL, quality |
| F-05 | Smart Video Combination | Combine clips, shots, transitions, voice and music into a coherent edit | **Five-scene canvas plan and ordered multi-clip sequential WebM render exist; transitions, voice/music mixing and multi-scene generated output not built** | 1–3 | EDL, renderer |
| F-06 | AI Voice and Language Studio | Male/female voices, commercial narration, multiple languages, sync, subtitles | **Browser preview exists; server voice/translation not built** | 1 and 4 | TTS, ASR, translation, mixing |
| F-07 | Automatic Advertising Adaptation | Adapt length, ratio, safe areas, captions and CTA per platform | **Static four-format plan exists; automated video adaptation not built** | 3 and 5 | Renderer, platform profiles |
| F-08 | AI Product Photography Studio | Product cut-out, background replacement, lighting/scene composition, consistency | **Heuristic background removal exists; AI photography not built** | 2 | Segmentation, compositor |
| F-09 | AI Advertising Campaign Manager | Brief, product, audience, channel plan, asset variants, approvals and exports | **Local draft/autopilot exists; campaign manager not built** | 3 | Accounts, projects, director |
| F-10 | Advertising Quality Inspector | Technical, caption, claim, brand, rights, consent and policy checks | **Rule-based quality judge exists; media inspector not built** | 3 | Media validation, policy rules |
| F-11 | AI Customer Psychology Assistant | Audience hypotheses, benefit framing and message testing | **Approved, not built** | 3 | Evidence rules, review |
| F-12 | One-Click Advertisement Creation | Run a guided campaign flow from product evidence to reviewable outputs | **One-Click Campaign exists for posters; video one-click not built** | 3 | Director, renderer, approvals |
| F-13 | Real Customer Testimonial Studio | Capture a real customer testimonial with consent, verification and disclosure | **Approved, not built** | 2–3 | Consent, recording, editor |
| F-14 | Advertisement Performance Learning | Learn from approved, aggregated campaign outcomes | **Local star ratings exist; performance learning not built** | 5 | Analytics import, privacy model |
| F-15 | Global Advertisement Localization | Language, culture, format, currency display and local review | **Static market/language data exists; validated localization not built** | 5 | ASR/TTS/translation coverage |

### Feature notes

- **F-01** is the first implementation milestone. It must not be described as AI video generation; it is assisted editing of the seller's real footage. Its Phase 1 API, storage, EDL, export and acceptance contract is in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md). Browser milestones 1–3A now implement local upload, preview, metadata validation, up to six ordered clips with per-clip trims, sequence preview and a sequential WebM render with optional source audio; the backend pipeline, transitions and MP4 export have not started.
- **F-02** keeps the existing rule-based director. The advanced director may use an LLM for planning, but facts and claims still require human review.
- **F-03** is not approved for production until consent, likeness, disclosure and model-licence review are complete.
- **F-04** must not flood the seller with near-identical variants. Each variant needs a stated reason.
- **F-05** must preserve the truthfulness of the original demonstration.
- **F-06** must distinguish browser device voices from server narration, and must not claim every language works. The Phase 1 narration modes, male/female coverage rules, consent, audio-quality checks and fallback are in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) §9.4.
- **F-07** must respect platform safe zones and caption lengths.
- **F-08** must not invent product details or alter the product's appearance deceptively.
- **F-09** must not schedule or spend on ads automatically.
- **F-10** is an inspector, not a legal guarantee.
- **F-11** must not infer protected characteristics or manipulate vulnerable audiences.
- **F-12** always includes review gates; "one-click" does not mean automatic publishing.
- **F-13** must use real, consenting customers. Synthetic testimonials are prohibited.
- **F-14** must use aggregated or seller-supplied data; no covert tracking.
- **F-15** must not advertise a language until its full pipeline is tested.

---

## AI Production Director

The director is an orchestration capability that coordinates the specialist features above. It is **approved, not built**.

| Director capability | Coordinates | Phase |
|---|---|---|
| Production method selection | M-01 to M-04 | 2–4 |
| Brief and fact extraction | F-02, F-09, F-11 | 3 |
| Shot and cut planning | F-01, F-05 | 1–3 |
| Voice and caption plan | F-06, F-07 | 1–5 |
| Product photography plan | F-08 | 2 |
| Presenter plan | F-03 | 4 |
| Variant plan | F-04, F-12 | 3 |
| Quality plan | F-10 | 3 |
| Localization plan | F-15 | 5 |
| Learning plan | F-14 | 5 |

The director may not publish, spend, merge, suspend users or approve its own output. See [`AI_PRODUCTION_DIRECTOR.md`](AI_PRODUCTION_DIRECTOR.md).

---

## Truthfulness rules for real demonstrations

1. Preserve the original uploaded or recorded footage.
2. Do not invent product actions, demonstrations, results, testimonials, certifications or customer numbers.
3. Do not hide a material failure or condition with a cut.
4. Label generated scenes, synthetic voices and synthetic presenters.
5. Require consent for any real face, voice or testimonial.
6. Require a human review before an export is treated as publishable.
7. Keep a provenance record for every source and generated asset.
8. Do not turn a machine translation into a stronger claim.

---

## Status boundary

The existing v1.2.1 application remains **Working** as documented above. The expanded platform is **architecture and research only**. No backend, GPU model, presenter, translation service, paid provider, account or payment is operational.
