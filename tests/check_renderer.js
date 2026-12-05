#!/usr/bin/env node
/**
 * GOLDEN AI ADVERTISING STUDIO — local renderer checks.
 *
 * Loads the real site/studio-renderer.js and checks limits, range validation,
 * output planning, codec selection, error handling and page integration.
 * Nothing is copied.
 *
 * Run: node tests/check_renderer.js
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
vm.runInContext(fs.readFileSync(path.join(site, "studio-renderer.js"), "utf8"), sandbox, {
    filename: "studio-renderer.js"
});

const RENDERER = sandbox.GOLDEN_STUDIO_RENDERER;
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

function file(name, size, type) {
    return { name: name, size: size, type: type, lastModified: 1700000000000 };
}

function request(overrides) {
    const base = {
        file: file("product.mp4", 12 * 1024 * 1024, "video/mp4"),
        start: 1,
        end: 5,
        duration: 10,
        width: 1080,
        height: 1920,
        muted: false
    };
    return Object.assign(base, overrides || {});
}

check("renderer exposes the conservative browser-render limits", () => {
    assert(RENDERER.ENGINE === "mediarecorder-webm", "wrong engine name");
    assert(RENDERER.MAX_RENDER_BYTES === 100 * 1024 * 1024, "wrong render byte limit");
    assert(RENDERER.MAX_RENDER_SECONDS === 60, "wrong render duration limit");
    assert(RENDERER.MAX_OUTPUT_DIMENSION === 1280, "wrong output dimension limit");
    assert(RENDERER.FPS === 30, "wrong output frame rate");
    assert(RENDERER.MIN_RENDER_SECONDS === 0.1, "wrong minimum range");
});

check("caps output dimensions and keeps them even", () => {
    const landscape = RENDERER.targetDimensions(1920, 1080);
    assert(landscape.width === 1280 && landscape.height === 720, "landscape cap failed");
    const portrait = RENDERER.targetDimensions(1080, 1920);
    assert(portrait.width === 720 && portrait.height === 1280, "portrait cap failed");
    const small = RENDERER.targetDimensions(320, 240);
    assert(small.width === 320 && small.height === 240, "small source was upscaled");
    const odd = RENDERER.targetDimensions(641, 361);
    assert(odd.width % 2 === 0 && odd.height % 2 === 0, "odd dimensions were not made even");
});

check("chooses a WebM codec for audio and muted output", () => {
    const audio = RENDERER.chooseMimeType(true, (type) => type === "video/webm;codecs=vp8,opus");
    assert(audio === "video/webm;codecs=vp8,opus", "audio codec was not selected");
    const muted = RENDERER.chooseMimeType(false, (type) => type === "video/webm;codecs=vp8");
    assert(muted === "video/webm;codecs=vp8", "muted codec was not selected");
    assert(RENDERER.chooseMimeType(true, () => false) === null, "unsupported codecs were accepted");
});

check("builds safe output filenames", () => {
    assert(RENDERER.renderFilename("My Product 2026.mov") === "My-Product-2026-trim.webm", "filename was not sanitized");
    assert(RENDERER.renderFilename("") === "product-video-trim.webm", "empty filename fallback failed");
});

check("accepts a valid render request", () => {
    const result = RENDERER.validateRenderRequest(request());
    assert(result.ok, "valid request was rejected: " + result.errors.join(","));
});

check("rejects missing, empty, oversized and non-video sources", () => {
    assert(!RENDERER.validateRenderRequest(request({ file: null })).ok, "missing source was accepted");
    assert(!RENDERER.validateRenderRequest(request({ file: file("empty.mp4", 0, "video/mp4") })).ok, "empty source was accepted");
    assert(!RENDERER.validateRenderRequest(request({ file: file("huge.mp4", RENDERER.MAX_RENDER_BYTES + 1, "video/mp4") })).ok, "oversized source was accepted");
    assert(!RENDERER.validateRenderRequest(request({ file: file("poster.jpg", 2000, "image/jpeg") })).ok, "photo was accepted");
});

check("rejects invalid, short, outside and long trim ranges", () => {
    assert(!RENDERER.validateRenderRequest(request({ start: 5, end: 5 })).ok, "empty range was accepted");
    assert(!RENDERER.validateRenderRequest(request({ start: 5, end: 4 })).ok, "reversed range was accepted");
    assert(!RENDERER.validateRenderRequest(request({ start: 1, end: 1.05 })).ok, "too-short range was accepted");
    assert(!RENDERER.validateRenderRequest(request({ start: 1, end: 11 })).ok, "outside range was accepted");
    assert(!RENDERER.validateRenderRequest(request({ start: 0, end: 61, duration: 120 })).ok, "long range was accepted");
});

check("rejects unreadable duration and dimensions", () => {
    assert(!RENDERER.validateRenderRequest(request({ duration: NaN })).ok, "missing duration was accepted");
    assert(!RENDERER.validateRenderRequest(request({ width: 0 })).ok, "missing width was accepted");
    assert(!RENDERER.validateRenderRequest(request({ height: NaN })).ok, "missing height was accepted");
});

check("keeps source, edit instructions and output separate in the render plan", () => {
    const plan = RENDERER.buildRenderPlan(request({ muted: true, sourceFingerprint: "fp-1" }));
    assert(plan.engine === "mediarecorder-webm", "wrong engine");
    assert(plan.source.name === "product.mp4", "source name missing");
    assert(plan.source.fingerprint === "fp-1", "fingerprint missing");
    assert(plan.edit.start === 1 && plan.edit.end === 5, "trim missing");
    assert(plan.edit.muted === true, "mute flag missing");
    assert(plan.render.audio === false, "muted plan still claims audio");
    assert(plan.render.width === 720 && plan.render.height === 1280, "render dimensions missing");
    assert(plan.output.kind === "rendered-video", "wrong output kind");
    assert(plan.output.filename === "product-trim.webm", "wrong output filename");
    assert(!("file" in plan.source), "raw file leaked into the plan");
    assert(!JSON.stringify(plan).includes("blob:"), "blob URL leaked into the plan");
});

check("reports unsupported browser instead of pretending to render", () => {
    const support = RENDERER.detectSupport({});
    assert(support.mediaRecorder === false, "empty environment reported MediaRecorder");
    assert(RENDERER.canRender({}) === false, "empty environment reported render support");
    const promise = RENDERER.render(request());
    assert(promise && typeof promise.then === "function", "render did not return a promise");
    promise.catch(function () { /* The browser test exercises the real rejection path. */ });
});

check("maps errors to honest messages", () => {
    assert(RENDERER.errorMessage("source-too-large").includes("100 MB"), "size message missing");
    assert(RENDERER.errorMessage("range-too-long").includes("60-second"), "duration message missing");
    assert(RENDERER.errorMessage("unsupported-browser").includes("Chrome"), "browser message missing");
});

check("the studio page includes the local render controls", () => {
    const html = fs.readFileSync(path.join(site, "studio.html"), "utf8");
    for (const id of [
        "demoRenderBtn", "demoCancelRender", "demoRenderProgress", "demoRenderStatus",
        "demoRenderedPreview", "demoRenderedMeta", "demoRenderedSize",
        "demoRenderedDuration", "demoRenderedDimensions", "demoRenderedAudio",
        "demoRenderedType", "demoDownloadRendered", "demoClearRendered"
    ]) {
        assert(html.includes('id="' + id + '"'), "missing #" + id);
    }
    assert(html.includes('src="studio-renderer.js"'), "renderer script is not loaded");
    assert(html.includes("100 MB source"), "render size limit is not stated");
    assert(html.includes("60 seconds selected range"), "render duration limit is not stated");
    assert(html.includes("720p maximum output"), "render output limit is not stated");
});

check("the renderer makes no network calls and preserves the source", () => {
    const js = fs.readFileSync(path.join(site, "studio-renderer.js"), "utf8");
    for (const pattern of [/\bfetch\b/, /\bXMLHttpRequest\b/, /\bWebSocket\b/, /\bEventSource\b/, /\bsendBeacon\b/]) {
        assert(!pattern.test(js), "network call found: " + pattern);
    }
    assert(!/\.write\(/.test(js), "a file write was found");
    assert(js.includes("does not modify it"), "source-preservation message is missing");
});

let failed = 0;
for (const [name, ok, detail] of results) {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : " — " + detail}`);
    if (!ok) failed += 1;
}
console.log(`\n${results.length - failed}/${results.length} renderer checks passed`);
process.exit(failed ? 1 : 0);
