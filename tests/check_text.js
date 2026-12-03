#!/usr/bin/env node
/**
 * GOLDEN AI ADVERTISING STUDIO — canvas text layout test.
 *
 * Loads the real site/studio-render.js and exercises its exported wrapping,
 * fitting and layout functions against a stub 2D context. Nothing is copied.
 *
 * Run: node tests/check_text.js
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

let fontSize = 32;
let fontWeight = "";
const drawn = [];

const ctx = {
    fillStyle: "",
    textAlign: "",
    textBaseline: "",
    measureText(text) {
        const factor = fontWeight === "700" || fontWeight === "800" ? 0.58 : 0.52;
        return { width: String(text).length * fontSize * factor };
    },
    fillText(text, x, y) {
        drawn.push({ text: String(text), x, y, size: fontSize, weight: fontWeight });
    }
};

Object.defineProperty(ctx, "font", {
    get() {
        return `${fontWeight} ${fontSize}px test`;
    },
    set(value) {
        const match = /^\s*(700|800)?\s*(\d+(?:\.\d+)?)px/.exec(String(value));
        fontWeight = match && match[1] ? match[1] : "";
        fontSize = match ? Number(match[2]) : 32;
    }
});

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
function widthOf(text, size) {
    const previous = fontSize;
    fontSize = size;
    const width = ctx.measureText(text).width;
    fontSize = previous;
    return width;
}

check("wraps a normal sentence without exceeding the width", () => {
    ctx.font = "700 32px test";
    const lines = RENDER.wrapText(ctx, "A hand-stitched leather tote made for everyday confidence.", 280);
    assert(lines.length > 1, "expected more than one line");
    for (const line of lines) {
        assert(widthOf(line, 32) <= 280, `line too wide: ${line}`);
    }
});

check("preserves every word and its order", () => {
    ctx.font = "700 32px test";
    const text = "One product photo becomes a complete advertising campaign";
    const lines = RENDER.wrapText(ctx, text, 240);
    assert(lines.join(" ").replace(/\s+/g, " ").trim() === text, "word order changed");
});

check("splits a single word that is wider than the line", () => {
    ctx.font = "700 32px test";
    const lines = RENDER.wrapText(ctx, "Supercalifragilisticexpialidocious", 100);
    assert(lines.length > 1, "long word was not split");
    for (const line of lines) {
        assert(widthOf(line, 32) <= 100, `chunk too wide: ${line}`);
    }
});

check("returns no lines for empty text", () => {
    ctx.font = "700 32px test";
    assert(RENDER.wrapText(ctx, "", 300).length === 0, "empty text produced lines");
    assert(RENDER.wrapText(ctx, "   ", 300).length === 0, "whitespace produced lines");
});

check("fitLines leaves a short list unchanged", () => {
    const lines = ["one", "two"];
    const fitted = RENDER.fitLines(ctx, lines, 3, 300);
    assert(fitted.length === 2, "short list length changed");
    assert(fitted[0] === "one" && fitted[1] === "two", "short list content changed");
});

check("fitLines truncates and adds an ellipsis", () => {
    ctx.font = "700 32px test";
    const fitted = RENDER.fitLines(ctx, ["first line", "second line", "third line", "fourth line"], 2, 220);
    assert(fitted.length === 2, `expected 2 lines, got ${fitted.length}`);
    assert(fitted[1].endsWith("…"), "last line has no ellipsis");
    assert(widthOf(fitted[1], 32) <= 220, "truncated line is too wide");
});

check("layoutBlock keeps a long headline inside its limits", () => {
    const block = RENDER.layoutBlock(ctx, "Extraordinary handcrafted signature collection product for every occasion", {
        maxWidth: 280,
        maxLines: 3,
        baseSize: 44,
        minSize: 12,
        weight: "700"
    });
    assert(block.lines.length <= 3, `too many lines: ${block.lines.length}`);
    assert(block.size >= 12, `font below minimum: ${block.size}`);
    for (const line of block.lines) {
        assert(widthOf(line, block.size) <= 280, `line too wide: ${line}`);
    }
});

check("layoutBlock keeps the base size when the text already fits", () => {
    const block = RENDER.layoutBlock(ctx, "Short line", {
        maxWidth: 600,
        maxLines: 2,
        baseSize: 30,
        minSize: 12,
        weight: "700"
    });
    assert(block.size === 30, `expected size 30, got ${block.size}`);
    assert(block.lines.length === 1, "short text wrapped unexpectedly");
});

check("drawFitted draws every line and returns its block", () => {
    drawn.length = 0;
    const block = RENDER.drawFitted(ctx, "A clear product promise that should wrap across a few lines", 360, 400, {
        maxWidth: 260,
        maxLines: 3,
        baseSize: 36,
        minSize: 12,
        weight: "700",
        color: "#ffffff"
    });
    assert(block.lines.length >= 1, "no lines returned");
    assert(drawn.length === block.lines.length, `drew ${drawn.length} of ${block.lines.length} lines`);
    for (let index = 1; index < drawn.length; index += 1) {
        assert(drawn[index].y > drawn[index - 1].y, "line baselines are not increasing");
    }
});

check("paintBlock draws the expected number of lines", () => {
    drawn.length = 0;
    const block = RENDER.layoutBlock(ctx, "A short advertising line", {
        maxWidth: 500,
        maxLines: 2,
        baseSize: 30,
        minSize: 12,
        weight: "700"
    });
    RENDER.paintBlock(ctx, block, 100, 200, "center", "#ffffff");
    assert(drawn.length === block.lines.length, "paintBlock line count mismatch");
});

let failures = 0;
const width = 92;
console.log("\nGOLDEN AI ADVERTISING STUDIO — canvas text layout\n" + "=".repeat(width));
for (const [name, ok, detail] of results) {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
    if (!ok) failures += 1;
}
console.log("=".repeat(width));
console.log(`${results.length - failures}/${results.length} checks passed`);
process.exit(failures ? 1 : 0);
