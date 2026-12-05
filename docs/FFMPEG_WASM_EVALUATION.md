# FFmpeg.wasm evaluation for Milestone 2

**Date:** 5 December 2026
**Status:** research complete; **not bundled, not loaded and not operational**.
**Decision owner:** Godwin Jonathan.
**Related:** `docs/DECISIONS.md` A-044 and O-030; `docs/TECHNOLOGY_AND_LICENSES.md` §3.1; A-042 codec patent gate.

---

## 1. Why this evaluation exists

Milestone 2 must produce an actual edited video from the user's source footage.
The existing editor saved an edit plan only. Before adding a browser renderer we
checked whether FFmpeg.wasm could provide a full trim/transcode/mux engine
without a server and without a paid API.

The evaluation found a **licensing and practical-size problem** in the official
packages. We therefore shipped a narrower renderer built on the browser's own
`MediaRecorder` API and kept FFmpeg.wasm behind a future decision. The product
does not claim FFmpeg, MP4 or cinematic rendering.

---

## 2. Packages inspected

Versions and licence fields were read from the official npm registry metadata
and the official repository at tag `v12.15` on 5 December 2026.

| Package | Version | Licence | Size evidence |
|---|---|---|---|
| `@ffmpeg/ffmpeg` | 0.12.15 | **MIT** | Tarball 71,999 bytes |
| `@ffmpeg/core` | 0.12.10 | **GPL-2.0-or-later** | Unpacked package 64,689,644 bytes; `ffmpeg-core.wasm` 32,232,419 bytes; `ffmpeg-core.js` 112,059 bytes (UMD) |
| `@ffmpeg/core-mt` | 0.12.10 | **GPL-2.0-or-later** | Unpacked package 65,700,111 bytes; requires `SharedArrayBuffer` and cross-origin isolation |
| `@ffmpeg/util` | not selected | not audited | Do not add until a version and licence are pinned |

The wrapper is MIT. **The WebAssembly core is GPL-2.0-or-later.** The wrapper
licence does not change the core licence. The official build does not produce an
LGPL-only browser core by default.

---

## 3. What the official build contains

The official `v12.15` build file pins:

- FFmpeg `n5.1.4`.
- Emscripten `3.1.40`.
- x264 `4-cores`, x265 `3.4`, libvpx `v1.13.1`, LAME, Ogg, Theora, Opus,
  Vorbis, zlib, libwebp, FreeType, FriBidi, HarfBuzz, libass and zimg.
- FFmpeg configured with `--enable-gpl`, `--enable-libx264` and
  `--enable-libx265`.

x264 and x265 are GPL components. The resulting core therefore carries GPL
obligations, not the LGPL posture that the project's native FFmpeg plan records
for a build without `--enable-gpl`.

---

## 4. Licence implications

This is an engineering summary, not legal advice.

1. **Distributing the GPL core is not the same as using FFmpeg as a separate
   server tool.** If the core is shipped to users as part of the application,
   the distributor must satisfy the GPL for the core and the combined work:
   source availability, notices, licence text and any modifications.
2. **A future commercial product needs a deliberate compliance decision.**
   Options include a GPL-compliant distribution, a separately built LGPL core,
   or a native/server renderer that keeps the GPL boundary outside the browser
   bundle. Each option needs review before launch.
3. **H.264/AAC patent licensing is a separate question.** A GPL core does not
   grant codec patent rights. The current MediaRecorder output is WebM
   (VP8/VP9 + Opus where supported); MP4/H.264 remains behind A-042's
   pre-launch legal gate.
4. **Do not fetch the core from a third-party CDN at runtime.** That would add
   availability, privacy, CSP and source-offer problems. If the founder approves
   FFmpeg.wasm later, self-host a pinned core and its licence/source materials.
5. **Do not describe the current renderer as FFmpeg.** It is a browser
   `MediaRecorder` adapter with a different quality and format profile.

**Decision:** do not bundle FFmpeg.wasm until the founder decides O-030.

---

## 5. Practical browser constraints

| Constraint | Finding |
|---|---|
| Download size | The single-thread core is about **31 MB** of WebAssembly plus the JS loader. That is a large first-use download, especially on mobile. |
| Memory | WebAssembly has a theoretical 2 GB limit, but real device memory and copies of input/output are much lower. A 500 MB source is not a realistic browser-render target. |
| Speed | The project's own performance notes and the FFmpeg.wasm documentation both warn that WebAssembly is slower than native FFmpeg. A 60-second 1080p clip can take minutes. |
| Multithreading | `core-mt` needs `SharedArrayBuffer`, which needs COOP/COEP cross-origin isolation. GitHub Pages does not provide custom response headers; a service-worker workaround adds complexity and risk. |
| Browser support | Current desktop Chrome, Edge and Firefox are the realistic targets. Safari and mobile browsers need separate testing. The current app already treats video generation as desktop-first. |
| Content Security Policy | The current site CSP does not allow `wasm-unsafe-eval` or a worker created from a blob. Changing it needs a security review. |
| File limits | The FFmpeg.wasm FAQ describes a 2 GB hard WebAssembly limit, not a supported product limit. Product limits must be much lower and tested. |

---

## 6. What was shipped instead

`site/studio-renderer.js` is a local adapter with these limits:

- Source: **100 MB** maximum for browser rendering.
- Selected range: **60 seconds** maximum.
- Output: **1280 px** longest edge, 30 fps, WebM.
- Audio: source audio is captured when the browser exposes it; the user can
  render muted.
- Source: read locally, never uploaded, never overwritten.
- Output: a WebM blob with a download filename ending in `-trim.webm`.
- Failure: explicit error messages; no false success state.
- Cancel: stops the recorder and clears the partial result.

The adapter boundary (`createController`, `render`, `buildRenderPlan`) is where a
future native FFmpeg worker or approved FFmpeg.wasm core can be added. Replacing
the engine must not change the source/edit/output separation.

---

## 7. Open founder decision O-030

**Question:** should the GPL-2.0-or-later FFmpeg.wasm core be bundled, and if so
which compliance route is approved: GPL distribution, a separately built LGPL
core, or a native/server renderer?

This blocks bundling FFmpeg.wasm. It does not block the current MediaRecorder
renderer. No FFmpeg package, core or CDN is downloaded by the application.

---

## 8. Sources

Retrieved 5 December 2026:

- FFmpeg.wasm FAQ, licence and input-size sections:
  <https://ffmpegwasm.netlify.app/docs/faq>
- FFmpeg.wasm overview and core package descriptions:
  <https://ffmpegwasm.netlify.app/docs/overview>
- FFmpeg.wasm usage and `~31 MB` core load note:
  <https://ffmpegwasm.netlify.app/docs/getting-started/usage>
- Official repository build file at `v12.15`:
  <https://github.com/ffmpegwasm/ffmpeg.wasm/blob/v12.15/Dockerfile>
- `@ffmpeg/core` package metadata:
  <https://www.npmjs.com/package/@ffmpeg/core/v/0.12.10>
- `@ffmpeg/core-mt` package metadata:
  <https://www.npmjs.com/package/@ffmpeg/core-mt/v/0.12.10>
- `@ffmpeg/ffmpeg` package metadata:
  <https://www.npmjs.com/package/@ffmpeg/ffmpeg/v/0.12.15>

## Milestone 3A note (2 Dec 2026)

Milestone 3A reuses the same browser `MediaRecorder` adapter for an ordered
sequence of up to six clips. It adds no FFmpeg, no GPL core, no MP4 and no new
dependency. The aggregate limits are recorded in A-045 and
`docs/TEST_REGISTER.md`. This evaluation and O-030 remain unchanged.
