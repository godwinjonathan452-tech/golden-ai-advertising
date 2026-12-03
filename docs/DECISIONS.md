# Decisions

## Decided

| ID | Decision | Evidence |
|---|---|---|
| A-001 | GOLDEN AI Advertising Studio is a separate application from GOLDEN DIGITAL. | Founder instruction; this repository is independent. |
| A-002 | The application is local-first and has no paid API, account, credit or payment activation in v1.2. | Founder instruction; implementation and tests. |
| A-003 | The studio engine is inherited from source commit `551dd32` with a filtered history. | `docs/PROVENANCE.md` |
| A-004 | Browser storage uses the `goldenAdvertising` prefix. | `site/studio-app.js` and `site/shell.js` |
| A-005 | The public deployment publishes only `site/`. | `.github/workflows/pages.yml` |
| A-006 | Deployment is manual and must be approved by the founder. | Workflow has `workflow_dispatch` only. |
| A-007 | Plans are display-only until pricing and the definition of one AI use are recorded. | Homepage and studio plan section. |
| A-008 | No feature may be labelled operational unless it is implemented and tested. | `docs/FEATURES.md` |
| A-009 | The founder approved the expanded advertising-production scope on 2 Dec 2026: four production methods, 15 features, a coordinating AI Production Director, real video, voice, global adaptation and phased delivery. | Founder instruction; documented in `docs/FEATURES.md` and `docs/ROADMAP.md`. |
| A-010 | The expanded scope is **architecture and research only**. No engine implementation, merge, deployment, paid service or subscription is approved by this task. | Founder instruction; this documentation branch. |
| A-011 | Existing v1.2.1 functionality, files and 68 checks must be preserved. The expansion is additive and must not replace the current browser studio. | `docs/ARCHITECTURE.md`; regression suite. |
| A-012 | Real product footage is immutable and editing is non-destructive through a versioned EDL; every proposed edit and final export requires human review. | `docs/PRODUCTION_ENGINE.md`. |
| A-013 | Generated scenes, synthetic voices and presenters must be labelled; invented product demonstrations, testimonials, results and claims are prohibited. | `docs/FEATURES.md`; `docs/SECURITY.md`. |
| A-014 | Free/open-source and CPU-first components are preferred; GPU generation is optional and must have a hard cost cap. | `docs/TECHNOLOGY_AND_LICENSES.md`; `docs/INFRASTRUCTURE_AND_COST.md`. |

## Open — founder decision required

| ID | Question | Why it blocks work |
|---|---|---|
| O-001 | Should the repository remain public or become private? | Commercial source and future customer architecture are currently publicly readable. |
| O-002 | What is the definition of one AI use? | Required before credits or pay-per-advertisement can be priced. |
| O-003 | What are the prices for each plan and currency? | No price may be invented. |
| O-004 | Which payment provider, currencies and refund policy are approved? | Required before checkout. |
| O-005 | Is the five-free-AI-use offer approved, and what are the eligibility rules? | Required before any acquisition claim. |
| O-006 | Which AI providers are approved, and what is the monthly cost cap? | Required before any paid AI integration. |
| O-007 | Should GOLDEN DIGITAL link, embed or share identity with this application? | Required before integration work. |
| O-008 | When may the first push and public deployment happen? | No push or deploy has been performed. |
| O-009 | Where will the backend run, and in which data region? | Required before storing seller footage, faces or voices. |
| O-010 | Should the backend live in this repository or a separate private service repository? | Affects access control, deployment and commercial-source exposure. |
| O-011 | Which account provider is approved: Supabase Auth, Keycloak or another? | Required before accounts, team roles and tenant isolation. |
| O-012 | Which object-storage provider and retention policy are approved? | Required before video uploads and deletion. |
| O-013 | Which languages and voices are validated first? | A language must not be advertised before ASR, translation and TTS are tested. |
| O-014 | Is a synthetic presenter offered at all, and under what consent/disclosure policy? | Required before presenter research becomes a product. |
| O-015 | What is the H.264/AAC patent-licensing posture? | MP4 delivery may carry codec patent obligations separate from FFmpeg's copyright licence. |
| O-016 | What are the maximum upload size, duration and retention period? | Required before storage and abuse controls. |
| O-017 | What monthly GPU cap is approved for Phase 4 experiments? | Required before any GPU job can run. |

## Not decided by an agent

Agents may prepare options and evidence. They may not set prices, approve spending, activate paid services, change repository visibility, merge repositories or deploy the public site.
