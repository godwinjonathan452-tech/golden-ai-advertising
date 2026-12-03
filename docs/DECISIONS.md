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

## Not decided by an agent

Agents may prepare options and evidence. They may not set prices, approve spending, activate paid services, change repository visibility, merge repositories or deploy the public site.
