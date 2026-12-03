#!/usr/bin/env node
/**
 * GOLDEN AI ADVERTISING STUDIO — WebM duration metadata test.
 *
 * Exercises the real site/studio-video.js byte transform. Builds a minimal
 * EBML WebM header with an Info element, injects a duration, and verifies the
 * output remains a valid WebM container with a readable duration.
 *
 * Run: node tests/check_webm.js
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const site = path.join(__dirname, "..", "site");
const sandbox = {
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
    RegExp,
    Uint8Array,
    DataView,
    Blob
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(site, "studio-video.js"), "utf8"), sandbox, { filename: "studio-video.js" });

const VIDEO = sandbox.GOLDEN_STUDIO_VIDEO;

const results = [];
function check(name, fn) {
    return Promise.resolve()
        .then(fn)
        .then(() => results.push([name, true, ""]))
        .catch((error) => results.push([name, false, error.message]));
}
function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function concat(parts) {
    const length = parts.reduce((total, part) => total + part.length, 0);
    const output = new Uint8Array(length);
    let position = 0;
    for (const part of parts) {
        output.set(part, position);
        position += part.length;
    }
    return output;
}

function element(id, payload) {
    return concat([new Uint8Array(id), new Uint8Array([0x80 | payload.length]), payload]);
}

function textBytes(text) {
    return new Uint8Array(Buffer.from(text, "utf8"));
}

function durationElement(ms) {
    const value = new Uint8Array(8);
    new DataView(value.buffer).setFloat64(0, ms, false);
    return concat([new Uint8Array([0x44, 0x89, 0x88]), value]);
}

function makeWebM(includeDuration) {
    const payload = concat([
        element([0x2a, 0xd7, 0xb1], new Uint8Array([0x0f, 0x42, 0x40])),
        element([0x4d, 0x80], textBytes("test")),
        element([0x57, 0x41], textBytes("test")),
        includeDuration ? durationElement(2000) : new Uint8Array()
    ]);
    const info = element([0x15, 0x49, 0xa9, 0x66], payload);
    const unknown = new Uint8Array([0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]);
    return concat([new Uint8Array([0x18, 0x53, 0x80, 0x67]), unknown, info]);
}

function findDuration(bytes) {
    for (let index = 0; index < bytes.length - 10; index += 1) {
        if (bytes[index] === 0x44 && bytes[index + 1] === 0x89 && bytes[index + 2] === 0x88) {
            return new DataView(bytes.buffer, bytes.byteOffset + index + 3, 8).getFloat64(0, false);
        }
    }
    return null;
}

const checks = [
    check("detects a missing duration", () => {
        assert(VIDEO.hasDuration(makeWebM(false)) === false, "reported a duration that is not present");
    }),

    check("inserts duration into an Info element", () => {
        const input = makeWebM(false);
        const output = VIDEO.fixDurationBytes(input, 6000);
        assert(output, "fixDurationBytes returned null");
        assert(output.length === input.length + 11, `expected +11 bytes, got ${output.length - input.length}`);
        assert(VIDEO.hasDuration(output), "duration was not inserted");
        const duration = findDuration(output);
        assert(Math.abs(duration - 6000) < 0.01, `duration is ${duration}, expected 6000`);
        const infoOffset = output.findIndex((value, index) =>
            value === 0x15 && output[index + 1] === 0x49 && output[index + 2] === 0xa9 && output[index + 3] === 0x66
        );
        assert(infoOffset >= 0, "Info element missing");
        assert((output[infoOffset + 4] & 0x7f) === 32, "Info size was not updated");
        assert(output[4] === 0x01 && output[11] === 0xff, "unknown Segment size was not preserved");
    }),

    check("updates an existing duration without changing length", () => {
        const input = makeWebM(true);
        const output = VIDEO.fixDurationBytes(input, 2500);
        assert(output, "fixDurationBytes returned null");
        assert(output.length === input.length, "existing duration changed the file length");
        const duration = findDuration(output);
        assert(Math.abs(duration - 2500) < 0.01, `duration is ${duration}, expected 2500`);
    }),

    check("rejects invalid input without throwing", () => {
        assert(VIDEO.fixDurationBytes(new Uint8Array([1, 2, 3]), 1000) === null, "invalid input was accepted");
        assert(VIDEO.fixDurationBytes(makeWebM(false), 0) === null, "zero duration was accepted");
    }),

    check("patches a Blob locally", async () => {
        const blob = new Blob([makeWebM(false)], { type: "video/webm" });
        const patched = await VIDEO.fixDuration(blob, 4000);
        const bytes = new Uint8Array(await patched.arrayBuffer());
        assert(VIDEO.hasDuration(bytes), "Blob patch did not add a duration");
    })
];

(async () => {
    await Promise.all(checks);
    const width = 78;
    console.log("\nGOLDEN AI ADVERTISING STUDIO — WebM duration metadata\n" + "=".repeat(width));
    let failures = 0;
    for (const [name, ok, detail] of results) {
        console.log(`${ok ? "PASS" : "FAIL"}  ${name.padEnd(38)} ${detail}`);
        if (!ok) failures += 1;
    }
    console.log("=".repeat(width));
    console.log(`${results.length - failures}/${results.length} checks passed`);
    process.exitCode = failures ? 1 : 0;
})();
