/*
 * GOLDEN AI ADVERTISING STUDIO — clip sequence model
 * Milestone 3A · ordered clips, per-clip trim and sequence plans
 * Founder: Godwin Jonathan
 *
 * Pure data helpers. This module never reads the DOM, never touches a file
 * object's contents and never uploads anything.
 */

(function (global) {
    "use strict";

    const MAX_CLIPS = 6;
    const MAX_SEQUENCE_SECONDS = 180;
    const MAX_SEQUENCE_BYTES = 300 * 1024 * 1024;
    const MAX_CLIP_RENDER_SECONDS = 60;
    const MIN_CLIP_SECONDS = 0.1;

    function number(value) {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : NaN;
    }

    function clipDuration(clip) {
        const start = number(clip && clip.trimStart);
        const end = number(clip && clip.trimEnd);
        if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
        return end - start;
    }

    function sequenceDuration(clips) {
        if (!Array.isArray(clips)) return 0;
        return clips.reduce(function (sum, clip) { return sum + clipDuration(clip); }, 0);
    }

    function totalBytes(clips) {
        if (!Array.isArray(clips)) return 0;
        return clips.reduce(function (sum, clip) {
            const size = number(clip && clip.file && clip.file.size);
            return sum + (Number.isFinite(size) ? size : 0);
        }, 0);
    }

    function validateClipList(clips) {
        const errors = [];
        if (!Array.isArray(clips) || clips.length === 0) {
            return { ok: false, errors: ["no-clips"], totalDuration: 0, totalBytes: 0 };
        }
        if (clips.length > MAX_CLIPS) errors.push("too-many-clips");

        let duration = 0;
        let bytes = 0;
        clips.forEach(function (clip, index) {
            const prefix = "clip-" + (index + 1) + ":";
            if (!clip || !clip.file) {
                errors.push(prefix + "missing-source");
                return;
            }
            const fileSize = number(clip.file.size);
            if (!Number.isFinite(fileSize) || fileSize <= 0) errors.push(prefix + "empty-source");
            bytes += Number.isFinite(fileSize) ? fileSize : 0;

            const sourceDuration = number(clip.duration);
            if (!Number.isFinite(sourceDuration) || sourceDuration <= 0) {
                errors.push(prefix + "duration-unreadable");
            }

            const start = number(clip.trimStart);
            const end = number(clip.trimEnd);
            if (!Number.isFinite(start) || !Number.isFinite(end)) {
                errors.push(prefix + "range-unreadable");
                return;
            }
            if (start < 0 || end <= start) {
                errors.push(prefix + "range-invalid");
            } else if (end - start < MIN_CLIP_SECONDS) {
                errors.push(prefix + "range-too-short");
            } else if (Number.isFinite(sourceDuration) && end > sourceDuration + 0.05) {
                errors.push(prefix + "range-outside-source");
            } else if (end - start > MAX_CLIP_RENDER_SECONDS) {
                errors.push(prefix + "range-too-long");
            }
            duration += Math.max(0, end - start);
        });

        if (duration > MAX_SEQUENCE_SECONDS) errors.push("sequence-too-long");
        if (bytes > MAX_SEQUENCE_BYTES) errors.push("sequence-too-large");

        return {
            ok: errors.length === 0,
            errors: errors,
            totalDuration: duration,
            totalBytes: bytes
        };
    }

    function moveClip(clips, from, to) {
        const copy = Array.isArray(clips) ? clips.slice() : [];
        if (!Number.isInteger(from) || !Number.isInteger(to)) return copy;
        if (from < 0 || from >= copy.length || to < 0 || to >= copy.length) return copy;
        const moved = copy.splice(from, 1)[0];
        copy.splice(to, 0, moved);
        return copy;
    }

    function removeClip(clips, index) {
        const copy = Array.isArray(clips) ? clips.slice() : [];
        if (!Number.isInteger(index) || index < 0 || index >= copy.length) return copy;
        copy.splice(index, 1);
        return copy;
    }

    function planClip(clip, index) {
        const start = number(clip && clip.trimStart);
        const end = number(clip && clip.trimEnd);
        return {
            order: index + 1,
            name: clip && clip.file && clip.file.name ? String(clip.file.name) : "",
            size: clip && clip.file && Number.isFinite(Number(clip.file.size)) ? Number(clip.file.size) : 0,
            type: clip && clip.file && clip.file.type ? String(clip.file.type) : "",
            lastModified: clip && clip.file && Number.isFinite(Number(clip.file.lastModified)) ? Number(clip.file.lastModified) : 0,
            duration: clip && Number.isFinite(Number(clip.duration)) ? Number(clip.duration) : 0,
            width: clip && Number.isFinite(Number(clip.width)) ? Number(clip.width) : 0,
            height: clip && Number.isFinite(Number(clip.height)) ? Number(clip.height) : 0,
            fingerprint: clip && clip.fingerprint ? String(clip.fingerprint) : "",
            trimStart: Number.isFinite(start) ? start : 0,
            trimEnd: Number.isFinite(end) ? end : 0,
            trimmedDuration: clipDuration(clip)
        };
    }

    function buildSequencePlan(clips, edit, now) {
        const createdAt = now instanceof Date ? now.toISOString() : new Date(now || Date.now()).toISOString();
        const list = Array.isArray(clips) ? clips : [];
        return {
            schema: "golden-demo-sequence/v1",
            createdAt: createdAt,
            clips: list.map(planClip),
            edit: {
                muted: Boolean(edit && edit.muted),
                notes: edit && edit.notes ? String(edit.notes).slice(0, 400) : ""
            },
            sequence: {
                clipCount: list.length,
                totalDuration: sequenceDuration(list),
                maxClips: MAX_CLIPS,
                maxSeconds: MAX_SEQUENCE_SECONDS,
                maxBytes: MAX_SEQUENCE_BYTES
            },
            output: {
                kind: "edit-plan",
                rendered: false,
                note: "Rendered video export is local WebM only. The original clips are unchanged."
            }
        };
    }

    function sameClip(planClipValue, clip) {
        if (!planClipValue || !clip || !clip.file) return false;
        if (planClipValue.fingerprint && clip.fingerprint) {
            return planClipValue.fingerprint === clip.fingerprint;
        }
        return planClipValue.name === clip.file.name
            && Number(planClipValue.size) === Number(clip.file.size)
            && Number(planClipValue.lastModified) === Number(clip.file.lastModified);
    }

    function planMatchesClips(plan, clips) {
        if (!plan || plan.schema !== "golden-demo-sequence/v1" || !Array.isArray(plan.clips)) return false;
        if (!Array.isArray(clips) || plan.clips.length !== clips.length) return false;
        return plan.clips.every(function (entry, index) { return sameClip(entry, clips[index]); });
    }

    function applyPlanToClips(plan, clips) {
        if (!planMatchesClips(plan, clips)) return null;
        return clips.map(function (clip, index) {
            const entry = plan.clips[index];
            return Object.assign({}, clip, {
                trimStart: Number(entry.trimStart),
                trimEnd: Number(entry.trimEnd)
            });
        });
    }

    global.GOLDEN_STUDIO_CLIPS = Object.freeze({
        MAX_CLIPS: MAX_CLIPS,
        MAX_SEQUENCE_SECONDS: MAX_SEQUENCE_SECONDS,
        MAX_SEQUENCE_BYTES: MAX_SEQUENCE_BYTES,
        MAX_CLIP_RENDER_SECONDS: MAX_CLIP_RENDER_SECONDS,
        MIN_CLIP_SECONDS: MIN_CLIP_SECONDS,
        clipDuration: clipDuration,
        sequenceDuration: sequenceDuration,
        totalBytes: totalBytes,
        validateClipList: validateClipList,
        moveClip: moveClip,
        removeClip: removeClip,
        buildSequencePlan: buildSequencePlan,
        planMatchesClips: planMatchesClips,
        applyPlanToClips: applyPlanToClips
    });
})(typeof window !== "undefined" ? window : globalThis);
