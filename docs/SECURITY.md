# Security and privacy posture

## 1. Current posture

| Area | State |
|---|---|
| Server | None in this repository |
| Database | None |
| Accounts | None |
| Payments | None |
| Paid AI keys | None |
| Product uploads | Processed in the browser; not uploaded |
| Campaign records | `localStorage` on the user's device |
| Public deployment | Not performed |
| Repository visibility | Public — founder decision pending |

## 2. Upload controls

The studio accepts image files up to 12 MB. It validates the file type and decodes the image locally. It does not send the image to a server.

The browser is not a trusted security boundary. A future server must repeat every validation: file type, decoded dimensions, byte size, content policy and malware handling.

## 3. Browser storage

The application stores:

- `goldenAdvertisingDraftV1`
- `goldenAdvertisingBrandV1`
- `goldenAdvertisingLearningV1`
- `goldenAdvertisingLowDataV1`

These values are not encrypted. Anyone with access to the browser profile can read them. The dashboard states that records are local and can be deleted. Clearing browser data removes them.

Do not store passwords, payment data, identity documents or confidential client material in these fields.

## 4. Content Security Policy

Every page sets:

- `default-src 'self'`
- `script-src 'self'`
- `connect-src 'self'`
- `object-src 'none'`
- `base-uri 'self'`
- `form-action 'self'`
- images and media from `self`, `data:` and `blob:`
- Google Fonts styles and font files only

No inline script is used. The application makes no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` or `sendBeacon` call.

## 5. Secrets

- No service-role key, paid AI key, private key, password or personal data is committed.
- The browser never receives a paid provider key.
- A future provider integration must use a server-side proxy with a cost cap and audit log.
- `tests/check_app.py` scans public files for common key patterns.

## 6. Claims and advertising safety

The rule-based claim scanner flags absolute language such as “guaranteed”, “100%”, “risk-free”, “cure” and “best”. It is a writing aid, not legal advice.

- Healthcare copy receives additional caution.
- Generated copy must not invent certifications, awards, medical outcomes or customer numbers.
- Every advertisement requires human review before publication.
- The Quality Gate score is a heuristic, not a guarantee of compliance or performance.

## 7. Commercial controls

- No checkout, subscription or credit balance is active.
- Plan cards are display-only.
- No price is invented.
- A future payment integration must be server-side, auditable and approved in writing.
- The five-free-use offer is not active and has no eligibility or abuse controls yet.

## 8. Repository visibility

The destination repository is currently public. The founder should decide whether to keep it public or make it private before the first push. No secret is present, but commercial source and future customer architecture would be publicly readable.

## 9. Known risks

| Risk | Mitigation |
|---|---|
| Local storage is readable by anyone with the browser profile | Do not store sensitive data; provide a clear delete action |
| Public repository exposes commercial source | Founder decision on visibility |
| Background removal is a heuristic | Label it; allow manual replacement |
| Generated claims may be misleading | Claim scanner, quality gate and human review |
| Video export depends on `MediaRecorder` | Desktop-first label and capability check |
| Device voices vary by browser and operating system | Label browser speech, not neural voice |
| No authentication means no user isolation | Do not add multi-user features until auth exists |
| No server means no abuse controls for a future free tier | Server-side eligibility and rate limits required |

## 10. Reporting

Report a security concern to the founder. Do not open a public issue containing personal data, credentials or an exploitable detail.
