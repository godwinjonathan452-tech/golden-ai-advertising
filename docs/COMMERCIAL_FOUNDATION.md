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

---

## 8. Future production cost classes

The expanded studio adds CPU and GPU work. No class below is priced or active. The definition of one AI use must eventually distinguish them, otherwise a short caption job and a GPU video generation would consume the same credit.

| Class | Example | Cost driver | Status |
|---|---|---|---|
| Local rule-based | Poster, copy, existing Creative Director | User's device | Free in this build |
| Basic render | Trim, captions, 1080p MP4 | CPU minutes, storage, egress | Not active |
| Photo cut-out / composition | Segmentation and product scene | CPU or GPU, storage | Not active |
| Voice / translation | TTS, ASR, machine translation | Model compute, language package | Not active |
| Generative image | Product scene or background | GPU seconds, retries | Not active |
| Generative video | 5–10 s AI scene | GPU minutes, storage, review | Not active |
| Presenter / lip-sync | Synthetic spokesperson | GPU minutes, consent review | Not active |
| Campaign package | Multiple variants and formats | CPU/GPU, storage, review | Not active |

A future plan must state which classes are included, which consume credits and which are unlimited. The founder must approve the definition before any price is shown.

## 9. Free-tier guardrails

If a free tier is introduced, it must not expose an uncapped GPU or a paid provider. It must have:

- a server-side entitlement check;
- a per-account and per-IP limit;
- a storage and duration cap;
- a queue priority rule;
- abuse and duplicate-account controls;
- a clear statement that local rule-based tools are not the same as paid AI generation.

The five-free-AI-use offer remains not active.

## 10. Phase 1 entitlement and usage model — design only

Phase 1 uses a `pilot` plan. No free, paid or agency tier is activated. The schema should nevertheless support future entitlements so that limits are enforced server-side rather than in the browser.

| Entitlement | Phase 1 pilot value | Future use |
|---|---:|---|
| `max_photo_bytes` | 20 MB | Product photograph cap (A-030) |
| `max_video_bytes` | 500 MB | Short demonstration video cap (A-030) |
| `max_duration_ms` | 10 minutes | Source cap (A-030) |
| `max_output_duration_ms` | 60 seconds | Advertising output cap (A-030) |
| `max_source_resolution` | 4K | Accepted source only; not an export requirement |
| `max_concurrent_uploads` | 2 | Simultaneous upload sessions per user |
| `storage_bytes` | 10 GB | Per-account logical quota (A-031); all stored account files; not physical capacity |
| `quota_accounting_temp_uploads` | Approved (A-032) | Temporary/incomplete data counts; reserve, convert on success, release on cancel/expiry |
| `quota_reserved_bytes` | Derived | Current reserved usage for in-progress uploads |
| `quota_permanent_bytes` | Derived | Current permanent stored usage |
| `quota_remaining_bytes` | Derived | Remaining quota shown to the user |
| `abandoned_upload_expiry_ms` | 7 days / 168 hours | Abandoned incomplete-upload expiry (A-033); timer from last successful upload activity |
| `retention_policy` | A-034 | Approved asset retention and deletion; identical for free and premium accounts; no plan override |
| `deletion_grace_period_ms` | 30 days | Account-deletion grace period (A-034) |
| `backup_retention_ms` | 30 days | Backup retention (A-034) |
| `deletion_record_retention_ms` | 2 years | Deletion receipts and audit logs (A-034) |
| `concurrent_jobs` | 2 | Worker fairness |
| `renders_per_day` | 10 | CPU/storage control |
| `allowed_languages` | `en` | Language tiering |
| `watermark` | TBD | Free-tier policy |
| `priority_queue` | false | Future paid priority |

`plan_code`, `entitlements` and `usage_counters` are metadata. They do not create a price, credit balance, invoice or checkout. The definition of one AI use and all pricing remain open in [`DECISIONS.md`](DECISIONS.md) (O-002, O-003, O-004).

**Equal treatment (A-034):** retention and deletion protections are identical for free and premium accounts. There are no plan-based retention differences, no reduced deletion rights for free users and no weaker privacy protections for free users. Retention is not a paid entitlement.

**Security rule:** the API enforces entitlements. Hiding a button in the browser is not a quota control.

## 11. Payment architecture boundary

The future checkout remains server-side:

```
Checkout UI (future)
  -> application server
       -> create transaction
       -> verify provider webhook
       -> credit ledger entry
       -> job entitlement
       -> receipt / refund / failure
```

The browser never receives the provider secret. A paid generation begins only after the ledger entry and the job cap are confirmed.

Nothing in this section is implemented.
