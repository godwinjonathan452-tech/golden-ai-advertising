# GOLDEN DIGITAL integration

## 1. Current relationship

GOLDEN AI Advertising Studio is a separate application. It is not a page inside the GOLDEN DIGITAL website and it does not share a deployment, repository, database or secret.

The homepage credits GOLDEN DIGITAL as the parent product. That credit is branding only; it does not create a technical dependency.

## 2. Integration options for a later decision

| Option | What it means | Risk |
|---|---|---|
| Link | GOLDEN DIGITAL links to the studio | Low; no shared code |
| Embed | GOLDEN DIGITAL embeds a studio page in an iframe | Medium; frame policy, responsive layout and consent |
| Shared identity | A user signs in once across both products | High; auth, privacy and session design |
| Shared credits | One balance across both products | High; server ledger and reconciliation |
| Module reuse | A host imports selected `studio-*` modules | Medium; versioning and CSP |
| Repository merge | One monorepo | High; separate approval required |

No option is implemented.

## 3. Integration descriptor

`site/integration.js` exposes a frozen object:

```js
window.GOLDEN_ADVERTISING_INTEGRATION = {
  product: "GOLDEN AI ADVERTISING STUDIO",
  version: "1.2.0",
  mode: "standalone-local",
  storage: "localStorage",
  auth: { status: "not-connected" },
  credits: { status: "not-connected", freeUses: "not-active" },
  payments: { status: "not-connected" },
  ai: { text: "not-connected", image: "not-connected", video: "not-connected", voice: "not-connected" },
  marketplace: { status: "draft-only" },
  goldenDigital: { status: "separate-repository", merge: "not-approved" }
};
```

A host must treat this as a status report, not as proof that a service is available.

## 4. Safe integration sequence

1. Founder chooses link, embed or shared identity.
2. Record the decision and privacy impact.
3. Add the integration adapter outside the studio engine.
4. Keep provider keys and payment secrets on a server.
5. Test both products independently.
6. Deploy only after a separate approval.

## 5. Non-negotiables

- No shared paid key in either browser.
- No silent account creation.
- No shared credit balance without a server ledger.
- No merge of the repositories without a separate founder decision.
- No claim that the products are integrated while they are separate.
