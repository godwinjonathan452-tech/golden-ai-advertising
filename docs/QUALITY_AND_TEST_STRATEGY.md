# Quality and test strategy

**Status:** target strategy for the approved expansion. The current suite remains the release gate for v1.2.1.

The existing studio has 68 legacy automated checks, 13 Real Product Demonstration Editor checks, 13 local renderer checks and 16 multi-clip sequence checks, for 110 current non-browser checks. The expansion must add tests without weakening or replacing them.

---

## 1. Test pyramid

| Layer | Purpose | Examples |
|---|---|---|
| Static / contract | Files, routes, versions, secrets, links, CSP | Current `tests/check_app.py` |
| Unit | Pure logic and time arithmetic | EDL validation, caption segmentation, cost estimate, claim scan |
| Engine | Real modules, no mocks | Existing canvas, copy, image and WebM suites |
| Integration | API + database + queue + storage | Upload, job state, signed URL, render record |
| Media validation | Real media files | `ffprobe` assertions, loudness, frame count, playability |
| End-to-end | Real browser + backend | Record/upload, approve cuts, export, download |
| Model quality | Accuracy and safety on a fixed fixture set | ASR WER, translation review, caption accuracy |
| Human review | Truthfulness, brand, accessibility, policy | Required before publishing |

Do not replace a real-path test with a mock. A mock may isolate a failure, but it cannot prove the integration works.

---

## 2. Current suite must remain green

Run before and after every change:

```bash
python3 tests/check_app.py        # 23 checks
node tests/check_text.js          # 10 checks
node tests/check_image.js          # 3 checks
node tests/check_studio.js        # 27 checks
node tests/check_webm.js           # 5 checks
node tests/check_editor.js         # 13 checks
node tests/check_renderer.js       # 13 checks
node tests/check_multi_clip.js     # 16 checks
python3 tests/check_renderer_browser.py   # 29 checks; skips without Chromium
python3 tests/check_multi_clip_browser.py # 33 checks; skips without Chromium
```

Total: **110 non-browser checks**, plus **62 optional real-browser checks** (29 single-clip + 33 multi-clip).

The browser-only path must keep working when the backend is unavailable. A failed backend must not break the existing poster, copy or local video tools.

---

## 3. New test fixtures

Use consent-cleared, synthetic or public-domain fixtures. Do not put a real customer's face, voice, product or testimonial in the repository.

| Fixture | Purpose |
|---|---|
| Short product clip with speech | ASR, cuts, captions |
| Clip with a long pause and a repeated take | Edit proposal |
| Vertical, square and horizontal source | Format adaptation |
| Noisy audio | Denoise and loudness |
| Silent clip | Caption and audio fallback |
| Product photo on plain background | Cut-out |
| Product photo on complex background | Failure / manual mask path |
| Short music clip with known rights | Mix and ducking |
| Synthetic presenter sample | Consent and disclosure gate only |

Fixtures must be small enough for CI. Keep large media in a private test bucket or generate them from a script.

---

## 4. Media assertions

Every exported video should be checked with `ffprobe`:

- container and codec;
- duration within one frame of the EDL;
- width, height, frame rate and pixel format;
- audio presence, sample rate and channel count;
- no unexpected data or subtitle stream;
- faststart / moov placement where required;
- file size within a budget;
- playable by a real browser in at least one automated check.

Additional checks:

- loudness target within tolerance;
- no clipped samples;
- caption text is present and timed;
- no black frame at the start or end;
- generated/real provenance metadata exists;
- output hash is recorded.

---

## 5. EDL tests

The EDL is the highest-risk data structure. Test:

- every cut is within the source duration;
- cuts do not overlap unless the format explicitly supports it;
- timeline duration equals the sum of clips plus transitions;
- frame rounding is deterministic;
- a changed EDL creates a new version;
- an unapproved EDL cannot produce a final download;
- a missing source checksum fails closed;
- a render is reproducible from the same source and EDL.

Property-based tests are appropriate for time arithmetic. A malformed EDL must be rejected, not coerced silently.

---

## 6. Speech, translation and caption quality

- Measure word error rate (WER) on a small, consented, accented fixture set.
- Measure caption timing drift against the audio.
- Check reading speed and line length.
- Check that names, prices, numbers and medical terms are preserved.
- Mark machine translation and require human review.
- Test language pairs individually; do not infer coverage from a language list.
- Test profanity, claim and safety filters.

No ASR model is "accurate" in general. The release gate is measured performance on the project's own fixtures.

---

## 7. Voice and presenter quality

- Verify the voice licence and language before generation.
- Check pronunciation of brand and product names.
- Check loudness and sync against the timeline.
- Verify consent and disclosure records.
- Verify that a synthetic voice or face is labelled.
- Verify that a no-presenter fallback works.
- Never use a real person's voice or face in a test without permission.

Presenter quality is not only visual. It includes identity consistency, lip sync, artifacts, consent and disclosure.

---

## 8. Security and privacy tests

- File type and magic-byte mismatch.
- Oversized upload.
- Corrupt container.
- Decompression bomb.
- Path traversal and object-key injection.
- FFmpeg argument injection through metadata or filenames.
- Unauthorised access to another workspace's asset.
- Expired signed URL.
- Deleted asset cannot be downloaded.
- A-034 retention periods, last qualifying activity and the rule that login does not reset the countdown.
- Archiving does not extend retention; expired archived files cannot be restored.
- Early deletion removes originals, derived copies, previews, thumbnails and temporary copies.
- Legal hold pauses only covered data; release resumes deletion; hold/release are audit-logged.
- Consent withdrawal stops processing and records the resulting deletion actions.
- Account deletion enters a 30-day grace period, supports cancellation and then permanently deletes.
- Backup and disaster recovery policy (A-035 through A-041): local self-hosted storage separate from primary data; daily automated backups and pre-migration/pre-risky-change backups (A-036).
- Backup integrity verification detects corruption and reports failure; failed backups are not marked successful (A-036).
- Backups are encrypted before storage; keys are separate and not exposed to the frontend (A-037).
- RPO 24-hour and RTO 12-hour targets must be measured; 4-hour RTO remains a future target, not a guarantee (A-038/A-039).
- Monthly restoration tests and post-change tests verify databases and files; failures and corrective actions are recorded (A-040).
- Backup failure, integrity failure and low-capacity alerts reach authorized administrators (A-041).
- Backup retention remains 30 days (A-034).
- Backup restoration reapplies recorded deletions before serving users.
- Deletion receipts and audit logs are retained 2 years without retaining deleted media as proof.
- Free and premium accounts receive identical retention and deletion protections.
- Provider key never returned to the browser.
- Rate limit and cost cap.
- Logs do not contain secrets or full personal data.

Run dependency and container scans in CI when the backend exists.

---

## 9. Performance and cost tests

- Measure upload-to-proxy time.
- Measure transcript time per minute of audio on the target CPU.
- Measure render time per output minute.
- Measure GPU seconds per accepted clip.
- Measure peak VRAM and RAM.
- Measure queue wait and failure rate.
- Fail a release if a documented cost envelope is exceeded by an agreed margin.

Performance tests must use the production-like worker size. A laptop benchmark is not a server estimate.

---

## 10. Accessibility and mobile

- Keyboard-only operation for the editor.
- Visible focus and labelled controls.
- Captions and transcripts.
- Contrast and reduced-motion support.
- 44px touch targets for primary controls.
- No horizontal overflow at 320px, 360px, 390px, 768px and desktop widths.
- Camera permission denial and recovery.
- Upload cancel and retry.
- Download on iOS and Android where supported.
- Screen-reader names for timeline controls and status announcements.

The current mobile checks must continue to pass.

---

## 11. Release gates

A phase is not releasable until:

1. The current 110 non-browser checks pass.
2. New unit and integration tests pass.
3. Media outputs pass `ffprobe` and browser playback.
4. A consent-cleared fixture set passes.
5. A human reviews truthfulness, brand, captions and accessibility.
6. Security checks pass.
7. Cost estimates and caps are recorded.
8. The interface labels unconnected features honestly.
9. No secret, paid key or personal data is committed.
10. The founder approves the release and any paid activation.

The exact Phase 1 gate is the 13-criterion matrix in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) §14. It is **not executed**.

---

## 12. Evidence discipline

- Record the command, date, environment and actual output.
- A screenshot is supporting evidence, not a substitute for a test.
- Do not mark a model or provider "working" from a demo.
- Do not mark a browser path "working" from a desktop-only run when mobile is claimed.
- Keep known limitations in the release notes and interface.
- Update [`TEST_REGISTER.md`](TEST_REGISTER.md) with real results.

---

## 13. First test milestone

Before Phase 1 UI work, build the backend contract tests and the EDL tests. Before any public claim, prove:

- immutable original storage;
- proxy generation;
- `ffprobe` validation;
- transcript with timestamps;
- approved cut list;
- captions;
- three MP4 exports;
- signed download;
- existing 110 non-browser checks still green.

That is the minimum evidence for a truthful Phase 1.
