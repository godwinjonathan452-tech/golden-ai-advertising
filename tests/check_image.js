#!/usr/bin/env node
/**
 * GOLDEN AI ADVERTISING STUDIO — image processing test.
 *
 * Loads the real site/studio-render.js and exercises the plain-background
 * removal helper with a synthetic canvas. Nothing is copied.
 *
 * Run: node tests/check_image.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const source = fs.readFileSync(path.join(__dirname, "..", "site", "studio-render.js"), "utf8");
const sandbox = {};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(source, sandbox, { filename: "studio-render.js" });
const RENDER = sandbox.GOLDEN_STUDIO_RENDER;

function makeCanvas(width, height, painter) {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            const offset = (y * width + x) * 4;
            const pixel = painter(x, y);
            data[offset] = pixel[0];
            data[offset + 1] = pixel[1];
            data[offset + 2] = pixel[2];
            data[offset + 3] = pixel[3];
        }
    }
    return {
        width,
        height,
        data,
        getContext() {
            return {
                getImageData() {
                    return { data, width, height };
                },
                putImageData(imageData) {
                    data.set(imageData.data);
                }
            };
        }
    };
}

function alphaAt(canvas, x, y) {
    return canvas.data[(y * canvas.width + x) * 4 + 3];
}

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

check("removes a connected plain background", () => {
    const canvas = makeCanvas(7, 7, (x, y) => {
        const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        return center ? [210, 40, 40, 255] : [250, 250, 250, 255];
    });
    RENDER.removeBackground(canvas, 30);
    assert(alphaAt(canvas, 0, 0) === 0, "corner was not removed");
    assert(alphaAt(canvas, 6, 6) === 0, "opposite corner was not removed");
});

check("keeps the product centre opaque", () => {
    const canvas = makeCanvas(7, 7, (x, y) => {
        const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        return center ? [210, 40, 40, 255] : [250, 250, 250, 255];
    });
    RENDER.removeBackground(canvas, 30);
    assert(alphaAt(canvas, 3, 3) === 255, "centre alpha=" + alphaAt(canvas, 3, 3));
});

check("hex colours convert to rgba", () => {
    assert(RENDER.hexToRgba("#abc", 0.5) === "rgba(170,187,204,0.5)", RENDER.hexToRgba("#abc", 0.5));
    assert(RENDER.hexToRgba("#e7bd65", 1) === "rgba(231,189,101,1)", RENDER.hexToRgba("#e7bd65", 1));
});

let failures = 0;
const width = 76;
console.log("\nGOLDEN AI ADVERTISING STUDIO — image processing\n" + "=".repeat(width));
for (const [name, ok, detail] of results) {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
    if (!ok) failures += 1;
}
console.log("=".repeat(width));
console.log(`${results.length - failures}/${results.length} checks passed`);
process.exit(failures ? 1 : 0);
