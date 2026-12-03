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
