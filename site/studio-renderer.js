/*
 * GOLDEN AI ADVERTISING STUDIO — local video renderer
 * Milestones 2–3A · MediaRecorder WebM adapter for one clip or an ordered sequence
 * Founder: Godwin Jonathan
 *
 * This adapter renders the selected source range or ordered clip sequence
 * locally. It does not upload or modify the sources and does not claim MP4 or
 * FFmpeg support. The adapter boundary lets a future native FFmpeg worker
 * replace this engine.
 */

(function (global) {
    "use strict";

    const ENGINE = "mediarecorder-webm";
    const MAX_RENDER_BYTES = 100 * 1024 * 1024;
    const MAX_RENDER_SECONDS = 60;
    const MAX_OUTPUT_DIMENSION = 1280;
    const FPS = 30;
    const MIN_RENDER_SECONDS = 0.1;
    const MAX_SEQUENCE_CLIPS = 6;
    const MAX_SEQUENCE_SECONDS = 180;
    const MAX_SEQUENCE_BYTES = 300 * 1024 * 1024;
    const VIDEO_EXTENSION = /\.(mp4|m4v|mov|webm|ogv|ogg|3gp|3g2)$/i;

    const ERROR_TEXT = {
        "missing-source": "Choose a source video before rendering.",
        "empty-source": "The source video is empty.",
        "source-too-large": "This source is larger than the approved 100 MB browser-render limit. Keep the source and use the edit plan, or render a smaller file.",
        "unsupported-type": "Choose a video file such as MP4, WebM, MOV, M4V, OGG or 3GP.",
        "missing-video-element": "The source preview is not available. Reload the page and select the video again.",
        "duration-unreadable": "The source duration is unavailable.",
        "range-unreadable": "The trim range could not be read.",
        "range-invalid": "The trim end must be later than the trim start.",
        "range-too-short": "The selected range is too short to render.",
        "range-outside-source": "The selected range is outside the source video.",
        "range-too-long": "The selected range is longer than the approved 60-second browser-render limit.",
        "dimensions-unreadable": "The source dimensions are unavailable.",
        "unsupported-browser": "This browser does not support local WebM rendering. Try a current desktop Chrome, Edge or Firefox.",
        "audio-capture-unsupported": "This browser cannot capture the source audio. Render muted, or use a browser with MediaRecorder audio capture.",
        "no-canvas": "The browser could not create the rendering canvas.",
        "no-canvas-stream": "The browser could not capture the rendering canvas.",
        "no-supported-codec": "This browser has no supported WebM recording codec.",
        "recorder-create-failed": "The browser could not start the local recorder.",
        "recorder-start-failed": "The local recorder did not start.",
        "recorder-error": "The local recorder reported an error.",
        "playback-blocked": "The browser blocked source playback. Press play once, then try again.",
        "render-empty": "The renderer produced an empty file. Try a different source or browser.",
        "missing-clips": "Choose at least one clip before rendering a sequence.",
        "too-many-clips": "A sequence can contain at most 6 clips. Remove a clip and try again.",
        "sequence-too-long": "The selected clips total more than the 180-second sequence limit. Shorten the trims or remove a clip.",
        "sequence-too-large": "The selected clips total more than the 300 MB sequence limit. Use smaller clips or remove one.",
        "clip-missing-source": "One clip is missing its source file.",
        "clip-missing-url": "One clip is missing its local preview URL. Reload the page and select the clips again."
    };

    function errorMessage(code) {
        if (code && typeof code === "object") {
            return code.message || ERROR_TEXT[code.code] || "The render failed.";
        }
        return ERROR_TEXT[code] || String(code || "The render failed.");
    }

    function makeError(code, detail) {
        const error = new Error(errorMessage(code));
        error.code = code;
        error.detail = detail || "";
        return error;
    }

    function targetDimensions(width, height, maxDimension) {
        const sourceWidth = Number(width);
        const sourceHeight = Number(height);
        if (!Number.isFinite(sourceWidth) || !Number.isFinite(sourceHeight) || sourceWidth <= 0 || sourceHeight <= 0) {
            return { width: 0, height: 0 };
        }
        const cap = Number.isFinite(Number(maxDimension)) && Number(maxDimension) > 0
            ? Number(maxDimension)
            : MAX_OUTPUT_DIMENSION;
        const scale = Math.min(1, cap / Math.max(sourceWidth, sourceHeight));
        const even = function (value) {
            return Math.max(2, Math.round(value / 2) * 2);
        };
        return {
            width: even(sourceWidth * scale),
            height: even(sourceHeight * scale)
        };
    }

    function chooseMimeType(hasAudio, isTypeSupported) {
        const candidates = hasAudio
            ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
            : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
        if (typeof isTypeSupported !== "function") return "video/webm";
        for (let index = 0; index < candidates.length; index += 1) {
            if (isTypeSupported(candidates[index])) return candidates[index];
        }
        return null;
    }

    function renderFilename(name) {
        const base = String(name || "product-video")
            .replace(/\.[^.]+$/, "")
            .replace(/[^a-z0-9._-]+/gi, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 80) || "product-video";
        return base + "-trim.webm";
    }

    function validateRenderRequest(request) {
        const errors = [];
        const file = request && request.file;
        const size = file && Number.isFinite(Number(file.size)) ? Number(file.size) : 0;
        const name = file && typeof file.name === "string" ? file.name : "";
        const type = file && typeof file.type === "string" ? file.type : "";
        const start = request ? Number(request.start) : NaN;
        const end = request ? Number(request.end) : NaN;
        const duration = request ? Number(request.duration) : NaN;
        const width = request ? Number(request.width) : NaN;
        const height = request ? Number(request.height) : NaN;

        if (!file) {
            errors.push("missing-source");
        } else {
            if (size <= 0) errors.push("empty-source");
            if (size > MAX_RENDER_BYTES) errors.push("source-too-large");
            const hasVideoMime = /^video\//i.test(type);
            const hasOtherMime = Boolean(type) && !hasVideoMime && !/^application\/octet-stream$/i.test(type);
            if (!hasVideoMime && (!VIDEO_EXTENSION.test(name) || hasOtherMime)) errors.push("unsupported-type");
        }

        if (!Number.isFinite(duration) || duration <= 0) {
            errors.push("duration-unreadable");
        }
        if (!Number.isFinite(start) || !Number.isFinite(end)) {
            errors.push("range-unreadable");
        } else if (start < 0 || end <= start) {
            errors.push("range-invalid");
        } else if (end - start < MIN_RENDER_SECONDS) {
            errors.push("range-too-short");
        } else if (Number.isFinite(duration) && end > duration + 0.05) {
            errors.push("range-outside-source");
        } else if (end - start > MAX_RENDER_SECONDS) {
            errors.push("range-too-long");
        }

        if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
            errors.push("dimensions-unreadable");
        }

        return { ok: errors.length === 0, errors: errors };
    }

    function buildRenderPlan(request) {
        const dimensions = targetDimensions(
            request && request.width,
            request && request.height,
            MAX_OUTPUT_DIMENSION
        );
        const muted = Boolean(request && request.muted);
        return {
            engine: ENGINE,
            source: {
                name: request && request.file ? String(request.file.name || "") : "",
                size: request && request.file && Number.isFinite(Number(request.file.size)) ? Number(request.file.size) : 0,
                fingerprint: request && request.sourceFingerprint ? String(request.sourceFingerprint) : ""
            },
            edit: {
                start: request ? Number(request.start) : 0,
                end: request ? Number(request.end) : 0,
                muted: muted
            },
            render: {
                width: dimensions.width,
                height: dimensions.height,
                fps: FPS,
                audio: !muted,
                maxBytes: MAX_RENDER_BYTES,
                maxSeconds: MAX_RENDER_SECONDS,
                output: "webm"
            },
            output: {
                kind: "rendered-video",
                filename: renderFilename(request && request.file ? request.file.name : "")
            }
        };
    }

    function detectSupport(env) {
        const scope = env || global;
        const canvas = scope.document && typeof scope.document.createElement === "function"
            ? scope.document.createElement("canvas")
            : null;
        return {
            mediaRecorder: typeof scope.MediaRecorder === "function",
            mediaStream: typeof scope.MediaStream === "function",
            canvasCapture: Boolean(canvas && typeof canvas.captureStream === "function")
        };
    }

    function canRender(env) {
        const support = detectSupport(env);
        return support.mediaRecorder && support.mediaStream && support.canvasCapture;
    }

    function drawContained(ctx, video, width, height) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, width, height);
        const sourceWidth = Number(video.videoWidth) || 0;
        const sourceHeight = Number(video.videoHeight) || 0;
        if (!sourceWidth || !sourceHeight) return;
        const scale = Math.min(width / sourceWidth, height / sourceHeight);
        const drawWidth = Math.max(1, Math.round(sourceWidth * scale));
        const drawHeight = Math.max(1, Math.round(sourceHeight * scale));
        const x = Math.round((width - drawWidth) / 2);
        const y = Math.round((height - drawHeight) / 2);
        try {
            ctx.drawImage(video, x, y, drawWidth, drawHeight);
        } catch (error) {
            // A frame may not be ready yet; the next animation frame retries.
        }
    }

    function targetSequenceDimensions(clips) {
        const first = Array.isArray(clips) ? clips[0] : null;
        if (!first) return { width: 0, height: 0 };
        return targetDimensions(first.width, first.height, MAX_OUTPUT_DIMENSION);
    }

    function renderSequenceFilename(clips) {
        const first = Array.isArray(clips) ? clips[0] : null;
        const base = first && first.file && first.file.name
            ? String(first.file.name).replace(/\.[^.]+$/, "")
            : "product-sequence";
        const safe = base
            .replace(/[^a-z0-9._-]+/gi, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 70) || "product-sequence";
        return safe + "-sequence-trim.webm";
    }

    function validateSequenceRequest(request) {
        const errors = [];
        const clips = request && Array.isArray(request.clips) ? request.clips : [];
        if (clips.length === 0) errors.push("missing-clips");
        if (clips.length > MAX_SEQUENCE_CLIPS) errors.push("too-many-clips");

        let totalDuration = 0;
        let totalBytes = 0;
        clips.forEach(function (clip) {
            if (!clip || !clip.file) {
                errors.push("clip-missing-source");
                return;
            }
            if (!clip.url) errors.push("clip-missing-url");
            const size = Number(clip.file.size);
            if (Number.isFinite(size)) totalBytes += size;
            const rawStart = clip.start !== undefined && clip.start !== null ? clip.start : clip.trimStart;
            const rawEnd = clip.end !== undefined && clip.end !== null ? clip.end : clip.trimEnd;
            const start = Number(rawStart);
            const end = Number(rawEnd);
            if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
                totalDuration += end - start;
            }
            const check = validateRenderRequest({
                file: clip.file,
                start: rawStart,
                end: rawEnd,
                duration: clip.duration,
                width: clip.width,
                height: clip.height,
                muted: Boolean(request && request.muted)
            });
            check.errors.forEach(function (code) {
                if (errors.indexOf(code) === -1) errors.push(code);
            });
        });

        if (totalDuration > MAX_SEQUENCE_SECONDS) errors.push("sequence-too-long");
        if (totalBytes > MAX_SEQUENCE_BYTES) errors.push("sequence-too-large");

        return {
            ok: errors.length === 0,
            errors: errors,
            totalDuration: totalDuration,
            totalBytes: totalBytes
        };
    }

    function createSequenceController(request) {
        let cancel = function () {};
        const promise = new Promise(function (resolve, reject) {
            const validation = validateSequenceRequest(request);
            if (!validation.ok) {
                reject(makeError(validation.errors[0]));
                return;
            }
            if (!canRender()) {
                reject(makeError("unsupported-browser"));
                return;
            }

            const clips = request.clips.slice();
            const totalDuration = validation.totalDuration;
            const dimensions = targetSequenceDimensions(clips);
            if (!dimensions.width || !dimensions.height) {
                reject(makeError("dimensions-unreadable"));
                return;
            }

            const canvas = document.createElement("canvas");
            canvas.width = dimensions.width;
            canvas.height = dimensions.height;
            const ctx = canvas.getContext("2d", { alpha: false });
            if (!ctx) {
                reject(makeError("no-canvas"));
                return;
            }

            const video = document.createElement("video");
            video.playsInline = true;
            video.preload = "auto";
            video.muted = true;
            video.volume = 0;

            const audioExpected = !request.muted && clips.some(function (clip) {
                return clip.hasAudio === true;
            });
            let audioContext = null;
            let audioDestination = null;
            let mediaSource = null;
            let canvasStream = null;
            let outputStream = null;
            let recorder = null;
            let frameRequest = 0;
            let completed = 0;
            let finished = false;
            let cancelled = false;
            let stopped = false;
            const chunks = [];

            function reportStatus(message, state) {
                if (typeof request.onStatus === "function") {
                    try { request.onStatus(message, state || ""); } catch (error) { /* UI callback must not stop rendering. */ }
                }
            }

            function reportProgress(ratio, current, total) {
                if (typeof request.onProgress === "function") {
                    try {
                        request.onProgress({
                            ratio: Math.max(0, Math.min(1, ratio)),
                            current: Math.max(0, current),
                            duration: Math.max(0, total)
                        });
                    } catch (error) { /* UI callback must not stop rendering. */ }
                }
            }

            function cleanup() {
                if (frameRequest) {
                    cancelAnimationFrame(frameRequest);
                    frameRequest = 0;
                }
                try { video.pause(); } catch (error) { /* The source is already stopped. */ }
                try {
                    video.removeAttribute("src");
                    video.load();
                } catch (error) { /* The preview is already empty. */ }
                if (outputStream) {
                    outputStream.getTracks().forEach(function (track) {
                        try { track.stop(); } catch (error) { /* Track is already stopped. */ }
                    });
                }
                if (canvasStream) {
                    canvasStream.getTracks().forEach(function (track) {
                        try { track.stop(); } catch (error) { /* Track is already stopped. */ }
                    });
                }
                if (mediaSource) {
                    try { mediaSource.disconnect(); } catch (error) { /* The source is already disconnected. */ }
                }
                if (audioContext) {
                    try { audioContext.close(); } catch (error) { /* The context is already closed. */ }
                }
            }

            function finishCancelled() {
                if (finished) return;
                finished = true;
                cleanup();
                resolve({ cancelled: true, rendered: false, engine: ENGINE });
            }

            function fail(code, detail) {
                if (finished) return;
                finished = true;
                cleanup();
                try {
                    if (recorder && recorder.state !== "inactive") recorder.stop();
                } catch (error) { /* The recorder is already stopped. */ }
                reject(makeError(code, detail));
            }

            function stop() {
                if (stopped) return;
                stopped = true;
                if (frameRequest) {
                    cancelAnimationFrame(frameRequest);
                    frameRequest = 0;
                }
                try {
                    if (!recorder || recorder.state === "inactive") {
                        finishCancelled();
                    } else {
                        recorder.stop();
                    }
                } catch (error) {
                    finishCancelled();
                }
            }

            cancel = function () {
                if (finished) return;
                cancelled = true;
                reportStatus("Cancelling the sequence render…", "warn");
                stop();
            };

            function waitForEvent(name, timeout) {
                return new Promise(function (resolveEvent, rejectEvent) {
                    let timer = 0;
                    function cleanupListener() {
                        if (timer) clearTimeout(timer);
                        video.removeEventListener(name, onEvent);
                        video.removeEventListener("error", onError);
                    }
                    function onEvent() {
                        cleanupListener();
                        resolveEvent();
                    }
                    function onError() {
                        cleanupListener();
                        rejectEvent(makeError("playback-blocked"));
                    }
                    video.addEventListener(name, onEvent, { once: true });
                    video.addEventListener("error", onError, { once: true });
                    timer = setTimeout(function () {
                        cleanupListener();
                        rejectEvent(makeError("playback-blocked", "Timed out waiting for " + name + "."));
                    }, timeout || 10000);
                });
            }

            async function loadClip(clip, index) {
                reportStatus("Loading clip " + (index + 1) + " of " + clips.length + "…", "warn");
                video.pause();
                video.src = clip.url;
                video.muted = !audioExpected;
                video.volume = audioExpected ? 1 : 0;
                video.load();
                await waitForEvent("loadedmetadata", 10000);
                const start = Math.max(0, Math.min(Number(clip.start), (Number(video.duration) || Number(clip.end)) - 0.01));
                if (Math.abs(video.currentTime - start) > 0.03) {
                    const seeked = waitForEvent("seeked", 10000);
                    video.currentTime = start;
                    await seeked;
                }
                if (finished || cancelled) return false;
                await video.play();
                return true;
            }

            function drawClip(clip) {
                return new Promise(function (resolveDraw) {
                    const clipDuration = Math.max(0, Number(clip.end) - Number(clip.start));
                    function tick() {
                        if (finished || cancelled) {
                            resolveDraw();
                            return;
                        }
                        drawContained(ctx, video, dimensions.width, dimensions.height);
                        const current = Math.max(0, Math.min(Number(video.currentTime), Number(clip.end)) - Number(clip.start));
                        const elapsed = completed + Math.min(current, clipDuration);
                        reportProgress(totalDuration > 0 ? elapsed / totalDuration : 0, elapsed, totalDuration);
                        if (Number(video.currentTime) >= Number(clip.end) - 0.03 || video.ended) {
                            try { video.pause(); } catch (error) { /* The clip is already paused. */ }
                            completed += Math.max(0, Math.min(Number(video.currentTime), Number(clip.end)) - Number(clip.start));
                            resolveDraw();
                            return;
                        }
                        frameRequest = requestAnimationFrame(tick);
                    }
                    tick();
                });
            }

            async function run() {
                try {
                    canvasStream = canvas.captureStream(FPS);
                } catch (error) {
                    fail("no-canvas-stream");
                    return;
                }

                if (audioExpected) {
                    const AudioContextClass = global.AudioContext || global.webkitAudioContext;
                    if (!AudioContextClass) {
                        fail("audio-capture-unsupported");
                        return;
                    }
                    try {
                        audioContext = new AudioContextClass();
                        await audioContext.resume();
                        mediaSource = audioContext.createMediaElementSource(video);
                        audioDestination = audioContext.createMediaStreamDestination();
                        mediaSource.connect(audioDestination);
                    } catch (error) {
                        fail("audio-capture-unsupported", error && error.message ? error.message : "");
                        return;
                    }
                }

                const outputTracks = canvasStream.getVideoTracks().slice();
                if (audioExpected && audioDestination) {
                    outputTracks.push.apply(outputTracks, audioDestination.stream.getAudioTracks());
                }
                outputStream = new MediaStream(outputTracks);
                const mimeType = chooseMimeType(
                    audioExpected,
                    typeof MediaRecorder.isTypeSupported === "function"
                        ? MediaRecorder.isTypeSupported.bind(MediaRecorder)
                        : null
                );
                if (!mimeType) {
                    fail("no-supported-codec");
                    return;
                }
                try {
                    recorder = new MediaRecorder(outputStream, {
                        mimeType: mimeType,
                        videoBitsPerSecond: 4000000,
                        audioBitsPerSecond: 128000
                    });
                } catch (error) {
                    fail("recorder-create-failed", error && error.message ? error.message : "");
                    return;
                }

                recorder.ondataavailable = function (event) {
                    if (event.data && event.data.size > 0) chunks.push(event.data);
                };
                recorder.onerror = function (event) {
                    const detail = event && event.error && event.error.name ? event.error.name : "";
                    fail("recorder-error", detail);
                };
                recorder.onstop = function () {
                    if (cancelled) {
                        finishCancelled();
                        return;
                    }
                    if (!chunks.length) {
                        fail("render-empty");
                        return;
                    }
                    const recordedType = recorder.mimeType || mimeType;
                    const blob = new Blob(chunks, { type: recordedType.split(";")[0] || "video/webm" });
                    const finish = function (finalBlob) {
                        if (finished) return;
                        if (!finalBlob || !finalBlob.size) {
                            fail("render-empty");
                            return;
                        }
                        finished = true;
                        cleanup();
                        resolve({
                            cancelled: false,
                            rendered: true,
                            engine: ENGINE,
                            blob: finalBlob,
                            filename: renderSequenceFilename(clips),
                            mimeType: recordedType,
                            width: dimensions.width,
                            height: dimensions.height,
                            duration: totalDuration,
                            requestedDuration: totalDuration,
                            size: finalBlob.size,
                            audioIncluded: audioExpected,
                            muted: Boolean(request.muted),
                            clipCount: clips.length,
                            clips: clips.map(function (clip) {
                                return {
                                    name: clip.file.name,
                                    size: clip.file.size,
                                    start: Number(clip.start),
                                    end: Number(clip.end)
                                };
                            }),
                            createdAt: new Date().toISOString()
                        });
                    };
                    if (global.GOLDEN_STUDIO_VIDEO && typeof global.GOLDEN_STUDIO_VIDEO.fixDuration === "function") {
                        global.GOLDEN_STUDIO_VIDEO.fixDuration(blob, totalDuration * 1000)
                            .then(finish)
                            .catch(function () { finish(blob); });
                    } else {
                        finish(blob);
                    }
                };

                reportProgress(0, 0, totalDuration);
                reportStatus("Preparing the clip sequence…", "warn");
                try {
                    recorder.start(250);
                } catch (error) {
                    fail("recorder-start-failed", error && error.message ? error.message : "");
                    return;
                }

                for (let index = 0; index < clips.length; index += 1) {
                    if (finished || cancelled) return;
                    const clip = clips[index];
                    try {
                        const loaded = await loadClip(clip, index);
                        if (!loaded || finished || cancelled) return;
                        reportStatus("Rendering clip " + (index + 1) + " of " + clips.length + " locally…", "warn");
                        await drawClip(clip);
                    } catch (error) {
                        fail(error && error.code ? error.code : "playback-blocked", error && error.message ? error.message : "");
                        return;
                    }
                }

                if (finished || cancelled) return;
                reportStatus("Finalising the sequence WebM…", "warn");
                try {
                    if (recorder.state !== "inactive") recorder.stop();
                } catch (error) {
                    fail("recorder-error", error && error.message ? error.message : "");
                }
            }

            run().catch(function (error) {
                fail(error && error.code ? error.code : "recorder-error", error && error.message ? error.message : "");
            });
        });

        return {
            promise: promise,
            cancel: function () { cancel(); }
        };
    }

    function renderSequence(request) {
        return createSequenceController(request).promise;
    }

    function createController(request) {
        let cancel = function () {};
        const promise = new Promise(function (resolve, reject) {
            const validation = validateRenderRequest(request);
            if (!validation.ok) {
                reject(makeError(validation.errors[0]));
                return;
            }

            if (!canRender()) {
                reject(makeError("unsupported-browser"));
                return;
            }

            const video = request && request.video;
            if (!video || typeof video.play !== "function") {
                reject(makeError("missing-video-element"));
                return;
            }

            const warnings = [];
            let sourceStream = null;
            try {
                if (typeof video.captureStream === "function") {
                    sourceStream = video.captureStream();
                } else if (typeof video.mozCaptureStream === "function") {
                    sourceStream = video.mozCaptureStream();
                }
            } catch (error) {
                sourceStream = null;
            }

            if (!request.muted && !sourceStream) {
                reject(makeError("audio-capture-unsupported"));
                return;
            }

            const audioTracks = request.muted || !sourceStream ? [] : sourceStream.getAudioTracks();
            if (!request.muted && audioTracks.length === 0) {
                warnings.push("no-audio-track");
            }

            const canvas = document.createElement("canvas");
            const dimensions = targetDimensions(request.width, request.height, MAX_OUTPUT_DIMENSION);
            canvas.width = dimensions.width;
            canvas.height = dimensions.height;
            const ctx = canvas.getContext("2d", { alpha: false });
            if (!ctx) {
                reject(makeError("no-canvas"));
                return;
            }

            let canvasStream = null;
            try {
                canvasStream = canvas.captureStream(FPS);
            } catch (error) {
                reject(makeError("no-canvas-stream"));
                return;
            }

            const outputStream = new MediaStream(
                canvasStream.getVideoTracks().concat(audioTracks)
            );
            const mimeType = chooseMimeType(
                audioTracks.length > 0,
                typeof MediaRecorder.isTypeSupported === "function"
                    ? MediaRecorder.isTypeSupported.bind(MediaRecorder)
                    : null
            );
            if (!mimeType) {
                reject(makeError("no-supported-codec"));
                return;
            }

            let recorder = null;
            try {
                recorder = new MediaRecorder(outputStream, {
                    mimeType: mimeType,
                    videoBitsPerSecond: 4000000,
                    audioBitsPerSecond: 128000
                });
            } catch (error) {
                reject(makeError("recorder-create-failed", error.message));
                return;
            }

            const chunks = [];
            const originalMuted = Boolean(video.muted);
            const originalVolume = Number(video.volume);
            let frameRequest = 0;
            let progressTimer = 0;
            let stopped = false;
            let cancelled = false;
            let finished = false;

            if (request.muted) {
                video.muted = true;
            } else {
                video.muted = false;
                video.volume = 1;
            }

            function reportStatus(message, state) {
                if (typeof request.onStatus === "function") {
                    try { request.onStatus(message, state || ""); } catch (error) { /* UI callback must not stop rendering. */ }
                }
            }

            function reportProgress(ratio, current, total) {
                if (typeof request.onProgress === "function") {
                    try {
                        request.onProgress({
                            ratio: Math.max(0, Math.min(1, ratio)),
                            current: Math.max(0, current),
                            duration: Math.max(0, total)
                        });
                    } catch (error) { /* UI callback must not stop rendering. */ }
                }
            }

            function cleanup() {
                if (frameRequest) {
                    cancelAnimationFrame(frameRequest);
                    frameRequest = 0;
                }
                if (progressTimer) {
                    clearInterval(progressTimer);
                    progressTimer = 0;
                }
                try { video.pause(); } catch (error) { /* The source is already stopped. */ }
                outputStream.getTracks().forEach(function (track) {
                    try { track.stop(); } catch (error) { /* Track is already stopped. */ }
                });
                if (canvasStream) {
                    canvasStream.getTracks().forEach(function (track) {
                        try { track.stop(); } catch (error) { /* Track is already stopped. */ }
                    });
                }
                if (sourceStream) {
                    sourceStream.getTracks().forEach(function (track) {
                        try { track.stop(); } catch (error) { /* Track is already stopped. */ }
                    });
                }
                try {
                    video.muted = originalMuted;
                    video.volume = originalVolume;
                } catch (error) { /* Restoring preview state is best effort. */ }
            }

            function finishCancelled() {
                if (finished) return;
                finished = true;
                cleanup();
                resolve({ cancelled: true, rendered: false, engine: ENGINE });
            }

            function fail(code, detail) {
                if (finished) return;
                finished = true;
                cleanup();
                try {
                    if (recorder.state !== "inactive") recorder.stop();
                } catch (error) { /* The recorder is already stopped. */ }
                reject(makeError(code, detail));
            }

            function stop() {
                if (stopped) return;
                stopped = true;
                if (frameRequest) {
                    cancelAnimationFrame(frameRequest);
                    frameRequest = 0;
                }
                if (progressTimer) {
                    clearInterval(progressTimer);
                    progressTimer = 0;
                }
                try {
                    if (recorder.state === "inactive") {
                        finishCancelled();
                    } else {
                        recorder.stop();
                    }
                } catch (error) {
                    finishCancelled();
                }
            }

            cancel = function () {
                if (finished) return;
                cancelled = true;
                reportStatus("Cancelling the local render…", "warn");
                stop();
            };

            recorder.ondataavailable = function (event) {
                if (event.data && event.data.size > 0) chunks.push(event.data);
            };

            recorder.onerror = function (event) {
                const detail = event && event.error && event.error.name ? event.error.name : "";
                fail("recorder-error", detail);
            };

            recorder.onstop = function () {
                if (cancelled) {
                    finishCancelled();
                    return;
                }
                if (!chunks.length) {
                    fail("render-empty");
                    return;
                }
                const recordedType = recorder.mimeType || mimeType;
                const blob = new Blob(chunks, { type: recordedType.split(";")[0] || "video/webm" });
                const actualEnd = Math.min(request.end, Number(video.duration) || request.end);
                const actualDuration = Math.max(MIN_RENDER_SECONDS, actualEnd - request.start);
                const finish = function (finalBlob) {
                    if (finished) return;
                    if (!finalBlob || !finalBlob.size) {
                        fail("render-empty");
                        return;
                    }
                    finished = true;
                    cleanup();
                    resolve({
                        cancelled: false,
                        rendered: true,
                        engine: ENGINE,
                        blob: finalBlob,
                        filename: renderFilename(request.file.name),
                        mimeType: recordedType,
                        width: dimensions.width,
                        height: dimensions.height,
                        duration: actualDuration,
                        requestedDuration: request.end - request.start,
                        size: finalBlob.size,
                        audioIncluded: audioTracks.length > 0,
                        muted: Boolean(request.muted),
                        trimStart: request.start,
                        trimEnd: request.end,
                        source: {
                            name: request.file.name,
                            size: request.file.size,
                            lastModified: request.file.lastModified,
                            fingerprint: request.sourceFingerprint || ""
                        },
                        warnings: warnings.slice(),
                        createdAt: new Date().toISOString()
                    });
                };
                if (global.GOLDEN_STUDIO_VIDEO && typeof global.GOLDEN_STUDIO_VIDEO.fixDuration === "function") {
                    global.GOLDEN_STUDIO_VIDEO.fixDuration(blob, actualDuration * 1000)
                        .then(finish)
                        .catch(function () { finish(blob); });
                } else {
                    finish(blob);
                }
            };

            function drawFrame() {
                if (finished || cancelled) return;
                drawContained(ctx, video, dimensions.width, dimensions.height);
                const total = request.end - request.start;
                const current = Math.max(0, Math.min(video.currentTime, request.end) - request.start);
                reportProgress(total > 0 ? current / total : 0, current, total);
                if (video.currentTime >= request.end - 0.03 || video.ended) {
                    stop();
                    return;
                }
                frameRequest = requestAnimationFrame(drawFrame);
            }

            function beginPlayback() {
                if (finished || cancelled) return;
                let playResult = null;
                try {
                    playResult = video.play();
                } catch (error) {
                    fail("playback-blocked", error.message);
                    return;
                }
                Promise.resolve(playResult).then(function () {
                    if (finished || cancelled) return;
                    try {
                        recorder.start(250);
                    } catch (error) {
                        fail("recorder-start-failed", error.message);
                        return;
                    }
                    reportStatus("Rendering the selected range locally…", "warn");
                    drawFrame();
                    progressTimer = setInterval(function () {
                        if (finished || cancelled) return;
                        if (video.currentTime >= request.end - 0.03 || video.ended) stop();
                    }, 100);
                }).catch(function (error) {
                    fail("playback-blocked", error && error.message ? error.message : "");
                });
            }

            reportProgress(0, 0, request.end - request.start);
            reportStatus("Preparing the source range…", "warn");
            try { video.pause(); } catch (error) { /* The preview may already be paused. */ }

            const targetStart = Math.max(0, Math.min(request.start, (Number(video.duration) || request.end) - 0.01));
            if (Math.abs(video.currentTime - targetStart) < 0.05) {
                beginPlayback();
            } else {
                const onSeeked = function () {
                    video.removeEventListener("seeked", onSeeked);
                    beginPlayback();
                };
                video.addEventListener("seeked", onSeeked);
                video.currentTime = targetStart;
            }
        });

        return {
            promise: promise,
            cancel: function () { cancel(); }
        };
    }

    function render(request) {
        return createController(request).promise;
    }

    global.GOLDEN_STUDIO_RENDERER = Object.freeze({
        ENGINE: ENGINE,
        MAX_RENDER_BYTES: MAX_RENDER_BYTES,
        MAX_RENDER_SECONDS: MAX_RENDER_SECONDS,
        MAX_OUTPUT_DIMENSION: MAX_OUTPUT_DIMENSION,
        FPS: FPS,
        MIN_RENDER_SECONDS: MIN_RENDER_SECONDS,
        MAX_SEQUENCE_CLIPS: MAX_SEQUENCE_CLIPS,
        MAX_SEQUENCE_SECONDS: MAX_SEQUENCE_SECONDS,
        MAX_SEQUENCE_BYTES: MAX_SEQUENCE_BYTES,
        errorMessage: errorMessage,
        targetDimensions: targetDimensions,
        targetSequenceDimensions: targetSequenceDimensions,
        chooseMimeType: chooseMimeType,
        renderFilename: renderFilename,
        renderSequenceFilename: renderSequenceFilename,
        validateRenderRequest: validateRenderRequest,
        validateSequenceRequest: validateSequenceRequest,
        buildRenderPlan: buildRenderPlan,
        detectSupport: detectSupport,
        canRender: canRender,
        createController: createController,
        createSequenceController: createSequenceController,
        render: render,
        renderSequence: renderSequence
    });
})(typeof window !== "undefined" ? window : globalThis);
