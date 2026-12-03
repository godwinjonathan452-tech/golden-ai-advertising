# Changelog

## v1.2.1 — quality improvement update

**Goal:** close the v1.2 product-audit findings without changing the architecture, removing features or activating a paid service.

### Added

- Department query hand-off: each homepage department card opens `studio.html?department=<id>` and the studio validates and preselects it.
- Department-specific headline voices and description angles for all 12 departments.
- `site/studio-video.js`: local EBML WebM duration repair for `MediaRecorder` exports.
- Regression checks for department links, department copy uniqueness, responsive navigation and touch-target CSS.
- WebM duration-patch unit test.

### Changed

- Studio navigation breakpoint moved to 880px so tablets and landscape phones do not overflow.
- Mobile controls increased toward a 44px touch target, with expanded hit areas where visual size must stay compact.
- Runtime and public version identifiers now report `1.2.1`.
- Male/female voice documentation now states that no gender selector exists.

### Preserved

- All 12 departments, formats, templates, plans and currencies.
- Poster, copy, Creative Director, intelligence, video, voice and download engines.
- Local-first storage, CSP, no-network behaviour and honest capability labels.
- The original GOLDEN DIGITAL repository remains untouched.

### Not activated

- Paid AI text, image, video or voice services.
- AI presenters, virtual models or lip synchronisation.
- Licensed music.
- Accounts, cloud storage, GOLDEN Credits or payments.
- Marketplace submission.
- Public deployment.

## v1.2 — independent application

**Goal:** turn the inherited Advertising Studio v1.1 into a separate, usable application for `godwinjonathan452-tech/golden-ai-advertising`.

### Added

- Independent homepage with product positioning, 12 departments and honest capability sections.
- Local-first dashboard reading saved draft, brand memory and learning records.
- Shared navigation, mobile menu and product footer.
- `site/app.css` for the homepage and dashboard.
- `site/shell.js` for navigation and dashboard state.
- `site/integration.js` read-only integration descriptor.
- Architecture, features, roadmap, security, external-services, commercial, decisions, test and provenance documents.
- `tests/check_app.py` static, link, security and workflow checks.
- `tests/check_text.js` canvas text layout checks.
- `tests/check_image.js` plain-background removal checks.
- Verification workflow and manual-only Pages workflow.

### Changed

- Studio title, header, footer, version and navigation now use GOLDEN AI ADVERTISING STUDIO branding.
- Default advertiser fallback is `YOUR BRAND`, not the product name.
- Poster and video watermarks identify the product, not the GOLDEN DIGITAL website.
- Browser storage keys are namespaced with `goldenAdvertising`.
- Runtime data and intelligence version identifiers now report `1.2.0`.
- Static checks now reject the misspelled product name and stale runtime versions.
- Studio page links to the independent home and dashboard.

### Preserved

- All 12 departments, formats, templates, plans and currencies.
- Poster, copy, Creative Director, intelligence, video, voice and download engines.
- The inherited `tests/check_studio.js` suite.
- The v1.1 audit document.
- Filtered history of the two Advertising Studio commits.

### Not activated

- Paid AI text, image, video or voice services.
- AI presenters, virtual models or lip synchronisation.
- Licensed music.
- Accounts, cloud storage, GOLDEN Credits or payments.
- Marketplace submission.
- Public deployment.

### Verification

See `docs/TEST_REGISTER.md` for commands and real results.
