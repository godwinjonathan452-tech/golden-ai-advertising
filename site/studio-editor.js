/*
 * GOLDEN AI ADVERTISING STUDIO — Real Product Demonstration Editor
 * Milestones 1–2 · local source preview, validation, trim plan and render controls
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
            rendering: false
        };

        function setStatus(element, message, kind) {
            if (!element) return;
            element.textContent = message;
            element.dataset.state = kind || "";
        }

        function setEditingEnabled(enabled) {
            [
                els.startRange, els.endRange, els.startNumber, els.endNumber,
                els.setStart, els.setEnd, els.previewRange, els.resetTrim,
                els.mute, els.notes, els.savePlan, els.downloadPlan, els.clearPlan,
                els.renderButton
            ].forEach(function (element) {
                if (element) element.disabled = !enabled;
            });
        }

        function setRendering(active) {
            state.rendering = active;
            if (active) {
                [
                    els.input, els.removeVideo, els.startRange, els.endRange,
                    els.startNumber, els.endNumber, els.setStart, els.setEnd,
                    els.previewRange, els.resetTrim, els.mute, els.notes,
                    els.savePlan, els.downloadPlan, els.clearPlan, els.renderButton,
                    els.downloadRendered, els.clearRendered
                ].forEach(function (element) {
                    if (element) element.disabled = true;
                });
                if (els.cancelRender) els.cancelRender.disabled = false;
            } else {
                if (els.cancelRender) els.cancelRender.disabled = true;
                if (els.input) els.input.disabled = false;
                if (els.removeVideo) els.removeVideo.disabled = false;
                setEditingEnabled(Boolean(state.sourceFile));
                if (els.downloadRendered) els.downloadRendered.disabled = !state.renderResult;
                if (els.clearRendered) els.clearRendered.disabled = !state.renderResult;
                updateRenderAvailability();
            }
        }

        function makeRenderRequest() {
            const trim = readTrimFromControls();
            return {
                video: els.video,
                file: state.sourceFile,
                start: trim.start,
                end: trim.end,
                duration: state.duration,
                width: state.width,
                height: state.height,
                muted: Boolean(els.mute && els.mute.checked),
                sourceFingerprint: state.fingerprint
            };
        }

        function updateRenderAvailability() {
            if (!els.renderButton) return;
            if (state.rendering) {
                els.renderButton.disabled = true;
                return;
            }
            if (!state.sourceFile || !state.duration) {
                els.renderButton.disabled = true;
                return;
            }
            if (!global.GOLDEN_STUDIO_RENDERER) {
                els.renderButton.disabled = true;
                setStatus(els.renderStatus, "The local renderer did not load. Reload the page and try again.", "error");
                return;
            }
            const check = global.GOLDEN_STUDIO_RENDERER.validateRenderRequest(makeRenderRequest());
            els.renderButton.disabled = !check.ok;
            if (!check.ok) {
                setStatus(els.renderStatus, global.GOLDEN_STUDIO_RENDERER.errorMessage(check.errors[0]), "warn");
            } else if (!state.renderResult) {
                setStatus(els.renderStatus, "Ready to render the selected range locally.", "");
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
                    : (result.muted ? "Muted by request" : "No audio track found");
            }
            if (els.renderedType) els.renderedType.textContent = result.mimeType + " · " + result.engine;
        }

        async function renderSelectedRange() {
            if (!state.sourceFile || state.rendering) return;
            if (!global.GOLDEN_STUDIO_RENDERER) {
                setStatus(els.renderStatus, "The local renderer did not load. Reload the page and try again.", "error");
                return;
            }
            const request = makeRenderRequest();
            const check = global.GOLDEN_STUDIO_RENDERER.validateRenderRequest(request);
            if (!check.ok) {
                setStatus(els.renderStatus, global.GOLDEN_STUDIO_RENDERER.errorMessage(check.errors[0]), "error");
                return;
            }

            clearRenderedOutput("Rendering locally…");
            setRendering(true);
            if (els.renderProgress) {
                els.renderProgress.value = 0;
                els.renderProgress.textContent = "0%";
            }
            setStatus(els.renderStatus, "Preparing the selected range…", "warn");

            const controller = global.GOLDEN_STUDIO_RENDERER.createController({
                video: request.video,
                file: request.file,
                start: request.start,
                end: request.end,
                duration: request.duration,
                width: request.width,
                height: request.height,
                muted: request.muted,
                sourceFingerprint: request.sourceFingerprint,
                onProgress: function (progress) {
                    if (!els.renderProgress) return;
                    const percent = Math.round(progress.ratio * 100);
                    els.renderProgress.value = percent;
                    els.renderProgress.textContent = percent + "%";
                    setStatus(els.renderStatus, "Rendering locally · " + percent + "% · source unchanged.", "warn");
                },
                onStatus: function (message, kind) {
                    setStatus(els.renderStatus, message, kind);
                }
            });
            state.renderController = controller;
            let finalStatus = "";
            let finalKind = "";
            try {
                const result = await controller.promise;
                if (result.cancelled) {
                    clearRenderedOutput("Not rendered — cancelled");
                    finalStatus = "Rendering cancelled. The source video is unchanged.";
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
                finalStatus = "Render complete. Preview the WebM, then download it. The source is unchanged.";
                finalKind = "ok";
            } catch (error) {
                const message = global.GOLDEN_STUDIO_RENDERER.errorMessage(error);
                clearRenderedOutput("Render failed — source preserved");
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
                setStatus(els.renderStatus, "Render a clip before downloading.", "error");
                return;
            }
            const link = document.createElement("a");
            link.href = state.renderUrl;
            link.download = state.renderResult.filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setStatus(els.renderStatus, "Rendered WebM download started. The source video is unchanged.", "ok");
        }

        function clearRendered() {
            clearRenderedOutput("Not rendered");
            setStatus(els.renderStatus, "Rendered result cleared. The source video is unchanged.", "ok");
        }

        function updateOutput() {
            if (els.outputSource) {
                els.outputSource.textContent = state.sourceFile
                    ? state.sourceFile.name + " · " + formatDuration(state.duration) + " · " + state.width + "×" + state.height
                    : "No source selected";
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
            if (!state.sourceFile) {
                if (els.metaPanel) els.metaPanel.hidden = true;
                return;
            }
            if (els.metaPanel) els.metaPanel.hidden = false;
            if (els.metaName) els.metaName.textContent = state.sourceFile.name;
            if (els.metaSize) els.metaSize.textContent = formatBytes(state.sourceFile.size);
            if (els.metaDuration) els.metaDuration.textContent = formatDuration(state.duration);
            if (els.metaDimensions) els.metaDimensions.textContent = state.width + "×" + state.height;
            if (els.metaType) els.metaType.textContent = state.sourceFile.type || "Type not reported";
        }

        function updateTimeline() {
            const total = state.duration;
            if (!total) {
                if (els.selection) els.selection.style.width = "0%";
                if (els.playhead) els.playhead.style.left = "0%";
                return;
            }
            const start = Number(els.startRange.value) || 0;
            const end = Number(els.endRange.value) || total;
            if (els.selection) {
                els.selection.style.left = (start / total * 100) + "%";
                els.selection.style.width = (Math.max(0, end - start) / total * 100) + "%";
            }
            if (els.playhead) {
                const current = Number(els.video.currentTime) || 0;
                els.playhead.style.left = (Math.max(0, Math.min(current, total)) / total * 100) + "%";
            }
        }

        function updateTrimDisplay() {
            const total = state.duration;
            const trim = normalizeTrim(els.startRange.value, els.endRange.value, total);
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

        function markEdited() {
            state.savedPlan = null;
            state.downloadedPlan = false;
            clearRenderedOutput("Not rendered — edit changed");
            updateOutput();
        }

        function clearSource() {
            if (state.objectUrl) {
                URL.revokeObjectURL(state.objectUrl);
                state.objectUrl = "";
            }
            state.sourceFile = null;
            state.duration = 0;
            state.width = 0;
            state.height = 0;
            state.fingerprint = "";
            state.previewEnd = null;
            state.savedPlan = null;
            state.downloadedPlan = false;
            clearRenderedOutput("Not rendered");
            els.video.onloadedmetadata = null;
            els.video.onerror = null;
            els.video.pause();
            els.video.removeAttribute("src");
            els.video.load();
            els.video.hidden = true;
            if (els.metaPanel) els.metaPanel.hidden = true;
            if (els.input) els.input.value = "";
            setEditingEnabled(false);
            updateTrimDisplay();
            updateOutput();
        }

        function showValidationErrors(errors, prefix) {
            const messages = errors.map(function (code) { return ERROR_TEXT[code] || code; });
            setStatus(els.fileStatus, prefix + " " + messages.join(" "), "error");
        }

        function applySavedPlan() {
            let plan = null;
            try {
                plan = JSON.parse(localStorage.getItem(EDIT_KEY) || "null");
            } catch (error) {
                plan = null;
            }
            if (!plan || plan.schema !== "golden-demo-edit/v1") return false;
            if (!plan.source || plan.source.fingerprint !== state.fingerprint) return false;

            const trim = normalizeTrim(plan.edit && plan.edit.trimStart, plan.edit && plan.edit.trimEnd, state.duration);
            els.startRange.value = String(trim.start);
            els.endRange.value = String(trim.end);
            els.mute.checked = Boolean(plan.edit && plan.edit.muted);
            els.notes.value = plan.edit && plan.edit.notes ? String(plan.edit.notes).slice(0, 400) : "";
            state.savedPlan = plan;
            clearRenderedOutput("Not rendered — edit plan restored");
            updateTrimDisplay();
            updateOutput();
            setStatus(els.editStatus, "A saved edit plan for this source was restored from this browser.", "ok");
            return true;
        }

        function handleMetadata(file) {
            if (state.sourceFile !== file) return;
            const meta = {
                duration: els.video.duration,
                width: els.video.videoWidth,
                height: els.video.videoHeight
            };
            const result = validateVideoMetadata(meta);
            if (!result.ok) {
                state.duration = 0;
                state.width = 0;
                state.height = 0;
                state.fingerprint = "";
                clearRenderedOutput("Not rendered");
                updateOutput();
                showValidationErrors(result.errors, "This video cannot be edited in this milestone.");
                setEditingEnabled(false);
                els.video.hidden = true;
                return;
            }

            state.duration = Number(meta.duration);
            state.width = Number(meta.width);
            state.height = Number(meta.height);
            state.fingerprint = sourceFingerprint(file, meta);
            state.savedPlan = null;
            state.downloadedPlan = false;
            clearRenderedOutput("Not rendered");
            els.video.hidden = false;
            const total = roundTenths(state.duration);
            els.startRange.min = "0";
            els.endRange.min = "0";
            els.startRange.max = String(total);
            els.endRange.max = String(total);
            els.startRange.step = "0.1";
            els.endRange.step = "0.1";
            els.startRange.value = "0";
            els.endRange.value = String(total);
            if (els.startNumber) {
                els.startNumber.min = "0";
                els.startNumber.max = String(total);
                els.startNumber.step = "0.1";
                els.startNumber.value = "0.0";
            }
            if (els.endNumber) {
                els.endNumber.min = "0";
                els.endNumber.max = String(total);
                els.endNumber.step = "0.1";
                els.endNumber.value = total.toFixed(1);
            }
            setEditingEnabled(true);
            updateMeta();
            updateTrimDisplay();
            updateOutput();
            if (!applySavedPlan()) {
                setStatus(els.editStatus, "Source ready. Choose a start and end point, then save or download the edit plan.", "ok");
            }
            setStatus(els.fileStatus, "Video loaded locally. The original file is unchanged and was not uploaded.", "ok");
        }

        function loadFile(file) {
            if (!file) return;
            const fileResult = validateVideoFile(file);
            if (!fileResult.ok) {
                clearSource();
                showValidationErrors(fileResult.errors, "This file cannot be used.");
                return;
            }

            if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
            state.sourceFile = file;
            state.objectUrl = URL.createObjectURL(file);
            state.duration = 0;
            state.width = 0;
            state.height = 0;
            state.fingerprint = "";
            state.previewEnd = null;
            state.savedPlan = null;
            clearRenderedOutput("Not rendered");
            updateOutput();
            updateTrimDisplay();
            els.video.hidden = false;
            els.video.src = state.objectUrl;
            setEditingEnabled(false);
            setStatus(els.fileStatus, "Reading video metadata locally…", "warn");
            setStatus(els.editStatus, "Waiting for the browser to read the source metadata.", "");

            els.video.onloadedmetadata = function () { handleMetadata(file); };
            els.video.onerror = function () {
                if (state.sourceFile !== file) return;
                setStatus(els.fileStatus, "The browser could not decode this video. Try MP4 or WebM, or another browser.", "error");
                setEditingEnabled(false);
            };
            els.video.load();
        }

        function readTrimFromControls() {
            return normalizeTrim(els.startRange.value, els.endRange.value, state.duration);
        }

        function previewSelectedRange() {
            if (!state.sourceFile || !state.duration) return;
            const trim = readTrimFromControls();
            state.previewEnd = trim.end;
            try {
                els.video.currentTime = trim.start;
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

        function downloadPlan() {
            if (!state.sourceFile) {
                setStatus(els.editStatus, "Add a source video before downloading an edit plan.", "error");
                return;
            }
            const trim = readTrimFromControls();
            const plan = buildEditPlan({
                name: state.sourceFile.name,
                size: state.sourceFile.size,
                type: state.sourceFile.type,
                lastModified: state.sourceFile.lastModified,
                duration: state.duration,
                width: state.width,
                height: state.height,
                fingerprint: state.fingerprint
            }, {
                start: trim.start,
                end: trim.end,
                muted: els.mute.checked,
                notes: els.notes.value
            });
            const base = state.sourceFile.name.replace(/\.[^.]+$/, "") || "product-video";
            const blob = new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = base + "-edit-plan.json";
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
            state.downloadedPlan = true;
            updateOutput();
            setStatus(els.editStatus, "Edit plan downloaded. It references the source and does not contain or overwrite the video.", "ok");
        }

        function savePlan() {
            if (!state.sourceFile) {
                setStatus(els.editStatus, "Add a source video before saving an edit plan.", "error");
                return;
            }
            const trim = readTrimFromControls();
            const plan = buildEditPlan({
                name: state.sourceFile.name,
                size: state.sourceFile.size,
                type: state.sourceFile.type,
                lastModified: state.sourceFile.lastModified,
                duration: state.duration,
                width: state.width,
                height: state.height,
                fingerprint: state.fingerprint
            }, {
                start: trim.start,
                end: trim.end,
                muted: els.mute.checked,
                notes: els.notes.value
            });
            try {
                localStorage.setItem(EDIT_KEY, JSON.stringify(plan));
                state.savedPlan = plan;
                updateOutput();
                setStatus(els.editStatus, "Edit plan saved in this browser. The video file itself is not saved.", "ok");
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
            setStatus(els.editStatus, "Saved edit plan cleared from this browser. The source video is unchanged.", "ok");
        }

        function onTrimInput() {
            const trim = normalizeTrim(els.startRange.value, els.endRange.value, state.duration);
            els.startRange.value = String(trim.start);
            els.endRange.value = String(trim.end);
            updateTrimDisplay();
            markEdited();
        }

        function onNumberInput(which) {
            const value = which === "start" ? els.startNumber.value : els.endNumber.value;
            if (which === "start") {
                els.startRange.value = String(Math.min(Number(value) || 0, Number(els.endRange.value) - MIN_TRIM_SECONDS));
            } else {
                els.endRange.value = String(Math.max(Number(value) || 0, Number(els.startRange.value) + MIN_TRIM_SECONDS));
            }
            onTrimInput();
        }

        els.input.addEventListener("change", function () {
            const file = els.input.files && els.input.files[0];
            if (file) loadFile(file);
        });
        els.startRange.addEventListener("input", onTrimInput);
        els.endRange.addEventListener("input", onTrimInput);
        if (els.startNumber) els.startNumber.addEventListener("input", function () { onNumberInput("start"); });
        if (els.endNumber) els.endNumber.addEventListener("input", function () { onNumberInput("end"); });
        els.setStart.addEventListener("click", function () {
            const latestStart = Math.max(0, Math.min(els.video.currentTime, Number(els.endRange.value) - MIN_TRIM_SECONDS));
            els.startRange.value = String(roundTenths(latestStart));
            onTrimInput();
        });
        els.setEnd.addEventListener("click", function () {
            const earliestEnd = Math.min(state.duration, Math.max(els.video.currentTime, Number(els.startRange.value) + MIN_TRIM_SECONDS));
            els.endRange.value = String(roundTenths(earliestEnd));
            onTrimInput();
        });
        els.previewRange.addEventListener("click", previewSelectedRange);
        els.resetTrim.addEventListener("click", function () {
            els.startRange.value = "0";
            els.endRange.value = String(roundTenths(state.duration));
            onTrimInput();
        });
        els.mute.addEventListener("change", markEdited);
        els.notes.addEventListener("input", markEdited);
        els.savePlan.addEventListener("click", savePlan);
        els.downloadPlan.addEventListener("click", downloadPlan);
        els.clearPlan.addEventListener("click", clearSavedPlan);
        if (els.renderButton) els.renderButton.addEventListener("click", renderSelectedRange);
        if (els.cancelRender) els.cancelRender.addEventListener("click", cancelRender);
        if (els.downloadRendered) els.downloadRendered.addEventListener("click", downloadRendered);
        if (els.clearRendered) els.clearRendered.addEventListener("click", clearRendered);
        if (els.removeVideo) els.removeVideo.addEventListener("click", function () {
            clearSource();
            setStatus(els.fileStatus, "Source removed from this page. No file was deleted from your device.", "");
            setStatus(els.editStatus, "No source selected.", "");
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
