#!/usr/bin/env node
/**
 * GOLDEN AI ADVERTISING STUDIO — Real Product Demonstration Editor checks.
 *
 * Loads the real site/studio-editor.js and checks the validation, trim-plan,
 * source/edit/output separation and static HTML integration. Nothing is copied.
 *
 * Run: node tests/check_editor.js
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const site = path.join(root, "site");

const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Number,
    String,
    Array,
    Object,
    RegExp,
    Blob: function Blob(parts, options) {
        this.parts = parts;
        this.options = options;
    },
    URL: { createObjectURL: () => "blob:test", revokeObjectURL: () => {} }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(site, "studio-editor.js"), "utf8"), sandbox, {
    filename: "studio-editor.js"
});

const EDITOR = sandbox.GOLDEN_STUDIO_EDITOR;
const results = [];

function check(name, fn) {
    try {
        fn();
        results.push([name, true, ""]);
    } catch (error) {
        results.push([name, false, error.message]);
    }
}

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function file(name, size, type, lastModified) {
    return {
        name: name,
        size: size,
        type: type,
        lastModified: lastModified || 1700000000000
    };
}

check("editor module exposes the approved local limits", () => {
    assert(EDITOR.MAX_VIDEO_BYTES === 500 * 1024 * 1024, "wrong byte limit");
    assert(EDITOR.MAX_VIDEO_SECONDS === 600, "wrong duration limit");
    assert(EDITOR.MIN_VIDEO_SECONDS === 2, "wrong minimum duration");
    assert(EDITOR.MAX_DIMENSION === 4096, "wrong dimension limit");
    assert(EDITOR.EDIT_KEY.startsWith("goldenAdvertising"), "storage key is not namespaced");
});

check("accepts a normal phone video file", () => {
    const result = EDITOR.validateVideoFile(file("product.mp4", 12 * 1024 * 1024, "video/mp4"));
    assert(result.ok, "valid MP4 was rejected: " + result.errors.join(","));
});

check("accepts a known extension when MIME is missing", () => {
    const result = EDITOR.validateVideoFile(file("product.mov", 2 * 1024 * 1024, ""));
    assert(result.ok, "MOV with missing MIME was rejected");
    assert(result.warnings.includes("mime-type-missing"), "missing MIME warning was not recorded");
});

check("rejects a photo and an audio file", () => {
    assert(!EDITOR.validateVideoFile(file("poster.jpg", 4000, "image/jpeg")).ok, "photo was accepted");
    assert(!EDITOR.validateVideoFile(file("voice.ogg", 4000, "audio/ogg")).ok, "audio was accepted");
});

check("rejects an empty or oversized video", () => {
    assert(!EDITOR.validateVideoFile(file("empty.mp4", 0, "video/mp4")).ok, "empty file was accepted");
    assert(!EDITOR.validateVideoFile(file("huge.mp4", EDITOR.MAX_VIDEO_BYTES + 1, "video/mp4")).ok, "oversized file was accepted");
});

check("accepts valid metadata", () => {
    const result = EDITOR.validateVideoMetadata({ duration: 12.5, width: 1080, height: 1920 });
    assert(result.ok, "valid metadata was rejected: " + result.errors.join(","));
});

check("rejects metadata outside the approved limits", () => {
    assert(!EDITOR.validateVideoMetadata({ duration: 601, width: 1080, height: 1920 }).ok, "long video was accepted");
    assert(!EDITOR.validateVideoMetadata({ duration: 1, width: 1080, height: 1920 }).ok, "short video was accepted");
    assert(!EDITOR.validateVideoMetadata({ duration: 12, width: 7680, height: 4320 }).ok, "8K video was accepted");
    assert(!EDITOR.validateVideoMetadata({ duration: NaN, width: 1080, height: 1920 }).ok, "unreadable duration was accepted");
    assert(!EDITOR.validateVideoMetadata({ duration: 12, width: 0, height: 0 }).ok, "unreadable dimensions were accepted");
});

check("normalizes and clamps trim ranges", () => {
    const inside = EDITOR.normalizeTrim(2.04, 8.06, 12);
    assert(inside.start === 2, "start was not rounded/clamped");
    assert(inside.end === 8.1, "end was not rounded/clamped");

    const outside = EDITOR.normalizeTrim(-4, 40, 12);
    assert(outside.start === 0 && outside.end === 12, "out-of-range trim was not clamped");

    const tooSmall = EDITOR.normalizeTrim(5, 5, 12);
    assert(tooSmall.end - tooSmall.start >= EDITOR.MIN_TRIM_SECONDS - 0.001, "minimum trim was not enforced");

    const atEnd = EDITOR.normalizeTrim(12, 12, 12);
    assert(atEnd.end === 12 && atEnd.start < 12, "end trim was not moved back");
});

check("builds a source/edit/output-separated edit plan", () => {
    const source = {
        name: "product.mp4",
        size: 12345,
        type: "video/mp4",
        lastModified: 1700000000000,
        duration: 20,
        width: 1080,
        height: 1920,
        fingerprint: "fingerprint-1"
    };
    const plan = EDITOR.buildEditPlan(source, {
        start: 2,
        end: 12,
        muted: true,
        notes: "Keep the close-up."
    }, new Date("2026-12-03T00:00:00.000Z"));

    assert(plan.schema === "golden-demo-edit/v1", "wrong schema");
    assert(plan.source.name === "product.mp4", "source name changed");
    assert(plan.source.fingerprint === "fingerprint-1", "source fingerprint changed");
    assert(plan.edit.trimStart === 2 && plan.edit.trimEnd === 12, "trim not recorded");
    assert(plan.edit.muted === true, "mute flag not recorded");
    assert(plan.output.kind === "edit-plan", "wrong output kind");
    assert(plan.output.rendered === false, "rendered output was falsely claimed");
    assert(!("file" in plan.source), "raw file object leaked into the plan");
    assert(!("objectUrl" in plan.source), "object URL leaked into the plan");
    assert(!JSON.stringify(plan).includes("blob:"), "blob URL leaked into the plan");
    assert(plan.createdAt === "2026-12-03T00:00:00.000Z", "creation time not stable");
});

check("source fingerprint is stable and changes with source identity", () => {
    const meta = { duration: 12.04, width: 1080, height: 1920 };
    const first = EDITOR.sourceFingerprint(file("product.mp4", 1000, "video/mp4"), meta);
    const second = EDITOR.sourceFingerprint(file("product.mp4", 1000, "video/mp4"), meta);
    const changed = EDITOR.sourceFingerprint(file("other.mp4", 1000, "video/mp4"), meta);
    assert(first === second, "fingerprint is not stable");
    assert(first !== changed, "fingerprint does not change with the file");
});

check("formats duration and bytes for the interface", () => {
    assert(EDITOR.formatDuration(0) === "0:00.0", "zero duration format");
    assert(EDITOR.formatDuration(65.4) === "1:05.4", "minute duration format");
    assert(EDITOR.formatDuration(59.96) === "1:00.0", "duration does not carry into the next minute");
    assert(EDITOR.formatDuration(600) === "10:00.0", "ten-minute limit format");
    assert(EDITOR.formatBytes(1024) === "1 KB", "KB format");
    assert(EDITOR.formatBytes(2 * 1024 * 1024) === "2.0 MB", "MB format");
});

check("the studio page includes the local editor controls", () => {
    const html = fs.readFileSync(path.join(site, "studio.html"), "utf8");
    for (const id of [
        "demo-editor", "demoVideoInput", "demoVideoPreview", "demoVideoMeta",
        "demoTimeline", "demoTrimStart", "demoTrimEnd", "demoMute",
        "demoSavePlan", "demoDownloadPlan", "demoOutputSource", "demoOutputPlan"
    ]) {
        assert(html.includes('id="' + id + '"'), "missing #" + id);
    }
    assert(/<video[^>]+id="demoVideoPreview"[^>]+playsinline/.test(html), "preview is not playsinline");
    assert(html.includes('accept="video/mp4,video/webm,video/quicktime'), "video upload accept list is missing");
    assert(html.includes('src="studio-editor.js"'), "editor script is not loaded");
    assert(html.includes('href="studio-editor.css"'), "editor stylesheet is not loaded");
    assert(html.includes("Local WebM rendering is available above"), "rendered output boundary is not stated");
});

check("the editor makes no network calls and keeps the source unchanged", () => {
    const js = fs.readFileSync(path.join(site, "studio-editor.js"), "utf8");
    for (const pattern of [/\bfetch\b/, /\bXMLHttpRequest\b/, /\bWebSocket\b/, /\bEventSource\b/, /\bsendBeacon\b/]) {
        assert(!pattern.test(js), "network call found: " + pattern);
    }
    assert(!/\.write\(/.test(js), "a file write was found");
    assert(js.includes("URL.revokeObjectURL"), "object URL is not revoked");
    assert(js.includes("The original file is unchanged"), "source-preservation message is missing");
});

let failed = 0;
for (const [name, ok, detail] of results) {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : " — " + detail}`);
    if (!ok) failed += 1;
}
console.log(`\n${results.length - failed}/${results.length} editor checks passed`);
process.exit(failed ? 1 : 0);
