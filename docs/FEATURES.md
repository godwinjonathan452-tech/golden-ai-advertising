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
| Advanced timeline editing | Not built | Editor architecture |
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
