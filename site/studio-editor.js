/*
 * GOLDEN AI ADVERTISING STUDIO — Real Product Demonstration Editor
 * Milestones 1–3A · multi-clip preview, validation, trim plan, sequence preview and render controls
 * Founder: Godwin Jonathan
 *
 * This module never uploads a video and never modifies the selected file.
 * The source file, editing instructions and exported edit plan are separate.
 */

(function (global) {
    "use strict";

    const MAX_VIDEO_BYTES = 500 * 1024 * 1024;
    const MAX_VIDEO_SECONDS = 600;
    const MIN_VIDEO_SECONDS = 2;
    const MAX_DIMENSION = 4096;
    const MIN_TRIM_SECONDS = 0.1;
    const EDIT_KEY = "goldenAdvertisingDemoEditV1";
    const KNOWN_VIDEO_EXTENSION = /\.(mp4|m4v|mov|webm|ogv|ogg|3gp|3g2)$/i;

    const ERROR_TEXT = {
        "empty-file": "Choose a video file. The file is empty.",
        "file-too-large": "That video is larger than the approved 500 MB upload limit.",
        "unsupported-type": "Choose a video file such as MP4, WebM, MOV, M4V, OGG or 3GP.",
        "duration-unreadable": "The browser could not read a finite video duration. Try an MP4 or WebM file.",
        "duration-too-long": "That video is longer than the approved 10-minute source limit.",
        "duration-too-short": "That video is shorter than the approved 2-second minimum.",
        "dimensions-unreadable": "The browser could not read the video dimensions.",
        "resolution-too-large": "That video is larger than the approved 4K source limit."
    };

    function roundTenths(value) {
        return Math.round(value * 10) / 10;
    }

    function validateVideoFile(file) {
        const errors = [];
        const warnings = [];
        const name = file && typeof file.name === "string" ? file.name : "";
        const type = file && typeof file.type === "string" ? file.type : "";
        const size = file && Number.isFinite(Number(file.size)) ? Number(file.size) : 0;

        if (!file || size <= 0) errors.push("empty-file");
        if (size > MAX_VIDEO_BYTES) errors.push("file-too-large");
        const hasVideoMime = /^video\//i.test(type);
        const hasOtherMime = Boolean(type) && !hasVideoMime && !/^application\/octet-stream$/i.test(type);
        if (!hasVideoMime && (!KNOWN_VIDEO_EXTENSION.test(name) || hasOtherMime)) {
            errors.push("unsupported-type");
        } else if (!hasVideoMime) {
            warnings.push("mime-type-missing");
        }

        return { ok: errors.length === 0, errors: errors, warnings: warnings };
    }

    function validateVideoMetadata(meta) {
        const errors = [];
        const duration = meta ? Number(meta.duration) : NaN;
        const width = meta ? Number(meta.width) : NaN;
        const height = meta ? Number(meta.height) : NaN;

        if (!Number.isFinite(duration) || duration <= 0) {
            errors.push("duration-unreadable");
        } else if (duration > MAX_VIDEO_SECONDS) {
            errors.push("duration-too-long");
        } else if (duration < MIN_VIDEO_SECONDS) {
            errors.push("duration-too-short");
        }

        if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
            errors.push("dimensions-unreadable");
        } else if (Math.max(width, height) > MAX_DIMENSION) {
            errors.push("resolution-too-large");
        }

        return { ok: errors.length === 0, errors: errors };
    }

    function normalizeTrim(start, end, duration) {
        const total = Number.isFinite(Number(duration)) && Number(duration) > 0 ? Number(duration) : 0;
        let nextStart = Number(start);
        let nextEnd = Number(end);

        if (!Number.isFinite(nextStart)) nextStart = 0;
        if (!Number.isFinite(nextEnd)) nextEnd = total;

        nextStart = Math.max(0, Math.min(nextStart, total));
        nextEnd = Math.max(0, Math.min(nextEnd, total));

        if (total > 0 && nextEnd - nextStart < MIN_TRIM_SECONDS) {
            if (nextStart + MIN_TRIM_SECONDS <= total) {
                nextEnd = nextStart + MIN_TRIM_SECONDS;
            } else {
                nextEnd = total;
                nextStart = Math.max(0, total - MIN_TRIM_SECONDS);
            }
        }

        return { start: roundTenths(nextStart), end: roundTenths(nextEnd) };
    }

    function formatDuration(seconds) {
        const value = Number(seconds);
        if (!Number.isFinite(value) || value < 0) return "Unreadable";
        const tenths = Math.round(value * 10);
        const minutes = Math.floor(tenths / 600);
        const remainder = ((tenths % 600) / 10).toFixed(1);
        return minutes + ":" + (Number(remainder) < 10 ? "0" : "") + remainder;
    }

    function formatBytes(bytes) {
        const value = Number(bytes);
        if (!Number.isFinite(value) || value <= 0) return "0 B";
        if (value >= 1024 * 1024 * 1024) return (value / (1024 * 1024 * 1024)).toFixed(1) + " GB";
        if (value >= 1024 * 1024) return (value / (1024 * 1024)).toFixed(1) + " MB";
        if (value >= 1024) return Math.round(value / 1024) + " KB";
        return Math.round(value) + " B";
    }

    function sourceFingerprint(file, meta) {
        const name = file && file.name ? file.name : "";
        const size = file && Number.isFinite(Number(file.size)) ? Number(file.size) : 0;
        const modified = file && Number.isFinite(Number(file.lastModified)) ? Number(file.lastModified) : 0;
        const width = meta && Number.isFinite(Number(meta.width)) ? Number(meta.width) : 0;
        const height = meta && Number.isFinite(Number(meta.height)) ? Number(meta.height) : 0;
        const duration = meta && Number.isFinite(Number(meta.duration)) ? Number(meta.duration).toFixed(1) : "0.0";
        return [name, size, modified, width, height, duration].join("|");
    }

    function buildEditPlan(source, edit, now) {
        const trim = normalizeTrim(edit && edit.start, edit && edit.end, source && source.duration);
        const createdAt = now instanceof Date ? now.toISOString() : new Date(now || Date.now()).toISOString();

        return {
            schema: "golden-demo-edit/v1",
            createdAt: createdAt,
            source: {
                name: source && source.name ? String(source.name) : "",
                size: source && Number.isFinite(Number(source.size)) ? Number(source.size) : 0,
                type: source && source.type ? String(source.type) : "",
                lastModified: source && Number.isFinite(Number(source.lastModified)) ? Number(source.lastModified) : 0,
                duration: source && Number.isFinite(Number(source.duration)) ? Number(source.duration) : 0,
                width: source && Number.isFinite(Number(source.width)) ? Number(source.width) : 0,
                height: source && Number.isFinite(Number(source.height)) ? Number(source.height) : 0,
                fingerprint: source && source.fingerprint ? String(source.fingerprint) : ""
            },
            edit: {
                trimStart: trim.start,
                trimEnd: trim.end,
                muted: Boolean(edit && edit.muted),
                notes: edit && edit.notes ? String(edit.notes).slice(0, 400) : ""
            },
            output: {
                kind: "edit-plan",
                rendered: false,
                note: "Rendered video export is not implemented in this milestone. The original source is unchanged."
            }
        };
    }

    function init() {
        if (typeof document === "undefined") return;

        const $ = function (id) { return document.getElementById(id); };
        const section = $("demo-editor");
        if (!section) return;

        const clipsApi = global.GOLDEN_STUDIO_CLIPS;
        if (!clipsApi) return;

        const els = {
            input: $("demoVideoInput"),
            video: $("demoVideoPreview"),
            fileStatus: $("demoVideoStatus"),
            metaPanel: $("demoVideoMeta"),
            metaName: $("demoMetaName"),
            metaSize: $("demoMetaSize"),
            metaDuration: $("demoMetaDuration"),
            metaDimensions: $("demoMetaDimensions"),
            metaType: $("demoMetaType"),
            clipList: $("demoClipList"),
            clipSummary: $("demoClipSummary"),
            timeline: $("demoTimeline"),
            timelineDuration: $("demoTimelineDuration"),
            selection: $("demoTimelineSelection"),
            playhead: $("demoTimelinePlayhead"),
            startRange: $("demoTrimStart"),
            endRange: $("demoTrimEnd"),
            startNumber: $("demoTrimStartNumber"),
            endNumber: $("demoTrimEndNumber"),
            startValue: $("demoTrimStartValue"),
            endValue: $("demoTrimEndValue"),
            setStart: $("demoSetStart"),
            setEnd: $("demoSetEnd"),
            previewRange: $("demoPreviewRange"),
            previewSequence: $("demoPreviewSequence"),
            resetTrim: $("demoResetTrim"),
            mute: $("demoMute"),
            notes: $("demoNotes"),
            savePlan: $("demoSavePlan"),
            downloadPlan: $("demoDownloadPlan"),
            clearPlan: $("demoClearPlan"),
            removeVideo: $("demoRemoveVideo"),
            editStatus: $("demoEditStatus"),
            outputSource: $("demoOutputSource"),
            outputPlan: $("demoOutputPlan"),
            outputRendered: $("demoOutputRendered"),
            renderButton: $("demoRenderBtn"),
            cancelRender: $("demoCancelRender"),
            renderProgress: $("demoRenderProgress"),
            renderStatus: $("demoRenderStatus"),
            renderedPreview: $("demoRenderedPreview"),
            renderedMeta: $("demoRenderedMeta"),
            renderedSize: $("demoRenderedSize"),
            renderedDuration: $("demoRenderedDuration"),
            renderedDimensions: $("demoRenderedDimensions"),
            renderedAudio: $("demoRenderedAudio"),
            renderedType: $("demoRenderedType"),
            downloadRendered: $("demoDownloadRendered"),
            clearRendered: $("demoClearRendered")
        };

        if (!els.input || !els.video || !els.startRange || !els.endRange) return;

        const state = {
            clips: [],
            activeIndex: -1,
            sourceFile: null,
            objectUrl: "",
            duration: 0,
            width: 0,
            height: 0,
            fingerprint: "",
            previewEnd: null,
            savedPlan: null,
            downloadedPlan: false,
            renderController: null,
            renderUrl: "",
            renderResult: null,
            rendering: false,
            sequenceToken: 0,
            sequencePlaying: false,
            loadToken: 0
        };

        function setStatus(element, message, kind) {
            if (!element) return;
            element.textContent = message;
            element.dataset.state = kind || "";
        }

        function activeClip() {
            return state.activeIndex >= 0 ? state.clips[state.activeIndex] : null;
        }

        function syncActive() {
            const clip = activeClip();
            state.sourceFile = clip ? clip.file : null;
            state.objectUrl = clip ? clip.objectUrl : "";
            state.duration = clip ? clip.duration : 0;
            state.width = clip ? clip.width : 0;
            state.height = clip ? clip.height : 0;
            state.fingerprint = clip ? clip.fingerprint : "";
        }

        function sequenceDuration() {
            return clipsApi.sequenceDuration(state.clips);
        }

        function sequenceBytes() {
            return clipsApi.totalBytes(state.clips);
        }

        function setClipListEnabled(enabled) {
            if (!els.clipList) return;
            const buttons = els.clipList.querySelectorAll("button");
            for (let index = 0; index < buttons.length; index += 1) {
                buttons[index].disabled = !enabled;
            }
        }

        function updateSequenceSummary() {
            if (!els.clipSummary) return;
            if (!state.clips.length) {
                els.clipSummary.textContent = "No clips selected. Add one or more videos from this device.";
                return;
            }
            const count = state.clips.length;
            els.clipSummary.textContent = count + (count === 1 ? " clip · " : " clips · ")
                + formatDuration(sequenceDuration()) + " selected · "
                + formatBytes(sequenceBytes()) + " source. "
                + (count > 1 ? "The first clip sets the output frame; other clips are letterboxed." : "");
        }

        function updateClipList() {
            if (!els.clipList) return;
            els.clipList.innerHTML = "";
            state.clips.forEach(function (clip, index) {
                const item = document.createElement("li");
                item.className = "editor-clip" + (index === state.activeIndex ? " is-active" : "");
                item.setAttribute("aria-current", index === state.activeIndex ? "true" : "false");

                const head = document.createElement("div");
                head.className = "editor-clip-head";
                const order = document.createElement("span");
                order.className = "editor-clip-order";
                order.textContent = String(index + 1).padStart(2, "0");
                const name = document.createElement("strong");
                name.className = "editor-clip-name";
                name.textContent = clip.file.name;
                head.appendChild(order);
                head.appendChild(name);

                const meta = document.createElement("p");
                meta.className = "editor-clip-meta";
                meta.textContent = formatDuration(clip.duration) + " source · "
                    + formatDuration(clip.trimEnd - clip.trimStart) + " selected · "
                    + formatBytes(clip.file.size) + " · "
                    + (clip.hasAudio ? "audio detected" : "no audio detected");

                const actions = document.createElement("div");
                actions.className = "editor-clip-actions";
                const edit = document.createElement("button");
                edit.type = "button";
                edit.className = "text-button";
                edit.textContent = index === state.activeIndex ? "Editing" : "Edit clip";
                edit.setAttribute("aria-label", "Edit clip " + (index + 1));
                edit.addEventListener("click", function () { selectClip(index); });
                const up = document.createElement("button");
                up.type = "button";
                up.className = "text-button";
                up.textContent = "Move up";
                up.disabled = index === 0 || state.rendering;
                up.addEventListener("click", function () { moveClipAt(index, -1); });
                const down = document.createElement("button");
                down.type = "button";
                down.className = "text-button";
                down.textContent = "Move down";
                down.disabled = index === state.clips.length - 1 || state.rendering;
                down.addEventListener("click", function () { moveClipAt(index, 1); });
                const remove = document.createElement("button");
                remove.type = "button";
                remove.className = "text-button";
                remove.textContent = "Remove";
                remove.disabled = state.rendering;
                remove.addEventListener("click", function () { removeClipAt(index); });
                actions.appendChild(edit);
                actions.appendChild(up);
                actions.appendChild(down);
                actions.appendChild(remove);

                item.appendChild(head);
                item.appendChild(meta);
                item.appendChild(actions);
                els.clipList.appendChild(item);
            });
            setClipListEnabled(!state.rendering && state.clips.length > 0);
            updateSequenceSummary();
        }

        function setEditingEnabled(enabled) {
            [
                els.startRange, els.endRange, els.startNumber, els.endNumber,
                els.setStart, els.setEnd, els.previewRange, els.resetTrim,
                els.mute, els.notes, els.savePlan, els.downloadPlan, els.clearPlan,
                els.renderButton, els.previewSequence
            ].forEach(function (element) {
                if (element) element.disabled = !enabled;
            });
            if (els.previewSequence) els.previewSequence.disabled = !enabled || !state.clips.length;
        }

        function setRendering(active) {
            state.rendering = active;
            if (active) {
                [
                    els.input, els.removeVideo, els.startRange, els.endRange,
                    els.startNumber, els.endNumber, els.setStart, els.setEnd,
                    els.previewRange, els.previewSequence, els.resetTrim, els.mute, els.notes,
                    els.savePlan, els.downloadPlan, els.clearPlan, els.renderButton,
                    els.downloadRendered, els.clearRendered
                ].forEach(function (element) {
                    if (element) element.disabled = true;
                });
                setClipListEnabled(false);
                if (els.cancelRender) els.cancelRender.disabled = false;
            } else {
                if (els.cancelRender) els.cancelRender.disabled = true;
                if (els.input) els.input.disabled = false;
                if (els.removeVideo) els.removeVideo.disabled = false;
                setEditingEnabled(Boolean(state.clips.length));
                setClipListEnabled(Boolean(state.clips.length));
                if (els.downloadRendered) els.downloadRendered.disabled = !state.renderResult;
                if (els.clearRendered) els.clearRendered.disabled = !state.renderResult;
                updateRenderAvailability();
            }
        }

        function makeRenderRequest() {
            const clip = activeClip();
            return {
                video: els.video,
                file: clip ? clip.file : null,
                start: clip ? clip.trimStart : 0,
                end: clip ? clip.trimEnd : 0,
                duration: clip ? clip.duration : 0,
                width: clip ? clip.width : 0,
                height: clip ? clip.height : 0,
                muted: Boolean(els.mute && els.mute.checked),
                sourceFingerprint: clip ? clip.fingerprint : ""
            };
        }

        function makeSequenceRequest() {
            return {
                clips: state.clips.map(function (clip) {
                    return {
                        file: clip.file,
                        url: clip.objectUrl,
                        start: clip.trimStart,
                        end: clip.trimEnd,
                        duration: clip.duration,
                        width: clip.width,
                        height: clip.height,
                        hasAudio: Boolean(clip.hasAudio)
                    };
                }),
                muted: Boolean(els.mute && els.mute.checked)
            };
        }

        function updateRenderAvailability() {
            if (!els.renderButton) return;
            if (state.rendering) {
                els.renderButton.disabled = true;
                return;
            }
            if (!state.clips.length) {
                els.renderButton.disabled = true;
                return;
            }
            const renderer = global.GOLDEN_STUDIO_RENDERER;
            if (!renderer) {
                els.renderButton.disabled = true;
                setStatus(els.renderStatus, "The local renderer did not load. Reload the page and try again.", "error");
                return;
            }
            const multi = state.clips.length > 1;
            const check = multi
                ? (typeof renderer.validateSequenceRequest === "function"
                    ? renderer.validateSequenceRequest(makeSequenceRequest())
                    : { ok: false, errors: ["unsupported-browser"] })
                : renderer.validateRenderRequest(makeRenderRequest());
            els.renderButton.disabled = !check.ok;
            if (!check.ok) {
                setStatus(els.renderStatus, renderer.errorMessage(check.errors[0]), "warn");
            } else if (!state.renderResult) {
                setStatus(els.renderStatus, multi
                    ? "Ready to render " + state.clips.length + " clips in order."
                    : "Ready to render the selected range locally.", "");
            }
        }

        function clearRenderedOutput(message) {
            if (state.renderUrl) {
                URL.revokeObjectURL(state.renderUrl);
                state.renderUrl = "";
            }
            state.renderResult = null;
            if (els.renderedPreview) {
                try { els.renderedPreview.pause(); } catch (error) { /* The preview is already stopped. */ }
                els.renderedPreview.removeAttribute("src");
                try { els.renderedPreview.load(); } catch (error) { /* The preview may be empty. */ }
                els.renderedPreview.hidden = true;
            }
            if (els.renderedMeta) els.renderedMeta.hidden = true;
            if (els.renderProgress) {
                els.renderProgress.value = 0;
                els.renderProgress.textContent = "0%";
            }
            if (els.downloadRendered) els.downloadRendered.disabled = true;
            if (els.clearRendered) els.clearRendered.disabled = true;
            if (els.outputRendered) els.outputRendered.textContent = message || "Not rendered";
        }

        function updateRenderedMetadata(result) {
            if (!result) return;
            if (els.renderedMeta) els.renderedMeta.hidden = false;
            if (els.renderedSize) els.renderedSize.textContent = formatBytes(result.size);
            if (els.renderedDuration) els.renderedDuration.textContent = formatDuration(result.duration);
            if (els.renderedDimensions) els.renderedDimensions.textContent = result.width + "×" + result.height;
            if (els.renderedAudio) {
                els.renderedAudio.textContent = result.audioIncluded
                    ? "Source audio included"
                    : (result.muted ? "Muted by request" : "No audio track detected");
            }
            if (els.renderedType) {
                els.renderedType.textContent = result.mimeType + " · " + result.engine
                    + (result.clipCount ? " · " + result.clipCount + " clips" : "");
            }
        }

        function updateOutput() {
            if (els.outputSource) {
                if (!state.clips.length) {
                    els.outputSource.textContent = "No source selected";
                } else if (state.clips.length === 1) {
                    const clip = state.clips[0];
                    els.outputSource.textContent = clip.file.name + " · " + formatDuration(clip.duration) + " · " + clip.width + "×" + clip.height;
                } else {
                    els.outputSource.textContent = state.clips.length + " clips · " + formatDuration(sequenceDuration()) + " selected";
                }
            }
            if (els.outputPlan) {
                els.outputPlan.textContent = state.savedPlan
                    ? "Saved on this device"
                    : (state.downloadedPlan ? "Downloaded edit plan" : "Not saved");
            }
            if (els.outputRendered) {
                if (state.rendering) {
                    els.outputRendered.textContent = "Rendering locally…";
                } else if (state.renderResult) {
                    els.outputRendered.textContent = "Rendered WebM ready · " + formatDuration(state.renderResult.duration) + " · " + formatBytes(state.renderResult.size);
                } else {
                    els.outputRendered.textContent = "Not rendered";
                }
            }
        }

        function updateMeta() {
            const clip = activeClip();
            if (!clip) {
                if (els.metaPanel) els.metaPanel.hidden = true;
                return;
            }
            if (els.metaPanel) els.metaPanel.hidden = false;
            if (els.metaName) els.metaName.textContent = clip.file.name;
            if (els.metaSize) els.metaSize.textContent = formatBytes(clip.file.size);
            if (els.metaDuration) els.metaDuration.textContent = formatDuration(clip.duration);
            if (els.metaDimensions) els.metaDimensions.textContent = clip.width + "×" + clip.height;
            if (els.metaType) els.metaType.textContent = clip.file.type || "Type not reported";
        }

        function updateTimeline() {
            const total = state.duration;
            if (!total) {
                if (els.selection) els.selection.style.width = "0%";
                if (els.playhead) els.playhead.style.left = "0%";
                return;
            }
            const clip = activeClip();
            const start = clip ? clip.trimStart : 0;
            const end = clip ? clip.trimEnd : total;
            if (els.selection) {
                els.selection.style.left = (start / total * 100) + "%";
                els.selection.style.width = (Math.max(0, end - start) / total * 100) + "%";
            }
            if (els.playhead) {
                els.playhead.style.left = (Math.min(1, Math.max(0, els.video.currentTime / total)) * 100) + "%";
            }
        }

        function updateTrimDisplay() {
            const clip = activeClip();
            const total = clip ? clip.duration : 0;
            const trim = normalizeTrim(clip ? clip.trimStart : 0, clip ? clip.trimEnd : 0, total);
            if (clip) {
                clip.trimStart = trim.start;
                clip.trimEnd = trim.end;
            }
            els.startRange.max = String(total);
            els.endRange.max = String(total);
            els.startRange.value = String(trim.start);
            els.endRange.value = String(trim.end);
            if (els.startNumber) {
                els.startNumber.max = String(total);
                els.startNumber.value = trim.start.toFixed(1);
            }
            if (els.endNumber) {
                els.endNumber.max = String(total);
                els.endNumber.value = trim.end.toFixed(1);
            }
            if (els.startValue) els.startValue.textContent = formatDuration(trim.start);
            if (els.endValue) els.endValue.textContent = formatDuration(trim.end);
            if (els.timelineDuration) els.timelineDuration.textContent = formatDuration(total);
            updateTimeline();
            updateRenderAvailability();
        }

        function waitForVideoEvent(video, name, timeout) {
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
                    rejectEvent(new Error("video-error"));
                }
                video.addEventListener(name, onEvent, { once: true });
                video.addEventListener("error", onError, { once: true });
                timer = setTimeout(function () {
                    cleanupListener();
                    rejectEvent(new Error("video-timeout"));
                }, timeout || 8000);
            });
        }

        function readVideoMetadata(file) {
            return new Promise(function (resolveMeta) {
                const url = URL.createObjectURL(file);
                const video = document.createElement("video");
                let settled = false;
                let timer = 0;

                function cleanup() {
                    if (timer) clearTimeout(timer);
                    video.onloadedmetadata = null;
                    video.onloadeddata = null;
                    video.onerror = null;
                    video.removeAttribute("src");
                    try { video.load(); } catch (error) { /* The probe is already empty. */ }
                    URL.revokeObjectURL(url);
                }

                function finish(result) {
                    if (settled) return;
                    settled = true;
                    cleanup();
                    resolveMeta(result);
                }

                function probe() {
                    const meta = {
                        duration: video.duration,
                        width: video.videoWidth,
                        height: video.videoHeight
                    };
                    let hasAudio = false;
                    try {
                        const stream = typeof video.captureStream === "function"
                            ? video.captureStream()
                            : (typeof video.mozCaptureStream === "function" ? video.mozCaptureStream() : null);
                        if (stream) {
                            hasAudio = stream.getAudioTracks().length > 0;
                            stream.getTracks().forEach(function (track) {
                                try { track.stop(); } catch (error) { /* The probe track is already stopped. */ }
                            });
                        }
                    } catch (error) {
                        hasAudio = false;
                    }
                    finish({ meta: meta, hasAudio: hasAudio });
                }

                video.preload = "metadata";
                video.muted = true;
                video.playsInline = true;
                video.onloadedmetadata = function () {
                    if (video.readyState >= 2) {
                        probe();
                    } else {
                        video.onloadeddata = probe;
                        setTimeout(probe, 1200);
                    }
                };
                video.onerror = function () { finish({ error: "decode-failed" }); };
                timer = setTimeout(function () { finish({ error: "metadata-timeout" }); }, 10000);
                video.src = url;
                video.load();
            });
        }

        function applySavedPlan() {
            let plan = null;
            try {
                plan = JSON.parse(localStorage.getItem(EDIT_KEY) || "null");
            } catch (error) {
                plan = null;
            }
            if (!plan) return false;

            if (plan.schema === "golden-demo-edit/v1") {
                if (state.clips.length !== 1 || !plan.source || plan.source.fingerprint !== state.clips[0].fingerprint) return false;
                const trim = normalizeTrim(plan.edit && plan.edit.trimStart, plan.edit && plan.edit.trimEnd, state.clips[0].duration);
                state.clips[0].trimStart = trim.start;
                state.clips[0].trimEnd = trim.end;
                if (els.mute) els.mute.checked = Boolean(plan.edit && plan.edit.muted);
                if (els.notes) els.notes.value = plan.edit && plan.edit.notes ? String(plan.edit.notes).slice(0, 400) : "";
                state.savedPlan = plan;
                syncActive();
                updateClipList();
                updateTrimDisplay();
                updateOutput();
                clearRenderedOutput("Not rendered — edit plan restored");
                setStatus(els.editStatus, "A saved edit plan for this source was restored from this browser.", "ok");
                return true;
            }

            if (plan.schema === "golden-demo-sequence/v1") {
                const applied = clipsApi.applyPlanToClips(plan, state.clips);
                if (!applied) return false;
                state.clips = applied;
                if (els.mute) els.mute.checked = Boolean(plan.edit && plan.edit.muted);
                if (els.notes) els.notes.value = plan.edit && plan.edit.notes ? String(plan.edit.notes).slice(0, 400) : "";
                state.savedPlan = plan;
                syncActive();
                updateClipList();
                updateTrimDisplay();
                updateOutput();
                clearRenderedOutput("Not rendered — sequence plan restored");
                setStatus(els.editStatus, "A saved sequence plan for these clips was restored from this browser.", "ok");
                return true;
            }

            return false;
        }

        async function loadActiveClip(options) {
            const clip = activeClip();
            const token = ++state.loadToken;
            if (!clip) {
                state.previewEnd = null;
                if (els.video) {
                    try { els.video.pause(); } catch (error) { /* The preview is already stopped. */ }
                    els.video.removeAttribute("src");
                    try { els.video.load(); } catch (error) { /* The preview is already empty. */ }
                    els.video.hidden = true;
                }
                if (els.metaPanel) els.metaPanel.hidden = true;
                return false;
            }

            state.previewEnd = null;
            try { els.video.pause(); } catch (error) { /* The preview is already stopped. */ }
            els.video.src = clip.objectUrl;
            els.video.hidden = false;
            els.video.load();
            try {
                await waitForVideoEvent(els.video, "loadedmetadata", 8000);
            } catch (error) {
                if (token === state.loadToken) {
                    setStatus(els.fileStatus, "The browser could not decode this clip. Try MP4 or WebM, or another browser.", "error");
                }
                return false;
            }
            if (token !== state.loadToken) return false;
            try {
                if (Math.abs(els.video.currentTime - clip.trimStart) > 0.03) {
                    els.video.currentTime = clip.trimStart;
                }
            } catch (error) {
                // A metadata-only element may reject a seek; playback still reports its own error.
            }
            updateMeta();
            updateTrimDisplay();
            updateOutput();
            if (options && options.status) setStatus(els.editStatus, options.status, "ok");
            return true;
        }

        function selectClip(index) {
            if (index < 0 || index >= state.clips.length || state.rendering) return;
            cancelSequencePreview("Sequence preview stopped.");
            state.activeIndex = index;
            syncActive();
            updateClipList();
            updateMeta();
            updateTrimDisplay();
            updateOutput();
            void loadActiveClip({ status: "Editing clip " + (index + 1) + " of " + state.clips.length + "." });
        }

        function markEdited() {
            state.savedPlan = null;
            state.downloadedPlan = false;
            clearRenderedOutput("Not rendered — edit changed");
            updateOutput();
            updateClipList();
        }

        function moveClipAt(index, delta) {
            if (state.rendering) return;
            const target = index + delta;
            if (target < 0 || target >= state.clips.length) return;
            cancelSequencePreview("Sequence preview stopped.");
            const previousActive = state.activeIndex;
            state.clips = clipsApi.moveClip(state.clips, index, target);
            if (previousActive === index) {
                state.activeIndex = target;
            } else if (previousActive > index && previousActive <= target) {
                state.activeIndex = previousActive - 1;
            } else if (previousActive < index && previousActive >= target) {
                state.activeIndex = previousActive + 1;
            }
            syncActive();
            markEdited();
            updateMeta();
            updateTrimDisplay();
            updateOutput();
            setStatus(els.editStatus, "Clip order updated. The original files are unchanged.", "ok");
        }

        function removeClipAt(index) {
            if (state.rendering || index < 0 || index >= state.clips.length) return;
            cancelSequencePreview("Sequence preview stopped.");
            const removed = state.clips[index];
            if (removed && removed.objectUrl) URL.revokeObjectURL(removed.objectUrl);
            state.clips = clipsApi.removeClip(state.clips, index);
            if (!state.clips.length) {
                clearAllClips();
                setStatus(els.fileStatus, "All clips removed from this page. No file was deleted from your device.", "");
                return;
            }
            if (state.activeIndex === index) {
                state.activeIndex = Math.min(index, state.clips.length - 1);
            } else if (state.activeIndex > index) {
                state.activeIndex -= 1;
            }
            syncActive();
            markEdited();
            updateMeta();
            updateTrimDisplay();
            updateOutput();
            void loadActiveClip({ status: "Clip removed from the sequence. The original file was not deleted." });
        }

        function clearAllClips() {
            state.sequenceToken += 1;
            state.sequencePlaying = false;
            state.loadToken += 1;
            if (els.previewSequence) els.previewSequence.textContent = "Preview complete sequence";
            state.clips.forEach(function (clip) {
                if (clip.objectUrl) URL.revokeObjectURL(clip.objectUrl);
            });
            state.clips = [];
            state.activeIndex = -1;
            syncActive();
            state.previewEnd = null;
            state.savedPlan = null;
            state.downloadedPlan = false;
            if (els.input) els.input.value = "";
            if (els.video) {
                try { els.video.pause(); } catch (error) { /* The preview is already stopped. */ }
                els.video.removeAttribute("src");
                try { els.video.load(); } catch (error) { /* The preview is already empty. */ }
                els.video.hidden = true;
            }
            if (els.metaPanel) els.metaPanel.hidden = true;
            clearRenderedOutput("Not rendered");
            setEditingEnabled(false);
            updateClipList();
            updateTrimDisplay();
            updateOutput();
            setStatus(els.renderStatus, "Select a source and trim range, then render.", "");
        }

        async function addFiles(fileList) {
            const files = Array.prototype.slice.call(fileList || []);
            if (!files.length) return;
            cancelSequencePreview("Sequence preview stopped.");
            const errors = [];
            const accepted = [];

            for (let index = 0; index < files.length; index += 1) {
                const file = files[index];
                const fileCheck = validateVideoFile(file);
                if (!fileCheck.ok) {
                    errors.push("This file cannot be used. " + fileCheck.errors.map(function (code) { return ERROR_TEXT[code] || code; }).join(" "));
                    continue;
                }
                if (state.clips.length + accepted.length >= clipsApi.MAX_CLIPS) {
                    errors.push("A sequence can contain at most " + clipsApi.MAX_CLIPS + " clips. Remove a clip before adding another.");
                    break;
                }
                const probe = await readVideoMetadata(file);
                if (probe.error) {
                    errors.push("The browser could not decode " + (file.name || "this file") + ". Try MP4 or WebM, or another browser.");
                    continue;
                }
                const metaCheck = validateVideoMetadata(probe.meta);
                if (!metaCheck.ok) {
                    errors.push("This file cannot be used. " + metaCheck.errors.map(function (code) { return ERROR_TEXT[code] || code; }).join(" "));
                    continue;
                }
                accepted.push({
                    file: file,
                    objectUrl: URL.createObjectURL(file),
                    duration: Number(probe.meta.duration),
                    width: Number(probe.meta.width),
                    height: Number(probe.meta.height),
                    fingerprint: sourceFingerprint(file, probe.meta),
                    trimStart: 0,
                    trimEnd: roundTenths(probe.meta.duration),
                    hasAudio: Boolean(probe.hasAudio)
                });
            }

            if (!accepted.length) {
                setStatus(els.fileStatus, errors.length ? errors.join(" ") : "No usable video clips were selected.", "error");
                if (!state.clips.length) {
                    setEditingEnabled(false);
                    updateClipList();
                    updateTrimDisplay();
                    updateOutput();
                }
                return;
            }

            const next = state.clips.concat(accepted);
            if (clipsApi.totalBytes(next) > clipsApi.MAX_SEQUENCE_BYTES) {
                accepted.forEach(function (clip) { URL.revokeObjectURL(clip.objectUrl); });
                setStatus(els.fileStatus, "The selected clips would exceed the approved 300 MB sequence limit. Use smaller clips or remove one.", "error");
                return;
            }

            const firstNewIndex = state.clips.length;
            state.clips = next;
            state.activeIndex = firstNewIndex;
            syncActive();
            state.savedPlan = null;
            state.downloadedPlan = false;
            clearRenderedOutput("Not rendered — clips added");
            setEditingEnabled(true);
            updateClipList();
            updateTrimDisplay();
            updateOutput();

            const loaded = await loadActiveClip();
            if (!loaded) return;
            const restored = applySavedPlan();
            if (!restored) {
                if (state.clips.length === 1) {
                    setStatus(els.fileStatus, "Video loaded locally. The original file is unchanged and was not uploaded.", "ok");
                    setStatus(els.editStatus, "Source ready. Choose a start and end point, then save or download the edit plan.", "ok");
                } else {
                    setStatus(els.fileStatus, state.clips.length + " clips loaded locally. The original files are unchanged and were not uploaded.", "ok");
                    setStatus(els.editStatus, "Editing clip " + (state.activeIndex + 1) + " of " + state.clips.length + ". Set its trim range, then preview or render the sequence.", "ok");
                }
            }
            if (errors.length) {
                setStatus(els.fileStatus, errors.join(" "), "error");
            }
        }

        function planForCurrentState() {
            const clip = activeClip();
            if (!clip) return null;
            if (state.clips.length === 1) {
                return buildEditPlan({
                    name: clip.file.name,
                    size: clip.file.size,
                    type: clip.file.type,
                    lastModified: clip.file.lastModified,
                    duration: clip.duration,
                    width: clip.width,
                    height: clip.height,
                    fingerprint: clip.fingerprint
                }, {
                    start: clip.trimStart,
                    end: clip.trimEnd,
                    muted: els.mute.checked,
                    notes: els.notes.value
                });
            }
            return clipsApi.buildSequencePlan(state.clips, {
                muted: els.mute.checked,
                notes: els.notes.value
            });
        }

        function downloadPlan() {
            if (!state.clips.length) {
                setStatus(els.editStatus, "Add at least one clip before downloading an edit plan.", "error");
                return;
            }
            const plan = planForCurrentState();
            const base = state.clips.length === 1
                ? (state.clips[0].file.name.replace(/\.[^.]+$/, "") || "product-video") + "-edit-plan.json"
                : "product-sequence-edit-plan.json";
            const blob = new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = base;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
            state.downloadedPlan = true;
            updateOutput();
            setStatus(els.editStatus, "Edit plan downloaded. It references the clips and does not contain or overwrite the video files.", "ok");
        }

        function savePlan() {
            if (!state.clips.length) {
                setStatus(els.editStatus, "Add at least one clip before saving an edit plan.", "error");
                return;
            }
            const plan = planForCurrentState();
            try {
                localStorage.setItem(EDIT_KEY, JSON.stringify(plan));
                state.savedPlan = plan;
                updateOutput();
                setStatus(els.editStatus, "Edit plan saved in this browser. The video files themselves are not saved.", "ok");
            } catch (error) {
                setStatus(els.editStatus, "This browser could not save the edit plan. You can still download it.", "error");
            }
        }

        function clearSavedPlan() {
            try {
                localStorage.removeItem(EDIT_KEY);
            } catch (error) {
                // The in-memory state is still cleared below.
            }
            state.savedPlan = null;
            state.downloadedPlan = false;
            updateOutput();
            setStatus(els.editStatus, "Saved edit plan cleared from this browser. The source clips are unchanged.", "ok");
        }

        function onTrimInput() {
            const clip = activeClip();
            if (!clip) return;
            const trim = normalizeTrim(els.startRange.value, els.endRange.value, clip.duration);
            clip.trimStart = trim.start;
            clip.trimEnd = trim.end;
            els.startRange.value = String(trim.start);
            els.endRange.value = String(trim.end);
            updateTrimDisplay();
            markEdited();
            updateOutput();
        }

        function onNumberInput(which) {
            const clip = activeClip();
            if (!clip) return;
            const value = which === "start" ? els.startNumber.value : els.endNumber.value;
            if (which === "start") {
                els.startRange.value = String(Math.min(Number(value) || 0, Number(els.endRange.value) - MIN_TRIM_SECONDS));
            } else {
                els.endRange.value = String(Math.max(Number(value) || 0, Number(els.startRange.value) + MIN_TRIM_SECONDS));
            }
            onTrimInput();
        }

        function previewSelectedRange() {
            const clip = activeClip();
            if (!clip) return;
            if (state.sequencePlaying) cancelSequencePreview("Sequence preview stopped for the active clip.");
            state.previewEnd = clip.trimEnd;
            try {
                els.video.currentTime = clip.trimStart;
                const promise = els.video.play();
                if (promise && typeof promise.catch === "function") {
                    promise.catch(function () {
                        setStatus(els.editStatus, "Playback was blocked. Press play in the video controls.", "warn");
                    });
                }
                setStatus(els.editStatus, "Previewing the selected range. Playback stops at the end point.", "ok");
            } catch (error) {
                setStatus(els.editStatus, "The selected range could not be previewed in this browser.", "error");
            }
        }

        function cancelSequencePreview(message) {
            state.sequenceToken += 1;
            state.sequencePlaying = false;
            state.previewEnd = null;
            if (els.previewSequence) els.previewSequence.textContent = "Preview complete sequence";
            try { els.video.pause(); } catch (error) { /* The preview is already stopped. */ }
            if (message) setStatus(els.editStatus, message, "warn");
        }

        async function previewSequence() {
            if (!state.clips.length) return;
            if (state.sequencePlaying) {
                cancelSequencePreview("Sequence preview cancelled.");
                return;
            }
            const token = ++state.sequenceToken;
            state.sequencePlaying = true;
            if (els.previewSequence) els.previewSequence.textContent = "Stop sequence preview";
            setStatus(els.editStatus, "Previewing the complete sequence in order…", "warn");
            try {
                for (let index = 0; index < state.clips.length; index += 1) {
                    if (token !== state.sequenceToken) return;
                    state.activeIndex = index;
                    syncActive();
                    updateClipList();
                    updateTrimDisplay();
                    updateMeta();
                    updateOutput();
                    const loaded = await loadActiveClip({ status: "" });
                    if (!loaded || token !== state.sequenceToken) return;
                    const clip = activeClip();
                    if (!clip) return;
                    try {
                        if (Math.abs(els.video.currentTime - clip.trimStart) > 0.03) {
                            const seeked = waitForVideoEvent(els.video, "seeked", 5000);
                            els.video.currentTime = clip.trimStart;
                            await seeked;
                        }
                        await els.video.play();
                    } catch (error) {
                        throw new Error("Playback was blocked. Press play in the video controls and try again.");
                    }
                    await new Promise(function (resolvePlayback) {
                        function tick() {
                            if (token !== state.sequenceToken) {
                                resolvePlayback();
                                return;
                            }
                            if (els.video.currentTime >= clip.trimEnd - 0.03 || els.video.ended) {
                                try { els.video.pause(); } catch (error) { /* The clip is already paused. */ }
                                resolvePlayback();
                                return;
                            }
                            requestAnimationFrame(tick);
                        }
                        tick();
                    });
                }
                if (token === state.sequenceToken) {
                    setStatus(els.editStatus, "Sequence preview finished. Render when ready.", "ok");
                }
            } catch (error) {
                if (token === state.sequenceToken) {
                    setStatus(els.editStatus, error.message || "The sequence could not be previewed in this browser.", "error");
                }
            } finally {
                if (token === state.sequenceToken) {
                    state.sequencePlaying = false;
                    if (els.previewSequence) els.previewSequence.textContent = "Preview complete sequence";
                }
            }
        }

        async function renderSelectedRange() {
            if (!state.clips.length || state.rendering) return;
            const renderer = global.GOLDEN_STUDIO_RENDERER;
            if (!renderer) {
                setStatus(els.renderStatus, "The local renderer did not load. Reload the page and try again.", "error");
                return;
            }
            cancelSequencePreview("Sequence preview stopped for rendering.");
            const multi = state.clips.length > 1;
            const check = multi
                ? (typeof renderer.validateSequenceRequest === "function"
                    ? renderer.validateSequenceRequest(makeSequenceRequest())
                    : { ok: false, errors: ["unsupported-browser"] })
                : renderer.validateRenderRequest(makeRenderRequest());
            if (!check.ok) {
                setStatus(els.renderStatus, renderer.errorMessage(check.errors[0]), "error");
                return;
            }

            clearRenderedOutput("Rendering locally…");
            setRendering(true);
            if (els.renderProgress) {
                els.renderProgress.value = 0;
                els.renderProgress.textContent = "0%";
            }
            setStatus(els.renderStatus, multi ? "Preparing the clip sequence…" : "Preparing the selected range…", "warn");

            const callbacks = {
                onProgress: function (progress) {
                    if (!els.renderProgress) return;
                    const percent = Math.round(progress.ratio * 100);
                    els.renderProgress.value = percent;
                    els.renderProgress.textContent = percent + "%";
                    setStatus(els.renderStatus, "Rendering locally · " + percent + "% · originals unchanged.", "warn");
                },
                onStatus: function (message, kind) {
                    setStatus(els.renderStatus, message, kind);
                }
            };

            let controller;
            if (multi) {
                controller = renderer.createSequenceController(Object.assign(makeSequenceRequest(), callbacks));
            } else {
                controller = renderer.createController(Object.assign(makeRenderRequest(), callbacks));
            }
            state.renderController = controller;
            let finalStatus = "";
            let finalKind = "";
            try {
                const result = await controller.promise;
                if (result.cancelled) {
                    clearRenderedOutput("Not rendered — cancelled");
                    finalStatus = "Rendering cancelled. The original clips are unchanged.";
                    finalKind = "warn";
                    return;
                }
                state.renderResult = result;
                state.renderUrl = URL.createObjectURL(result.blob);
                if (els.renderedPreview) {
                    els.renderedPreview.src = state.renderUrl;
                    els.renderedPreview.hidden = false;
                }
                updateRenderedMetadata(result);
                if (els.downloadRendered) els.downloadRendered.disabled = false;
                if (els.clearRendered) els.clearRendered.disabled = false;
                if (els.renderProgress) {
                    els.renderProgress.value = 100;
                    els.renderProgress.textContent = "100%";
                }
                if (els.outputRendered) {
                    els.outputRendered.textContent = "Rendered WebM ready · " + formatDuration(result.duration) + " · " + formatBytes(result.size);
                }
                finalStatus = multi
                    ? "Sequence render complete. Preview the WebM, then download it. The original clips are unchanged."
                    : "Render complete. Preview the WebM, then download it. The source is unchanged.";
                finalKind = "ok";
            } catch (error) {
                const message = renderer.errorMessage(error);
                clearRenderedOutput("Render failed — originals preserved");
                finalStatus = message;
                finalKind = "error";
            } finally {
                state.renderController = null;
                setRendering(false);
                if (finalStatus) setStatus(els.renderStatus, finalStatus, finalKind);
            }
        }

        function cancelRender() {
            if (!state.renderController) return;
            setStatus(els.renderStatus, "Cancelling the local render…", "warn");
            state.renderController.cancel();
        }

        function downloadRendered() {
            if (!state.renderResult || !state.renderUrl) {
                setStatus(els.renderStatus, "Render a clip or sequence before downloading.", "error");
                return;
            }
            const link = document.createElement("a");
            link.href = state.renderUrl;
            link.download = state.renderResult.filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setStatus(els.renderStatus, "Rendered WebM download started. The original clips are unchanged.", "ok");
        }

        function clearRendered() {
            clearRenderedOutput("Not rendered");
            setStatus(els.renderStatus, "Rendered result cleared. The original clips are unchanged.", "ok");
        }

        els.input.addEventListener("change", function () {
            const files = els.input.files;
            if (files && files.length) void addFiles(files);
        });
        els.startRange.addEventListener("input", onTrimInput);
        els.endRange.addEventListener("input", onTrimInput);
        if (els.startNumber) els.startNumber.addEventListener("input", function () { onNumberInput("start"); });
        if (els.endNumber) els.endNumber.addEventListener("input", function () { onNumberInput("end"); });
        els.setStart.addEventListener("click", function () {
            const clip = activeClip();
            if (!clip) return;
            const latestStart = Math.max(0, Math.min(els.video.currentTime, clip.trimEnd - MIN_TRIM_SECONDS));
            els.startRange.value = String(roundTenths(latestStart));
            onTrimInput();
        });
        els.setEnd.addEventListener("click", function () {
            const clip = activeClip();
            if (!clip) return;
            const earliestEnd = Math.min(clip.duration, Math.max(els.video.currentTime, clip.trimStart + MIN_TRIM_SECONDS));
            els.endRange.value = String(roundTenths(earliestEnd));
            onTrimInput();
        });
        els.previewRange.addEventListener("click", previewSelectedRange);
        if (els.previewSequence) els.previewSequence.addEventListener("click", function () { void previewSequence(); });
        els.resetTrim.addEventListener("click", function () {
            const clip = activeClip();
            if (!clip) return;
            els.startRange.value = "0";
            els.endRange.value = String(roundTenths(clip.duration));
            onTrimInput();
        });
        els.mute.addEventListener("change", markEdited);
        els.notes.addEventListener("input", markEdited);
        els.savePlan.addEventListener("click", savePlan);
        els.downloadPlan.addEventListener("click", downloadPlan);
        els.clearPlan.addEventListener("click", clearSavedPlan);
        if (els.renderButton) els.renderButton.addEventListener("click", function () { void renderSelectedRange(); });
        if (els.cancelRender) els.cancelRender.addEventListener("click", cancelRender);
        if (els.downloadRendered) els.downloadRendered.addEventListener("click", downloadRendered);
        if (els.clearRendered) els.clearRendered.addEventListener("click", clearRendered);
        if (els.removeVideo) els.removeVideo.addEventListener("click", function () {
            clearAllClips();
            setStatus(els.fileStatus, "All clips removed from this page. No file was deleted from your device.", "");
            setStatus(els.editStatus, "No clips selected.", "");
        });
        els.video.addEventListener("timeupdate", function () {
            updateTimeline();
            if (state.previewEnd !== null && els.video.currentTime >= state.previewEnd - 0.03) {
                els.video.pause();
                state.previewEnd = null;
                setStatus(els.editStatus, "Selected range preview stopped at the end point.", "ok");
            }
        });
        els.video.addEventListener("seeking", updateTimeline);
        els.video.addEventListener("play", updateTimeline);
        els.video.addEventListener("pause", updateTimeline);
        els.video.addEventListener("loadedmetadata", updateTimeline);

        setEditingEnabled(false);
        updateClipList();
        updateTrimDisplay();
        updateOutput();
    }

    global.GOLDEN_STUDIO_EDITOR = Object.freeze({
        MAX_VIDEO_BYTES: MAX_VIDEO_BYTES,
        MAX_VIDEO_SECONDS: MAX_VIDEO_SECONDS,
        MIN_VIDEO_SECONDS: MIN_VIDEO_SECONDS,
        MAX_DIMENSION: MAX_DIMENSION,
        MIN_TRIM_SECONDS: MIN_TRIM_SECONDS,
        EDIT_KEY: EDIT_KEY,
        validateVideoFile: validateVideoFile,
        validateVideoMetadata: validateVideoMetadata,
        normalizeTrim: normalizeTrim,
        formatDuration: formatDuration,
        formatBytes: formatBytes,
        sourceFingerprint: sourceFingerprint,
        buildEditPlan: buildEditPlan
    });

    if (typeof document !== "undefined") {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", init);
        } else {
            init();
        }
    }
})(typeof window !== "undefined" ? window : globalThis);
