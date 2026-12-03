# Commercial foundation

This document prepares the business model without activating it.

## 1. Current position

- The application is free to use in this local build.
- No account is required.
- No price is set.
- No checkout exists.
- No subscription exists.
- No GOLDEN Credit balance exists.
- No paid AI service is connected.
- The five-free-AI-use offer is **not active**.

## 2. Planned offers

| Offer | Intended use | Status |
|---|---|---|
| Free Preview | Try the studio and download local outputs | Active in this build |
| Pay per advertisement | One campaign for an occasional advertiser | Prepared, not active |
| Basic | Single brand or shop with a monthly allowance | Prepared, not active |
| Professional | Freelancers and growing brands with more variations | Prepared, not active |
| Business | Teams, shared brand assets and review | Prepared, not active |
| Agency | Multiple client workspaces and bulk production | Prepared, not active |

No price is assigned. A price may only be set by the founder in a recorded decision.

## 3. GOLDEN Credits

The intended unit is a server-side credit ledger, not a browser value.

A future ledger needs:

- Account identifier.
- Credit balance.
- Transaction type: grant, purchase, spend, refund, expiry.
- Reference to the advertisement or AI job.
- Timestamp and idempotency key.
- Operator-visible audit trail.
- A rule for what one credit buys.

The definition of one AI use is an open founder decision. Until it is recorded, no credit price or allowance can be published.

## 4. Five free AI uses

The planned acquisition offer is five free AI uses for eligible new accounts.

It requires:

- Verified account creation.
- One grant per person or organisation.
- Abuse and duplicate-account controls.
- A clear expiry rule.
- A clear definition of “AI use”.
- A server-side ledger.
- A statement that it does not apply to local rule-based generation.

It is not implemented and must not be advertised as available.

## 5. Currencies

The studio already contains display currencies including NGN, USD, GBP and EUR.

A currency selector is **display only**. It does not convert money, calculate tax, create a charge or guarantee a local price.

A future payment integration needs:

- A base pricing currency.
- A recorded exchange-rate source.
- Rounding and tax rules.
- A settlement currency.
- Refund and chargeback handling.
- A clear statement of which currencies are actually chargeable.

## 6. Payment adapter boundary

```
Checkout UI (future)
  └─ application server
       ├─ create transaction
       ├─ verify provider webhook
       ├─ credit ledger entry
       ├─ receipt
       └─ refund / failure state
```

The browser must never receive a secret provider key. A static page cannot safely process a payment.

## 7. Open founder decisions

1. What is one AI use?
2. What is the price of each offer?
3. Which payment provider and currencies are approved?
4. Is the five-free-use offer approved, and what are the eligibility rules?
5. What is the refund and cancellation policy?
6. Is the repository public or private?
7. Which AI providers, if any, are approved and at what monthly cap?
