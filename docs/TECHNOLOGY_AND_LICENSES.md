# Technology and licence research

**Status:** research and architecture only. No model, provider or service is connected.
**Rule:** a technology is not "commercially safe" because its repository is popular. Code and model weights can carry different licences. Every proposed component must be pinned to a version and re-audited before production.

> This is an engineering licence register, not legal advice. Consult a qualified adviser before a commercial launch, especially for training data, likeness, voice cloning, music and video codecs.

---

## 1. Recommended shortlist

The shortlist is deliberately small. It favours free, self-hostable, CPU-first components and keeps every paid or GPU-heavy provider behind an adapter.

| Layer | Preferred candidate | Why | Phase |
|---|---|---|---|
| Media processing | FFmpeg, LGPL build | Mature, local, handles trim, concat, captions, audio, filters and MP4 | 1 |
| Browser preview / muxing | Mediabunny + WebCodecs | Browser-side reading and writing without a build-time server | 1 |
| Speech-to-text | faster-whisper / Whisper | MIT code, Apache-2.0 weights, CPU and GPU paths | 1 |
| English TTS | Kokoro 82M | Apache-2.0 weights, small model | 1 |
| Multilingual TTS | Piper, per-voice audit | MIT code and voice repository, many languages | 1 / 5 |
| Translation | OPUS-MT / Marian, per-pair audit | Apache-2.0 example model; offline | 1 / 5 |
| Background removal | BiRefNet | MIT code and model card, product cut-outs | 2 |
| Interactive masking | SAM 2 | Apache-2.0 code and weights | 2 |
| AI image generation | FLUX.1 schnell or SDXL / SD 3.5 | Permissive/conditional model licences; GPU required | 4 |
| AI video generation | Wan2.1 T2V-1.3B or CogVideoX-2B | Apache-2.0; consumer-GPU entry point | 4 |
| AI presenter / lip-sync | MuseTalk or LatentSync, research only | Permissive code, but training-data and consent caveats | 4 |
| Queue | Celery + RabbitMQ or Valkey | BSD/MPL/BSD, self-hostable | 1 |
| API | FastAPI | MIT, small operational footprint | 1 |
| Database | PostgreSQL | PostgreSQL licence, mature | 1 |
| Object storage | SeaweedFS; S3-compatible adapter; R2 future option | Apache-2.0; avoids AGPL obligation of MinIO; A-029 | 1 |
| Auth | Supabase Auth | MIT; approved by A-028; Free plan not activated | 2 |
| Scene detection | PySceneDetect | BSD-3-Clause | 1 |

The existing static studio remains the public front door. The backend and GPU services are additive.

---

## 2. Licence register

Legend for commercial status:

- **Cleared** — permissive terms support commercial use, subject to normal attribution and law.
- **Conditional** — commercial use is possible but subject to a threshold, use restriction, third-party component or training-data review.
- **Unverified** — the licence for the actual weights or packages is not stated consistently; research only.
- **Rejected** — no commercial clearance for this product.

### 2.1 Media, backend and infrastructure

| Component | Code licence | Weights / model licence | Commercial status | Notes |
|---|---|---|---|---|
| FFmpeg | LGPL-2.1-or-later; optional GPL parts | None | **Cleared if LGPL build** | Build without `--enable-gpl` and `--enable-nonfree`; distribute notices and source as required |
| FFmpeg.wasm `@ffmpeg/core` 0.12.10 | **GPL-2.0-or-later** core; wrapper `@ffmpeg/ffmpeg` 0.12.15 is MIT | None | **Not bundled — conditional** | Official build uses `--enable-gpl`, x264 and x265; core is about 31 MB; multithreading needs cross-origin isolation; founder decision O-030 |
| Mediabunny | MPL-2.0 | None | **Cleared** | File-level copyleft; keep modifications to MPL files available |
| WebCodecs | W3C standard | None | **Cleared** | Browser support varies |
| MediaRecorder | W3C standard | None | **Cleared** | Current app already uses it; desktop-first |
| PySceneDetect | BSD-3-Clause | None | **Cleared** | Shot-boundary detection |
| FastAPI | MIT | None | **Cleared** | Python API |
| PostgreSQL | PostgreSQL licence | None | **Cleared** | Database |
| Celery | BSD-3-Clause | None | **Cleared** | Worker queue |
| RabbitMQ | MPL-2.0 | None | **Cleared** | Queue broker |
| Valkey | BSD-3-Clause | None | **Cleared** | Queue/cache alternative |
| Caddy | Apache-2.0 | None | **Cleared** | TLS and reverse proxy |
| SeaweedFS | Apache-2.0 | None | **Cleared** | Approved for local/self-hosted development (A-029) |
| MinIO | AGPL-3.0 | None | **Conditional** | Network copyleft; legal review and source obligations if modified/distributed |
| Supabase platform | Apache-2.0 | None | **Cleared** | Self-hosted platform; hosted service terms separate |
| Supabase Auth / GoTrue | MIT | None | **Cleared** | Approved authentication provider (A-028) |
| FastAPI-Users | MIT | None | **Cleared** | Embedded-auth fallback |
| Keycloak | Apache-2.0 | None | **Cleared** | Self-hosted identity |
| Ory Kratos | Apache-2.0 | None | **Cleared** | Headless identity alternative |
| LibreTranslate | AGPL-3.0 | Argos models vary | **Conditional** | Network copyleft; model package licences must be audited |

### 2.2 Speech, language and segmentation

| Component | Code licence | Weights licence | Commercial status | Notes |
|---|---|---|---|---|
| Whisper | MIT | Apache-2.0 | **Cleared** | Code and weights differ; record both |
| faster-whisper | MIT | Uses Whisper weights | **Cleared** | CTranslate2 backend; CPU/GPU |
| Kokoro | Apache-2.0 | Apache-2.0 | **Cleared** | 82M; model card lists English; do not claim all languages |
| Piper | MIT | Voice repository MIT; per-voice provenance varies | **Conditional** | Audit every voice package and training source |
| Coqui XTTS v2 | MPL-2.0 code | Coqui Public Model License | **Rejected for commercial** | Licence allows only non-commercial use |
| OPUS-MT / Marian | Apache-2.0 (example en→es) | Apache-2.0 (example) | **Cleared per model card** | Check every language pair; coverage is uneven |
| Argos Translate | MIT code | Not uniformly declared | **Unverified** | Some ports are CC-BY-4.0; some community models used non-commercial data |
| NLLB-200 | See model card | CC-BY-NC-4.0 | **Rejected for commercial** | Non-commercial weights |
| BiRefNet | MIT | MIT | **Cleared** | Product cut-out / segmentation |
| SAM 2 | Apache-2.0 | Apache-2.0 | **Cleared** | Interactive masks; GPU recommended |
| rembg | MIT code | Depends on selected model | **Conditional** | Do not assume every bundled checkpoint is MIT |

### 2.3 Image and video generation

| Component | Code licence | Weights licence | Commercial status | Hardware note |
|---|---|---|---|---|
| FLUX.1 schnell | Apache-2.0 reference code | Apache-2.0 | **Cleared** | 12B; GPU-class, not mobile |
| FLUX.1 dev | FLUX non-commercial | FLUX non-commercial | **Rejected without commercial licence** | Requires BFL licence for commercial self-hosting |
| SDXL 1.0 | MIT (`Stability-AI/generative-models`) | CreativeML Open RAIL++-M | **Conditional** | Commercial use allowed subject to use restrictions; GPU |
| Stable Diffusion 3.5 | MIT (`Stability-AI/sd3.5`) | Stability AI Community License | **Conditional** | Free commercial use under US$1M annual revenue; Enterprise above |
| Stable Video Diffusion | MIT (`Stability-AI/generative-models`) | Stability AI Community License | **Conditional** | Free commercial use under US$1M annual revenue; short clips |
| Wan2.1 T2V-1.3B | Apache-2.0 | Apache-2.0 | **Cleared** | 8.19 GB VRAM; 5 s 480p about 4 min on RTX 4090 |
| CogVideoX-2B | Apache-2.0 | Apache-2.0 | **Cleared** | 2B; GPU; benchmark the exact diffusers configuration |
| MuseTalk | MIT | MIT, with HDTF caveat | **Conditional** | Code and weights MIT, but NOTICE asks commercial users to contact HDTF owner |
| LatentSync | Apache-2.0 | OpenRAIL++ | **Conditional** | Use restrictions; GPU; legal review |
| SadTalker | Apache-2.0 except third-party components | Check bundled components | **Conditional** | The carve-out requires a full dependency audit |
| Wav2Lip | No licence file observed | No clearance | **Rejected** | README directs commercial users to a separate API; do not use the open checkpoint |

### 2.4 Codec and content-rights caveats

- FFmpeg's copyright licence does not grant patent rights for H.264, HEVC or AAC. Patent licensing is a separate commercial question. H.264/AAC MP4 remains a required export under A-021. A-042 requires a codec-flexible export layer and defers commercial patent clearance to a qualified pre-launch legal review in the intended markets and for the actual business model. No codec patent licence is purchased now and no legal clearance is claimed.
- Model licences do not automatically clear training data, likeness rights, voice rights, music rights or output rights. Each production must carry its own rights record.
- OpenRAIL and Community licences contain use-based restrictions. Preserve the notices and do not use a restricted model for prohibited content.
- A model card can change. Pin the repository commit, model revision and licence file hash in the model registry.

---

## 3. Detailed findings

### 3.1 FFmpeg

FFmpeg is the backbone for deterministic editing and export. Use a build compiled without GPL-only and non-free components unless the project deliberately accepts GPL obligations.

Official statement:

> "FFmpeg is licensed under the GNU Lesser General Public License (LGPL) version 2.1 or later. However, FFmpeg incorporates several optional parts and optimizations that are covered by the GNU General Public License (GPL) version 2 or later. If those parts get used the GPL applies to all of FFmpeg."

Source: <https://ffmpeg.org/legal.html>

Operational decision: pin an LGPL build, record its configuration, and keep the source/notice obligations. Do not expose arbitrary FFmpeg arguments to users; construct filters server-side from a validated EDL.

#### FFmpeg.wasm is a different licence posture

The official `@ffmpeg/core` 0.12.10 package declares
**GPL-2.0-or-later**, and the official `v12.15` build enables GPL components
including x264 and x265. The `@ffmpeg/ffmpeg` wrapper is MIT, but that does not
change the core. The single-thread core is about 31 MB of WebAssembly; the
multithread core needs `SharedArrayBuffer` and cross-origin isolation, which
GitHub Pages does not provide through response headers.

Milestone 2 therefore uses the browser `MediaRecorder` API, not FFmpeg.wasm.
The core is **not bundled, not downloaded and not operational**. Bundling it is
blocked on O-030 and a GPL/LGPL compliance decision. Full evidence:
`docs/FFMPEG_WASM_EVALUATION.md`.

### 3.2 Browser media

WebCodecs and MediaRecorder are browser standards, not a replacement for a server renderer. Use them for preview, capture and fast local feedback. Do not promise that a phone can encode a multi-scene 1080p advertisement reliably.

Milestone 2 uses `MediaRecorder` for an actual, bounded local WebM render:
100 MB source, 60-second selected range, 1280 px longest edge, 30 fps, source
audio when exposed by the browser, and an explicit muted option. This is a real
output, not an edit-plan placeholder. It is not FFmpeg, not MP4 and not a
multi-scene cinematic renderer. The source is never uploaded or overwritten.
See `docs/FFMPEG_WASM_EVALUATION.md` and `docs/DECISIONS.md` A-044.

Milestone 3A reuses the same browser APIs for an ordered sequence: 6 clips,
100 MB per clip, 60 seconds per clip, 180 seconds total, 300 MB aggregate
source, 1280 px longest edge, 30 fps, optional source audio and an explicit
mute. One canvas stream and one recorder produce the sequence; clips are decoded
one at a time. This adds no dependency, no FFmpeg and no MP4. See A-045.

Mediabunny is a browser media reading/writing library under MPL-2.0. It can support preview and container work; final delivery still goes through the server renderer.

### 3.3 Speech-to-text

Whisper's code is MIT and the model card for `openai/whisper-small` declares `license: apache-2.0`. faster-whisper is MIT and can use Whisper weights. This is a suitable Phase 1 CPU path: use `small` or `base` first, then move to larger models only if the measured word error rate justifies the GPU cost.

Do not claim perfect transcription. Captions require human review, especially for names, prices, health claims and accented speech.

### 3.4 Text-to-speech

Kokoro is an 82M open-weight model with Apache-2.0 code and weights. The model card describes it as English (`language: en`) and lightweight. It is the first commercial-safe English narration candidate.

Piper has MIT code and an MIT-labelled voice repository, but each voice package can have its own provenance. Audit the exact voice and record its licence before offering it. Do not infer that "Piper" makes every voice commercial-safe.

Coqui XTTS v2 is not a default. Its model licence says:

> "This license allows only non-commercial use of a machine learning model and its outputs."

Source: <https://huggingface.co/coqui/XTTS-v2/blob/main/LICENSE.txt>

### 3.5 Translation

OPUS-MT / Marian models can be Apache-2.0; the English→Spanish card is an example. Coverage and licence vary by language pair, so the language catalogue must be built from audited model cards, not from the current UI language list.

NLLB-200 weights are CC-BY-NC-4.0 (non-commercial) and are rejected for a paid commercial path.

Argos Translate code is MIT, but model packages do not carry a uniform licence declaration. Some models were ported under CC-BY-4.0; others may have non-commercial training data. Treat unaudited Argos packages as **unverified**. LibreTranslate inherits AGPL-3.0 and uses Argos models; it is an option only with AGPL compliance and a model audit.

### 3.6 Segmentation and product photography

BiRefNet is MIT for code and the model card. It is a better default than a heuristic for product cut-outs. SAM 2 is Apache-2.0 for code and weights and can support interactive masks. Neither removes the need for a human check on edges, transparency, shadows and product truthfulness.

### 3.7 Image generation

FLUX.1 schnell is Apache-2.0 and explicitly permits personal, scientific and commercial use. Its model card says:

> "Released under the `apache-2.0` licence, the model can be used for personal, scientific, and commercial purposes."

Source: <https://huggingface.co/black-forest-labs/FLUX.1-schnell>

SDXL uses CreativeML Open RAIL++-M, which permits commercial use subject to use-based restrictions. SD 3.5 uses the Stability AI Community License: free commercial use under US$1M annual revenue; an Enterprise licence is required above that threshold. Both are GPU-class and should not be offered as free unlimited generation.

Do not use FLUX.1 dev without a commercial licence. Its weights are non-commercial.

### 3.8 Video generation

Wan2.1 T2V-1.3B is Apache-2.0 and is the most realistic first self-hosted video-generation experiment. Its model card states:

> "The T2V-1.3B model requires only 8.19 GB VRAM ... It can generate a 5-second 480P video on an RTX 4090 in about 4 minutes."

Source: <https://huggingface.co/Wan-AI/Wan2.1-T2V-1.3B>

CogVideoX-2B is also Apache-2.0. It is a second experiment, not a guaranteed production quality target. Benchmark the actual diffusers configuration and measure VRAM, latency and failure rate before publishing a price.

Stable Video Diffusion is under the Stability AI Community License: free commercial use under US$1M annual revenue, with an Enterprise licence above that threshold. It is not the first choice because the output is short and the licence is conditional.

AI video generation is **not** a browser feature. It requires a GPU worker, a queue and a cost cap.

### 3.9 Presenters and lip-sync

MuseTalk's code and weights are MIT, but its NOTICE contains a material caveat:

> "Model weight available trained on the HDTF and private dataset. Please, communicate with the HDTF owner about commercialization issues."

Source: <https://github.com/TMElyralab/MuseTalk/blob/main/NOTICE>

LatentSync's code is Apache-2.0 and its model card declares `license: openrail++`; the OpenRAIL use restrictions apply. SadTalker is Apache-2.0 "except for the third-party components listed below", so a dependency audit is mandatory. Wav2Lip has no licence file observed and its README points commercial users to a separate API; it is rejected.

No presenter model is approved for production. Consent, identity verification, disclosure and a no-presenter fallback are mandatory before any presenter feature is activated.

---

## 4. Hardware reality

| Workload | Practical hardware | Do not claim |
|---|---|---|
| Browser poster / copy | Ordinary phone or laptop | It can render a multi-scene 1080p video reliably |
| FFmpeg trim / captions / 1080p export | 2–8 vCPU worker | It is instant |
| faster-whisper small/base | CPU worker | It is as accurate as a large GPU model |
| Kokoro 82M English | CPU/GPU benchmark | It supports every language |
| BiRefNet / SAM 2 | GPU recommended | It runs comfortably on a low-end phone |
| FLUX.1 schnell (12B) | GPU-class | It is free at unlimited volume |
| Wan2.1 1.3B | 8.19 GB VRAM minimum per model card; RTX 4090 for the published 5 s 480p / ~4 min example | It produces 1080p cinematic video in seconds |
| Presenter / lip-sync | GPU | It is ready for production without consent review |

---

## 5. Official sources and exact evidence

| Claim | Quote | Official source |
|---|---|---|
| FFmpeg licence | "FFmpeg is licensed under the GNU Lesser General Public License (LGPL) version 2.1 or later." | <https://ffmpeg.org/legal.html> |
| FFmpeg GPL optional parts | "If those parts get used the GPL applies to all of FFmpeg." | <https://ffmpeg.org/legal.html> |
| Whisper code | "MIT License" | <https://github.com/openai/whisper/blob/main/LICENSE> |
| Whisper small weights | "license: apache-2.0" | <https://huggingface.co/openai/whisper-small> |
| faster-whisper | "MIT License" | <https://github.com/SYSTRAN/faster-whisper/blob/master/LICENSE> |
| Kokoro weights | "With Apache-licensed weights, Kokoro can be deployed anywhere from production environments to personal projects." | <https://huggingface.co/hexgrad/Kokoro-82M> |
| Piper code | "MIT License" | <https://github.com/rhasspy/piper/blob/master/LICENSE.md> |
| Piper voices | "license: mit" | <https://huggingface.co/rhasspy/piper-voices> |
| Coqui XTTS v2 | "This license allows only non-commercial use of a machine learning model and its outputs." | <https://huggingface.co/coqui/XTTS-v2/blob/main/LICENSE.txt> |
| NLLB-200 | "license: \"cc-by-nc-4.0\"" | <https://huggingface.co/facebook/nllb-200-distilled-600M> |
| OPUS-MT example | "license: apache-2.0" | <https://huggingface.co/Helsinki-NLP/opus-mt-en-es> |
| Argos code | "MIT License" | <https://github.com/argosopentech/argos-translate/blob/master/LICENSE> |
| LibreTranslate | "AGPL-3.0 license" | <https://github.com/LibreTranslate/LibreTranslate> |
| BiRefNet code | "MIT License" | <https://github.com/ZhengPeng7/BiRefNet/blob/main/LICENSE> |
| BiRefNet weights | "license: mit" | <https://huggingface.co/ZhengPeng7/BiRefNet> |
| SAM 2 code | "Apache License Version 2.0" | <https://github.com/facebookresearch/sam2/blob/main/LICENSE> |
| SAM 2 weights | "license: apache-2.0" | <https://huggingface.co/facebook/sam2-hiera-large> |
| FLUX.1 schnell | "Released under the `apache-2.0` licence, the model can be used for personal, scientific, and commercial purposes." | <https://huggingface.co/black-forest-labs/FLUX.1-schnell> |
| FLUX.1 dev | "This model falls under the [`FLUX.1 [dev]` Non-Commercial License]" | <https://huggingface.co/black-forest-labs/FLUX.1-dev> |
| SDXL | "CreativeML Open RAIL++-M License" | <https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/LICENSE.md> |
| Stability image code | "MIT License" | <https://github.com/Stability-AI/generative-models/blob/main/LICENSE-CODE> |
| Stability SD 3.5 code | "MIT License" | <https://github.com/Stability-AI/sd3.5/blob/main/LICENSE-CODE> |
| SD 3.5 | "Free for commercial use (up to $1M in annual revenue)" | <https://stability.ai/news-updates/introducing-stable-diffusion-3-5> |
| SVD | "generating annual revenue of less than US $1,000,000" | <https://huggingface.co/stabilityai/stable-video-diffusion-img2vid-xt/blob/main/LICENSE.md> |
| Wan2.1 | "The T2V-1.3B model requires only 8.19 GB VRAM" | <https://huggingface.co/Wan-AI/Wan2.1-T2V-1.3B> |
| CogVideoX-2B | "license: apache-2.0" | <https://huggingface.co/THUDM/CogVideoX-2b> |
| MuseTalk | "The MuseTalk 1.5 model is released under the MIT License." | <https://github.com/TMElyralab/MuseTalk/blob/main/NOTICE> |
| MuseTalk HDTF caveat | "Please, communicate with the HDTF owner about commercialization issues." | <https://github.com/TMElyralab/MuseTalk/blob/main/NOTICE> |
| LatentSync weights | "license: openrail++" | <https://huggingface.co/ByteDance/LatentSync-1.5> |
| PySceneDetect | "BSD 3-Clause License" | <https://github.com/Breakthrough/PySceneDetect/blob/main/LICENSE> |
| Mediabunny | "Mozilla Public License Version 2.0" | <https://github.com/Vanilagy/mediabunny/blob/main/LICENSE> |
| Valkey | "BSD 3-Clause License" | <https://github.com/valkey-io/valkey/blob/unstable/COPYING> |
| RabbitMQ | "RabbitMQ server and its tier 1 (core) plugins source code is licensed under the MPL 2.0." | <https://github.com/rabbitmq/rabbitmq-server/blob/main/LICENSE> |
| Celery | "Celery is licensed under The BSD License (3 Clause ...)" | <https://github.com/celery/celery/blob/main/LICENSE> |
| FastAPI | "The MIT License (MIT)" | <https://github.com/fastapi/fastapi/blob/master/LICENSE> |
| PostgreSQL | "Permission to use, copy, modify, and distribute ... for any purpose" | <https://github.com/postgres/postgres/blob/master/COPYRIGHT> |
| SeaweedFS | "Apache License Version 2.0" | <https://github.com/seaweedfs/seaweedfs/blob/master/LICENSE> |
| MinIO | "GNU AFFERO GENERAL PUBLIC LICENSE" | <https://github.com/minio/minio/blob/master/LICENSE> |
| Supabase | "Apache License Version 2.0" | <https://github.com/supabase/supabase/blob/master/LICENSE> |
| Keycloak | "Apache License Version 2.0" | <https://github.com/keycloak/keycloak/blob/main/LICENSE.txt> |

---

## 6. Required licence records

Before a provider or model is used in production, add a record with:

- component and version / commit;
- code licence and weight licence;
- licence URL and the exact file hash;
- commercial status and any revenue threshold;
- restrictions and attribution obligations;
- training-data or likeness caveats;
- hardware and cost benchmark;
- approval date and approver.

No record, no production use.
