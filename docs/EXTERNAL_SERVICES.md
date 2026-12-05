# External services

No external paid service is connected. This document defines the integration architecture and the approval gates.

## 1. Current integrations

| Service | State | Evidence |
|---|---|---|
| Google Fonts | Active, free | CSS import and CSP allow `fonts.googleapis.com` / `fonts.gstatic.com` |
| Browser speech synthesis | Active, device-provided | `window.speechSynthesis`; no neural provider |
| Browser `MediaRecorder` | Active, device-provided | WebM export where supported |
| Paid AI text | Not connected | No endpoint or key in the application |
| Paid AI image | Not connected | No endpoint or key |
| Paid AI video | Not connected | No endpoint or key |
| Neural voice | Not connected | No endpoint or key |
| Licensed music | Not connected | User upload or generated tone only |
| Accounts | Not connected | No auth client |
| Payments | Not connected | No checkout client |
| Marketplace | Not connected | Local draft only |

## 2. Required architecture for any paid provider

```
Browser
  └─ approved job request
       └─ application server
            ├─ authenticated user check
            ├─ credit or entitlement check
            ├─ rate limit and abuse check
            ├─ provider key (server-side only)
            ├─ cost cap and audit log
            └─ provider API
                 └─ result stored or returned
```

The browser must never hold a paid key. A static page cannot safely hide one.

## 3. Candidate categories

These are categories, not selected vendors.

| Category | Needed for | Decision required |
|---|---|---|
| Text model | AI copy and strategy | Provider, cost, moderation |
| Image model | AI product scenes and backgrounds | Provider, cost, rights |
| Image-to-video model | Product showcase video | Provider, cost, duration |
| Text-to-video model | Cinematic scenes | Provider, cost, moderation |
| Presenter/model model | Realistic presenters and virtual models | Provider, consent, likeness rights |
| Neural voice | Professional narration | Provider, language coverage, consent |
| Lip synchronisation | Presenter speech alignment | Provider, accuracy, cost |
| Music library | Licensed background music | Licence scope, territories, cost |
| Payment provider | Checkout and subscriptions | Provider, fees, compliance |
| Authentication | Accounts and sessions | Provider, privacy, data residency |

## 4. Approval gates

Before any paid service is activated:

1. Record the founder decision in `docs/DECISIONS.md`.
2. Define the unit of sale and the price.
3. Set a monthly cost cap.
4. Approve the provider and its terms.
5. Approve the privacy and consent wording.
6. Add server-side key storage and a proxy.
7. Add rate limits, abuse controls and audit logs.
8. Test failure, timeout and refund states.
9. Label the feature accurately in the interface.

Until all nine are complete, the feature remains **not connected**.

## 5. Cost discipline

- No paid dependency is added for tests or static checks.
- The current application uses only browser APIs and free Google Fonts.
- Any future paid provider must have a hard budget, a per-user cap and an operator-visible usage record.

## 6. Expanded production categories

The approved expansion adds these adapter categories. They remain unconnected:

| Adapter category | Purpose | Candidate research |
|---|---|---|
| Speech-to-text | Real demonstration captions | faster-whisper / Whisper |
| Text-to-speech | Commercial narration | Kokoro, Piper |
| Translation | Localized captions and scripts | OPUS-MT, audited Argos packages |
| Segmentation | Product cut-out | BiRefNet, SAM 2 |
| Image generation | Product scenes / backgrounds | FLUX.1 schnell, SDXL, SD 3.5 |
| Video generation | New advertising scenes | Wan2.1, CogVideoX |
| Presenter / lip-sync | Synthetic spokesperson | MuseTalk, LatentSync (research only) |
| LLM planning | Advertising director | Not selected |
| Music | Licensed background track | Not selected |

Code and model-weight licences, commercial restrictions and hardware are recorded in [`TECHNOLOGY_AND_LICENSES.md`](TECHNOLOGY_AND_LICENSES.md). No candidate is approved, purchased or connected by this research.

## 7. Provider selection rule

A provider may be proposed only after:

1. The code licence and weight licence are checked from an official source.
2. The commercial-use status is recorded.
3. The hardware and cost are benchmarked.
4. The data-retention and training-use terms are reviewed.
5. The founder approves a cap and a provider.
6. The adapter is tested with a failure path and a cancellation path.

Until then, the category is **not connected**.

## 8. Phase 1 platform services — candidates, not connected

The real-video pilot needs platform services, not only AI providers. None is purchased, activated or connected.

| Category | Candidate | Status | Boundary |
|---|---|---|---|
| Hosting | Local-first development | **Founder-approved; no provider selected** | A-024: production hosting and region deferred; no paid hosting approved |
| Free staging | Oracle Cloud Always Free | **Future evaluation only; not approved** | A-025: do not create an account or activate Oracle; staging may be evaluated later with separate approval |
| Object storage | SeaweedFS | **Approved for local/self-hosted development; not activated** | A-029: private S3-compatible gateway; presigned upload/download; no deployment yet |
| Object storage | Cloudflare R2 | **Future managed option; not approved for activation** | A-029: requires separate founder authorisation; no account or bucket; 10 GB-month free, no egress fees, paid beyond |
| Auth | Supabase Auth (GoTrue) | **Approved provider; Free plan; not activated** | A-028: local self-hosted GoTrue; hosted Free plan not created; no paid auth service |
| Auth alternative | FastAPI-Users | **Not selected; fallback only** | MIT; only if a future founder decision changes the provider |
| Queue | Celery + RabbitMQ | **Recommended; not activated** | Durable jobs, retries, dead letters |
| Reverse proxy | Caddy | **Recommended; not activated** | TLS and routing |
| Email | Mailpit (local capture) | **Approved for local development only; hosted provider not selected** | A-043: no real emails; hosted email disabled and unconfigured; any hosted provider requires separate founder approval |

The full contract is in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md). Supabase Auth is approved by A-028; the hosted Free plan is not activated. SeaweedFS is approved for local/self-hosted development and R2 is a future option under A-029; neither is activated. Hosting remains subject to founder approval in [`DECISIONS.md`](DECISIONS.md).
