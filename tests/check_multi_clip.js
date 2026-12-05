#!/usr/bin/env node
/**
 * GOLDEN AI ADVERTISING STUDIO — multi-clip sequence checks.
 *
 * Loads the real site/studio-clips.js and site/studio-renderer.js. Checks
 * ordering, per-clip trims, sequence limits, plan safety and page integration.
 * Nothing is copied.
 *
 * Run: node tests/check_multi_clip.js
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
for (const file of ["studio-clips.js", "studio-renderer.js"]) {
    vm.runInContext(fs.readFileSync(path.join(site, file), "utf8"), sandbox, { filename: file });
}

const CLIPS = sandbox.GOLDEN_STUDIO_CLIPS;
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
    return { name: name, size: size, type: type || "video/mp4", lastModified: 1700000000000 };
}

function clip(name, overrides) {
    return Object.assign({
        file: file(name || "clip.mp4", 10 * 1024 * 1024),
        objectUrl: "blob:" + (name || "clip"),
        url: "blob:" + (name || "clip"),
        duration: 10,
        width: 1080,
        height: 1920,
        fingerprint: "fp-" + (name || "clip"),
        trimStart: 1,
        trimEnd: 6,
        hasAudio: true
    }, overrides || {});
}

function sequenceRequest(overrides) {
    return Object.assign({
        clips: [clip("one.mp4"), clip("two.mp4")],
        muted: false
    }, overrides || {});
}

check("clip model exposes conservative sequence limits", () => {
    assert(CLIPS.MAX_CLIPS === 6, "wrong clip limit");
    assert(CLIPS.MAX_SEQUENCE_SECONDS === 180, "wrong sequence duration limit");
    assert(CLIPS.MAX_SEQUENCE_BYTES === 300 * 1024 * 1024, "wrong sequence byte limit");
    assert(CLIPS.MAX_CLIP_RENDER_SECONDS === 60, "wrong per-clip render limit");
    assert(CLIPS.MIN_CLIP_SECONDS === 0.1, "wrong minimum clip duration");
});

check("calculates per-clip and total selected duration", () => {
    const clips = [clip("one.mp4", { trimStart: 1, trimEnd: 6 }), clip("two.mp4", { trimStart: 2, trimEnd: 9 })];
    assert(CLIPS.clipDuration(clips[0]) === 5, "first clip duration");
    assert(CLIPS.clipDuration(clips[1]) === 7, "second clip duration");
    assert(CLIPS.sequenceDuration(clips) === 12, "sequence duration");
    assert(CLIPS.totalBytes(clips) === 20 * 1024 * 1024, "total bytes");
});

check("moves clips without mutating the original list", () => {
    const original = [clip("one.mp4"), clip("two.mp4"), clip("three.mp4")];
    const moved = CLIPS.moveClip(original, 0, 2);
    assert(original.map((item) => item.file.name).join(",") === "one.mp4,two.mp4,three.mp4", "original list was mutated");
    assert(moved.map((item) => item.file.name).join(",") === "two.mp4,three.mp4,one.mp4", "move order wrong");
    assert(CLIPS.moveClip(original, -1, 2).length === 3, "invalid source index changed list");
    assert(CLIPS.moveClip(original, 0, 9).length === 3, "invalid target index changed list");
});

check("removes clips without mutating the original list", () => {
    const original = [clip("one.mp4"), clip("two.mp4"), clip("three.mp4")];
    const removed = CLIPS.removeClip(original, 1);
    assert(original.length === 3, "original list was mutated");
    assert(removed.map((item) => item.file.name).join(",") === "one.mp4,three.mp4", "remove order wrong");
    assert(CLIPS.removeClip(original, 99).length === 3, "invalid index changed list");
});

check("accepts a valid multi-clip sequence", () => {
    const result = CLIPS.validateClipList([clip("one.mp4"), clip("two.mp4")]);
    assert(result.ok, "valid sequence was rejected: " + result.errors.join(","));
    assert(result.totalDuration === 10, "wrong total duration");
});

check("rejects too many clips", () => {
    const many = [];
    for (let index = 0; index < CLIPS.MAX_CLIPS + 1; index += 1) many.push(clip("clip-" + index + ".mp4"));
    const result = CLIPS.validateClipList(many);
    assert(!result.ok && result.errors.includes("too-many-clips"), "too many clips were accepted");
});

check("rejects a sequence longer than 180 seconds", () => {
    const long = [
        clip("one.mp4", { duration: 60, trimStart: 0, trimEnd: 60 }),
        clip("two.mp4", { duration: 60, trimStart: 0, trimEnd: 60 }),
        clip("three.mp4", { duration: 60, trimStart: 0, trimEnd: 60 }),
        clip("four.mp4", { duration: 60, trimStart: 0, trimEnd: 60 })
    ];
    const result = CLIPS.validateClipList(long);
    assert(!result.ok && result.errors.includes("sequence-too-long"), "long sequence was accepted");
});

check("rejects an aggregate source larger than 300 MB", () => {
    const large = [
        clip("one.mp4", { file: file("one.mp4", 100 * 1024 * 1024) }),
        clip("two.mp4", { file: file("two.mp4", 100 * 1024 * 1024) }),
        clip("three.mp4", { file: file("three.mp4", 100 * 1024 * 1024) }),
        clip("four.mp4", { file: file("four.mp4", 100 * 1024 * 1024) })
    ];
    const result = CLIPS.validateClipList(large);
    assert(!result.ok && result.errors.includes("sequence-too-large"), "large sequence was accepted");
});

check("rejects invalid and out-of-range clip trims", () => {
    assert(!CLIPS.validateClipList([clip("one.mp4", { trimStart: 5, trimEnd: 5 })]).ok, "empty trim was accepted");
    assert(!CLIPS.validateClipList([clip("one.mp4", { trimStart: 5, trimEnd: 4 })]).ok, "reversed trim was accepted");
    assert(!CLIPS.validateClipList([clip("one.mp4", { trimStart: 1, trimEnd: 62, duration: 120 })]).ok, "long clip trim was accepted");
    assert(!CLIPS.validateClipList([clip("one.mp4", { trimStart: 1, trimEnd: 12, duration: 10 })]).ok, "outside trim was accepted");
    assert(!CLIPS.validateClipList([clip("one.mp4", { duration: NaN })]).ok, "unreadable duration was accepted");
});

check("builds a safe sequence plan without file objects or blob URLs", () => {
    const plan = CLIPS.buildSequencePlan([clip("one.mp4"), clip("two.mp4", { trimStart: 2, trimEnd: 8 })], {
        muted: true,
        notes: "Keep the product reveal."
    }, new Date("2026-12-05T12:00:00.000Z"));
    assert(plan.schema === "golden-demo-sequence/v1", "wrong schema");
    assert(plan.clips.length === 2, "wrong clip count");
    assert(plan.clips[0].order === 1 && plan.clips[1].order === 2, "order missing");
    assert(plan.clips[1].trimStart === 2 && plan.clips[1].trimEnd === 8, "per-clip trim missing");
    assert(plan.sequence.totalDuration === 11, "wrong total duration");
    assert(plan.edit.muted === true && plan.edit.notes === "Keep the product reveal.", "edit fields missing");
    assert(plan.output.kind === "edit-plan" && plan.output.rendered === false, "rendered output was falsely claimed");
    assert(!("file" in plan.clips[0]) && !("objectUrl" in plan.clips[0]), "raw file or object URL leaked");
    assert(!JSON.stringify(plan).includes("blob:"), "blob URL leaked into the plan");
});

check("matches and restores a plan only when clips still match", () => {
    const clips = [clip("one.mp4"), clip("two.mp4")];
    const plan = CLIPS.buildSequencePlan(clips, { muted: false, notes: "" });
    assert(CLIPS.planMatchesClips(plan, clips), "matching plan was rejected");
    const applied = CLIPS.applyPlanToClips(plan, clips);
    assert(applied && applied[0].trimStart === 1 && applied[0].trimEnd === 6, "plan trim was not applied");
    assert(clips[0].trimStart === 1, "source clip was mutated");
    const changed = [clip("one.mp4"), clip("other.mp4")];
    assert(!CLIPS.planMatchesClips(plan, changed), "different clips matched");
    assert(CLIPS.applyPlanToClips(plan, changed) === null, "different clips were restored");
});

check("sequence renderer accepts a valid request and caps output", () => {
    const result = RENDERER.validateSequenceRequest(sequenceRequest());
    assert(result.ok, "valid sequence render request was rejected: " + result.errors.join(","));
    assert(result.totalDuration === 10, "wrong sequence render duration");
    const dimensions = RENDERER.targetSequenceDimensions(sequenceRequest().clips);
    assert(dimensions.width === 720 && dimensions.height === 1280, "portrait output dimensions wrong");
    assert(RENDERER.renderSequenceFilename(sequenceRequest().clips) === "one-sequence-trim.webm", "sequence filename wrong");
});

check("sequence renderer rejects missing clips, too many clips and oversized totals", () => {
    assert(!RENDERER.validateSequenceRequest({ clips: [] }).ok, "empty sequence was accepted");
    const many = [];
    for (let index = 0; index < RENDERER.MAX_SEQUENCE_CLIPS + 1; index += 1) many.push(clip("clip-" + index + ".mp4"));
    assert(!RENDERER.validateSequenceRequest({ clips: many }).ok, "too many clips were accepted");
    const long = [
        clip("one.mp4", { duration: 60, trimStart: 0, trimEnd: 60 }),
        clip("two.mp4", { duration: 60, trimStart: 0, trimEnd: 60 }),
        clip("three.mp4", { duration: 60, trimStart: 0, trimEnd: 60 }),
        clip("four.mp4", { duration: 60, trimStart: 0, trimEnd: 60 })
    ];
    assert(!RENDERER.validateSequenceRequest({ clips: long }).ok, "long sequence was accepted");
    const large = [
        clip("one.mp4", { file: file("one.mp4", 100 * 1024 * 1024) }),
        clip("two.mp4", { file: file("two.mp4", 100 * 1024 * 1024) }),
        clip("three.mp4", { file: file("three.mp4", 100 * 1024 * 1024) }),
        clip("four.mp4", { file: file("four.mp4", 100 * 1024 * 1024) })
    ];
    assert(!RENDERER.validateSequenceRequest({ clips: large }).ok, "large sequence was accepted");
});

check("sequence renderer rejects missing URLs and per-clip overruns", () => {
    const missingUrl = sequenceRequest();
    delete missingUrl.clips[0].url;
    assert(!RENDERER.validateSequenceRequest(missingUrl).ok, "missing URL was accepted");
    const overrun = sequenceRequest();
    overrun.clips[0].end = 70;
    overrun.clips[0].duration = 120;
    assert(!RENDERER.validateSequenceRequest(overrun).ok, "per-clip overrun was accepted");
});

check("the studio page exposes multi-clip controls and limits", () => {
    const html = fs.readFileSync(path.join(site, "studio.html"), "utf8");
    for (const id of [
        "demoClipList", "demoClipSummary", "demoPreviewSequence",
        "demoRenderBtn", "demoCancelRender", "demoRenderStatus"
    ]) {
        assert(html.includes('id="' + id + '"'), "missing #" + id);
    }
    assert(/<input[^>]+id="demoVideoInput"[^>]+multiple/.test(html), "file input is not multiple");
    assert(html.includes('src="studio-clips.js"'), "clip model script is not loaded");
    assert(html.includes("6 clips"), "clip limit is not stated");
    assert(html.includes("180-second sequence limit"), "sequence duration limit is not stated");
    assert(html.includes("300 MB aggregate source limit"), "aggregate byte limit is not stated");
    assert(html.includes("MP4 is not built"), "MP4 boundary is not stated");
});

check("multi-clip code makes no network calls", () => {
    for (const name of ["studio-clips.js", "studio-renderer.js", "studio-editor.js"]) {
        const js = fs.readFileSync(path.join(site, name), "utf8");
        for (const pattern of [/\bfetch\b/, /\bXMLHttpRequest\b/, /\bWebSocket\b/, /\bEventSource\b/, /\bsendBeacon\b/]) {
            assert(!pattern.test(js), "network call found in " + name + ": " + pattern);
        }
    }
});

let failed = 0;
for (const [name, ok, detail] of results) {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : " — " + detail}`);
    if (!ok) failed += 1;
}
console.log(`\n${results.length - failed}/${results.length} multi-clip checks passed`);
process.exit(failed ? 1 : 0);
