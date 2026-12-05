# Production engine blueprint

**Status:** approved target architecture; **not implemented**.
**Current runtime:** v1.2.1 browser-only studio.
**Scope:** real product video, photo-to-video, AI video generation, hybrid advertisements, voice, audio, subtitles and exports.

This document is the blueprint for the video and voice engine and for the real product-demonstration workflow. It does not claim that a server, model or final MP4 export exists today. A browser-only local renderer now produces a single-clip trimmed WebM from the seller's source; it is described in [`ARCHITECTURE.md`](ARCHITECTURE.md) and [`FFMPEG_WASM_EVALUATION.md`](FFMPEG_WASM_EVALUATION.md). The concrete Phase 1 API, storage, auth, EDL, export, quota and acceptance contract is in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md); it is **not implemented**.

---

## 1. Design rules

1. **Preserve the original.** Every uploaded or recorded source is immutable. Editing produces a new render and an edit decision list (EDL); it never overwrites the source.
2. **Non-destructive by default.** Cuts, trims, captions, voice, music and transitions are instructions over the source, not destructive edits to it.
3. **Human approval before render.** The seller reviews every proposed cut, caption, translated line, synthetic scene, presenter and final variant.
4. **Truthfulness over automation.** The system must not invent product actions, demonstrations, results, testimonials, certifications or customer numbers.
5. **Clear provenance.** Real footage, generated footage, synthetic voice and translated captions must be distinguishable in the project record and in the disclosure metadata.
6. **CPU first, GPU only when needed.** Trimming, captions, audio cleanup and MP4 export run on CPU. Generative video, presenters and heavy segmentation require a GPU worker.
7. **Browser for bounded local output, server for final.** The browser can preview with WebCodecs and `MediaRecorder`, and the current milestone can render a bounded single-clip trimmed WebM locally. Final advertising exports are produced by FFmpeg on a server so the result does not depend on one device.
8. **No paid service without approval.** Provider adapters are defined, but no provider key, subscription or paid endpoint is active.

---

## 2. The four production methods

| ID | Method | Input | Target processing | Phase |
|---|---|---|---|---|
| M-01 | Photo-to-video | One or more product photos | Background removal, compositing, camera motion, captions, voice, music, export | 2 |
| M-02 | Real video-to-advertisement | Seller video from gallery or camera | Proxy, analysis, suggested cuts, cleanup, captions, voice, music, multi-format export | 1 |
| M-03 | AI video generation | Product brief and / or photos | GPU generation of new scenes, then assembly and quality review | 4 |
| M-04 | Hybrid advertisement | Real footage + photos + generated scenes + narration + music + subtitles | Provenance-aware timeline, source selection, assembly, disclosure, export | 2–4 |

M-04 depends on M-02 and M-01. It must not be presented as operational until real and generated sources can be labelled separately and reviewed.

---

## 3. End-to-end pipeline

```
Create project
  -> upload or record source
  -> validate and store immutable original
  -> create proxy + thumbnails + waveform + metadata
  -> analyse (shots, speech, silence, quality, safety, rights)
  -> build edit plan (EDL) + caption / voice / music proposals
  -> seller reviews and approves
  -> render job(s)
  -> automated quality inspection
  -> seller reviews exports
  -> download / publish decision
```

No step may silently skip the approval gate. A render may be repeated from the same EDL and source.

---

## 4. Source acquisition

### 4.1 Gallery upload

- Accept phone or desktop video through a file input.
- A-030 approves **20 MB per product photograph**, **500 MB per short demonstration video**, **10 minutes** maximum source duration, **4K** maximum accepted source resolution and **2 simultaneous upload sessions per user**. The 4K limit is an acceptance limit, not a processing or export requirement. The 10 GB per-account logical quota is approved by A-031; temporary/incomplete-upload accounting is approved by A-032; abandoned incomplete uploads expire after 7 days (168 hours) of inactivity under A-033.
- Validate the container and codec with `ffprobe`; do not trust the filename or browser MIME type.
- Reject unsupported, corrupt, encrypted or decompression-bomb inputs.
- Store the original under a private object key with a SHA-256 checksum.

### 4.2 In-browser recording

- Use `navigator.mediaDevices.getUserMedia()` and `MediaRecorder` where supported.
- Ask for camera and microphone permission explicitly; explain why.
- Show a recording indicator, elapsed time and stop control.
- Do not start recording on page load.
- If the browser cannot record, fall back to gallery upload.
- Upload the recorded blob as a source; do not treat the browser preview as the master.

Browser recording support varies. It is a convenience path, not the only path.

---

## 5. Immutable source and proxy

| Object | Purpose | Mutability |
|---|---|---|
| Original source | Seller's evidence and re-edit source | Immutable |
| Proxy | Fast browser preview and analysis | Derived, replaceable |
| Thumbnail sheet | Shot selection | Derived |
| Audio track | Speech-to-text and waveform | Derived |
| EDL | Approved edit decisions | Versioned |
| Render | Final export | Derived from source + EDL |

Original product photographs and original demonstration videos are retained for **90 days** after the last qualifying project activity under A-034. Deletion is explicit and audited. A proxy never replaces the original. Optimized editing copies, previews and proxies are retained 7 days; generated advertisements, exported videos and thumbnails 30 days; transcripts, captions, EDL versions and job metadata 90 days.

---

## 6. Analysis pipeline

### 6.1 Technical analysis

- Container, codec, duration, frame rate, resolution, rotation, audio channels and sample rate.
- Variable-frame-rate normalisation for stable editing.
- Audio loudness, peak, noise floor and silence ranges.
- Blur, exposure and stability signals.
- Orientation and safe-area checks for vertical, square and horizontal outputs.

### 6.2 Scene and action analysis

- Shot-boundary detection (`PySceneDetect` or equivalent).
- Keyframe and thumbnail extraction.
- Motion and framing signals.
- Product visibility signals where a product model is available.
- No claim that the system "understands" the product; it proposes candidate moments for human review.

### 6.3 Speech and text

- Speech-to-text with word or segment timestamps using Whisper or faster-whisper.
- Language identification.
- Filler-word, pause and repetition candidates.
- Caption segmentation with reading-speed limits.
- Optional translation, clearly labelled as machine translation and reviewed by a human.

### 6.4 Rights and safety

- Seller confirmation that they own the footage, music, logo and product rights.
- Face and voice consent status for any person visible or heard.
- Moderation flags for prohibited or sensitive content.
- No automatic publication.

---

## 7. Edit decision list (EDL)

The EDL is the canonical edit. It is a versioned JSON document with source references and time ranges. It must be reproducible.

The canonical schema is in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) §8.1. The example below is illustrative and uses older camelCase field names; where the two differ, the contract controls.

Illustrative shape:

```json
{
  "version": 1,
  "projectId": "prj_...",
  "sourceAssetId": "ast_...",
  "sourceChecksum": "sha256:...",
  "timeline": {
    "frameRate": 30,
    "durationMs": 30000
  },
  "video": [
    {
      "id": "clip_1",
      "sourceInMs": 1200,
      "sourceOutMs": 8600,
      "timelineInMs": 0,
      "speed": 1.0,
      "transitionIn": "cut",
      "transitionOut": "fade",
      "reason": "product shown clearly"
    }
  ],
  "audio": {
    "keepOriginal": true,
    "denoise": true,
    "loudnessTargetLufs": -14,
    "musicAssetId": null,
    "narration": {
      "mode": "none",
      "assetId": null,
      "voiceId": null,
      "language": "en",
      "gender": null,
      "synthetic": false,
      "consentRecordId": null
    }
  },
  "captions": {
    "mode": "burn-in",
    "language": "en",
    "segments": []
  },
  "provenance": {
    "realFootage": true,
    "generatedScenes": [],
    "syntheticVoice": false
  },
  "approvedBy": null,
  "approvedAt": null
}
```

Rules:

- Times are in milliseconds or frames, never ambiguous strings.
- A cut cannot extend beyond the source duration.
- A source checksum is carried into the render record.
- Changing the EDL creates a new version; old versions remain auditable.
- A render without an approved EDL is a preview, not a deliverable.

---

## 8. Suggested editing behaviour

The system may propose, but must not silently perform:

| Proposal | Evidence | Seller control |
|---|---|---|
| Remove long pauses | Silence ranges from audio analysis | Accept, keep, adjust |
| Remove repeated takes | Similar transcript segments and shot boundaries | Compare both takes |
| Trim before / after product reveal | Shot boundaries and product visibility | Set in / out points |
| Stabilise or brighten | Technical quality signals | Preview original vs corrected |
| Improve speech | Noise floor and loudness | Preview; preserve original audio |
| Add captions | Transcript and timing | Edit text and timing |
| Add narration | Seller-approved script | Choose voice, preview |
| Add music | Seller-supplied or licensed track | Volume, start, end, ducking |
| Add transitions / titles | Template rules | Choose or remove |
| Create variants | Approved EDL + format rules | Approve each variant |

**Never remove a mistake that changes the factual meaning of the demonstration.** If a cut would hide a failure, a result or a material condition, it must not be proposed as an automatic improvement.

---

### 8.1 Campaign generation from one real source

One approved source can produce several advertisements, but each is a separate, reviewable variant. The system may propose the set; the seller approves each result.

| Variant | Intent | Typical edit |
|---|---|---|
| Product introduction | Explain what the product is | Opening reveal, product name, benefit, CTA |
| Product demonstration | Show the real action | Keep the clearest demonstration, remove setup pauses, captions |
| Customer-benefit advertisement | Lead with the buyer outcome | Benefit-led opening, proof from the footage, CTA |
| Promotional advertisement | Present an offer | Price/offer card, short duration, urgent CTA |
| Short social advertisement | Fast feed/Reels cut | 5–15 s, vertical, large captions, one message |
| Sales-focused advertisement | Drive an enquiry or purchase | Objection handling, proof, contact/CTA |

Rules:

- All variants use the same immutable source and the same approved facts.
- A variant may not invent a result, testimonial or product behaviour.
- Each variant records its objective, audience, format and EDL version.
- Near-duplicate variants are rejected; each must have a reason to exist.
- The seller can approve one, several or none.
- A variant that changes the offer or price requires a new fact check.

---

## 9. Render pipeline

The final deliverable renderer is a server-side FFmpeg job. It is not a browser `MediaRecorder` recording of a canvas. The milestone-2 browser renderer is an actual, downloadable WebM output, but it is not the final MP4 deliverable and does not replace the server pipeline.

```
approved EDL + immutable source + approved assets
  -> normalise to a mezzanine
  -> video trim / concat / scale / crop / overlays
  -> captions (burn-in and sidecar SRT/VTT)
  -> audio graph:
       original audio / denoise / voice-over / music / SFX
       -> gain / ducking / limiter / loudness normalisation
  -> encode H.264 + AAC MP4 (Phase 1); WebM VP9 + Opus is a future optional path, not an approved Phase 1 export
  -> faststart / metadata
  -> ffprobe validation
  -> thumbnail + preview
  -> quality inspection
  -> signed download
```

### 9.1 Creative elements

| Element | Target behaviour | Current relationship |
|---|---|---|
| Product showcase | Real cuts or photo motion with product hero shots | Canvas scenes exist; real-footage assembly not built |
| Animated advertisement | Kinetic titles, brand mark, transitions and motion graphics | Canvas motion exists; server renderer not built |
| Promotional video | Offer card, price, CTA and short-form pacing | Poster/offer copy exists; video assembly not built |
| Text animation | Timed titles and captions with safe-area checks | Canvas text exists; server kinetic text not built |
| Transitions | Cut, fade, slide, zoom and match cuts | Canvas transitions exist; EDL transition model not built |
| Multi-scene structure | Ordered scenes with source ranges and timing | Five-scene canvas plan exists; real-source timeline not built |
| Product presentation | Consistent product identity across scenes | Product image reuse exists; provenance-aware asset library not built |

### 9.2 Export formats

| Format | Use | Target |
|---|---|---|
| 9:16 vertical | TikTok, Reels, Stories | 1080 × 1920 |
| 1:1 square | Feed, catalogue | 1080 × 1080 |
| 16:9 horizontal | YouTube, web, presentation | 1920 × 1080 |
| 4:5 portrait | Feed / print preview | 1080 × 1350 |
| Optional 4K | Source acceptance only; not a guaranteed export tier | 2160 × 3840 / 3840 × 2160 |

The existing studio already offers 4:5, 1:1, 9:16 and 16:9 posters and 720p video sizes. The server target is 1080p; 4K is not promised.

### 9.3 Captions and subtitles

- Burned-in captions and a sidecar SRT/VTT.
- Caption position respects platform safe areas.
- Reading speed and line length are limited.
- Machine translation is labelled and human-reviewable.
- Captions must match the approved narration or the original speech.

### 9.4 Audio

- Preserve the original audio track.
- Optional noise reduction, high-pass filtering and loudness normalisation.
- Voice-over, music and effects are separate tracks in the EDL.
- Music is ducked under speech.
- Loudness targets are format-specific and recorded.
- Do not use a music track unless the seller has the right to publish it.

### 9.5 Photo-to-video and product photography

```
product photos
  -> validate and normalise
  -> cut-out (BiRefNet) / interactive mask (SAM 2)
  -> edge, shadow and transparency review
  -> background or scene composition
  -> camera move and product presentation
  -> captions, voice, music
  -> format exports
```

Rules:

- The product's shape, colour, label and material must remain faithful.
- A generated background is a scene, not evidence of a real location.
- Do not add a feature, accessory or result that the product does not have.
- Keep the original photo and the composite separately.
- A human approves the cut-out and the final composition.
- Low-end devices may use the existing heuristic cut-out, clearly labelled as limited.

---

## 10. Voice and language studio

### 10.1 Speech-to-text

- Default: faster-whisper or Whisper, self-hosted.
- Small/base models for CPU pilot; larger models on GPU only if quality demands it.
- Store transcript, confidence, language and word timestamps.
- Human correction is required before captions are treated as final.

### 10.2 Text-to-speech

- Default research candidate: Kokoro 82M for commercially cleared English narration.
- Multilingual candidates: Piper voices, subject to a per-voice licence audit.
- No voice cloning without explicit consent, identity verification and a revocation path.
- Coqui XTTS v2 is **not** a commercial default: its model licence limits use to non-commercial purposes.
- Device speech synthesis remains a preview path; it is not embedded in server renders.
- Natural narration requires sentence-aware text preparation, pronunciation handling, a validated speaking-rate range and human review.
- A missing voice licence or consent record blocks render.
- Audio must pass loudness, true-peak, clipping, sync and intelligibility checks before release.
- If local TTS is unavailable, fall back to seller-recorded narration or captions-only; never substitute a different voice or language silently.
- The Phase 1 narration modes, quality checks and fallback contract are in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) §9.4.

### 10.3 Multiple voices and languages

- Male and female voice options are a product requirement, not a guarantee that every device or language has both.
- Voice catalog entries carry language, locale, gender presentation (where declared by the voice owner), licence and commercial status.
- A language is advertised only after its ASR, translation and TTS combination has been tested.
- Current UI language list is broader than the tested TTS/translation coverage. Do not claim full support.

### 10.4 Music and sound effects

- Seller-supplied music is allowed with a rights confirmation.
- Generated tone beds and simple SFX are free and already available.
- A licensed music library requires per-track licence metadata, territory and term. No library is active.
- Never ship a track whose licence is unknown.

### 10.5 Global rollout rules

Language and market coverage is staged, not implied by the 16 entries in the current language selector.

| Tier | Scope | Rule |
|---|---|---|
| A — validated | English first | ASR, captions and narration tested on consented fixtures |
| B — audited pairs | A small set of languages with per-pair models and voices | Each ASR, translation and TTS component has a licence record and a quality sample |
| C — not advertised | Every other language | UI may list it as planned, but no generation claim |

Other global requirements:

- Currency selection remains display-only until pricing and payment decisions are recorded.
- Formats are adapted to platform safe areas, not only resized.
- Mobile-first remains the default; camera and upload flows need permission-denial handling.
- Accessibility includes captions, transcripts, keyboard operation, contrast and reduced motion.
- Privacy and consent are required for every face, voice and testimonial.
- Secure storage and processing are described in [`SECURITY.md`](SECURITY.md).

---

## 11. AI generation integration

Generated scenes are optional inserts, not a substitute for the seller's evidence.

```
approved brief / product photos
  -> provider adapter
  -> generation job (GPU)
  -> safety and rights checks
  -> generated clip asset with provenance
  -> seller review
  -> insert into EDL
  -> label as generated
```

- Generated scenes must carry a provenance record and a visible or metadata disclosure where appropriate.
- Generated people, presenters or voices require identity, consent and disclosure controls.
- Generation may not depict a product doing something it does not do.
- Generation failure, timeout and cost overrun must fail closed; no silent fallback to a paid provider.

Provider research and licence findings are in [`TECHNOLOGY_AND_LICENSES.md`](TECHNOLOGY_AND_LICENSES.md).

---

## 12. Presenter and lip-sync integration point

The engine reserves an adapter but does not implement a presenter today.

Required controls before activation:

- Consent from the person whose face or voice is used.
- A clear synthetic-media disclosure.
- A prohibition on impersonation, political deception and fake testimonials.
- A review of every bundled model, detector and training-data licence.
- A safe fallback to a human presenter or no presenter.

MuseTalk, LatentSync and SadTalker are research candidates with different licence caveats. None is approved for production. See [`TECHNOLOGY_AND_LICENSES.md`](TECHNOLOGY_AND_LICENSES.md).

---

## 13. Real customer testimonial studio

The testimonial studio must capture a real customer, not a synthetic one.

Flow:

```
invite / consent
  -> identity and relationship check
  -> record or upload the customer's own statement
  -> store the original immutably
  -> transcribe and caption
  -> propose only non-meaning-changing cuts
  -> customer or authorised reviewer approves
  -> publish with disclosure and retention record
```

Rules:

- The customer must consent to the recording, editing, publication and retention.
- Do not script a statement and present it as the customer's own words.
- Do not use an actor, voice clone or generated face as a "real customer".
- Do not cut a statement in a way that reverses or strengthens its meaning.
- Do not add a product result the customer did not describe.
- Provide a revocation and takedown path.
- Keep the original and the approved EDL.

---

## 14. Job model and failure handling

```
QUEUED -> VALIDATING -> ANALYSING -> AWAITING_REVIEW
       -> RENDERING -> INSPECTING -> AWAITING_APPROVAL -> READY
                                      \-> FAILED -> RETRY / CANCELLED
```

- Every job has an idempotency key.
- Every render records source checksum, EDL version, model/version and cost.
- Retries do not duplicate charges or outputs.
- Partial outputs are not downloadable as final.
- Progress is visible; users can cancel.
- A worker crash must not delete the original or an approved EDL.

### 14.1 Backup and disaster recovery (A-035 through A-041)

- Local, self-hosted backups during development, stored separately from primary application data; no paid cloud storage initially.
- Automated daily backups; additional backups before major database migrations and risky system changes.
- Integrity verification after creation; failures reported; unsuccessful backups never silently classified as successful.
- Backups encrypted before storage; keys stored separately and restricted to authorized administrators; keys never exposed in frontend code.
- RPO target: **24 hours**. RTO target: **12 hours**, with **4 hours** as a future target. These are targets, not verified achievements.
- Monthly restoration tests, plus tests after major backup-system changes; verify databases and files; reapply recorded deletions before serving users; record tests, failures and corrective actions.
- Immediate administrator alerts on backup failure, integrity failure or insufficient storage; record failures and recovery actions.
- Backup retention remains **30 days** under A-034.

No backup system, scheduler, encryption job, key manager, monitoring service, restore environment or test record is implemented.

---

## 15. Browser vs server vs GPU

| Task | Browser | CPU server | GPU server |
|---|---|---|---|
| Photo selection and crop | Yes | Optional | No |
| Existing canvas poster | Yes | No | No |
| Camera recording | Yes, where supported | No | No |
| Proxy preview | WebCodecs, where supported | Yes | No |
| Trim / concat / captions / loudness | Preview only | Yes | No |
| 1080p MP4 export | Not reliable on all phones | Yes | No |
| Whisper small/base | No | Yes | Optional |
| Kokoro 82M English | Not assumed | Benchmark | Optional |
| Background segmentation | Simple heuristic only | CPU possible, slow | Recommended |
| AI image generation | No | No | Yes |
| AI video generation | No | No | Yes |
| Presenter / lip-sync | No | No | Yes |

Do not claim that heavyweight generative video runs on an ordinary phone. It does not.

---

## 16. Phase-1 milestone summary (formal gate is the contract)

This 12-point checklist is a milestone summary. The formal Phase 1 release gate is the **13-criterion contract** in [`PHASE_1_TECHNICAL_CONTRACT.md`](PHASE_1_TECHNICAL_CONTRACT.md) §14. Where they differ, the contract controls.

Phase 1 is complete only when all of the following have been demonstrated on real, consent-cleared test footage:

1. Upload and in-browser recording paths both produce a stored immutable original.
2. `ffprobe` validates container, duration, codec, resolution and audio.
3. A transcript with timestamps is produced and can be corrected.
4. At least one silence or pause removal is proposed and reviewable.
5. A seller can approve or reject every cut.
6. Captions can be burned in and exported as SRT/VTT.
7. Optional narration can be added, previewed and mixed.
8. Original audio is preserved; loudness is normalised.
9. 9:16, 1:1 and 16:9 MP4 exports pass `ffprobe` and play.
10. The render is reproducible from source + EDL.
11. No output contains an unapproved synthetic scene or voice.
12. The existing 94 current checks still pass (81 at milestone 1 + 13 renderer checks), plus the optional 29-check real-browser renderer harness.

Until these are met, Phase 1 is **not built**.
