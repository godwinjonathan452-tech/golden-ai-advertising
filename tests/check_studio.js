#!/usr/bin/env node
/**
 * GOLDEN AI ADVERTISING STUDIO — engine test.
 *
 * Loads the real studio-data.js, studio-copy.js and studio-render.js files
 * into a sandbox and exercises the rule-based engine, compliance checks,
 * text fitting, scene planning and subtitle output. Nothing is copied.
 *
 * Run: node tests/check_studio.js
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const site = path.join(__dirname, "..", "site");

function makeContext() {
    let fontSize = 25;
    let fontWeight = "";
    const context = {
        font: "",
        fillStyle: "",
        textAlign: "",
        textBaseline: "",
        measureText(text) {
            const factor = fontWeight === "bold" || fontWeight === "800" || fontWeight === "700" ? 0.58 : 0.52;
            return { width: String(text).length * fontSize * factor };
        },
        fillText() {},
        fillRect() {},
        beginPath() {},
        moveTo() {},
        lineTo() {},
        quadraticCurveTo() {},
        closePath() {},
        fill() {},
        stroke() {},
        clip() {},
        save() {},
        restore() {},
        translate() {},
        scale() {},
        drawImage() {},
        arc() {},
        createLinearGradient() { return { addColorStop() {} }; },
        createRadialGradient() { return { addColorStop() {} }; }
    };
    Object.defineProperty(context, "font", {
        get() {
            return `${fontWeight} ${fontSize}px Arial`;
        },
        set(value) {
            const match = /^\s*(bold|800|700|600|500|normal)?\s*(\d+)px/.exec(value);
            if (match) {
                fontWeight = match[1] && /bold|800|700/.test(match[1]) ? "bold" : "";
                fontSize = Number(match[2]);
            }
        }
    });
    return context;
}

const sandbox = {
    console,
    Intl,
    Math,
    Date,
    JSON,
    Number,
    String,
    Array,
    Object,
    RegExp,
    Uint8Array,
    Uint8ClampedArray,
    Blob: function Blob(parts, options) {
        this.parts = parts;
        this.options = options;
    },
    URL: { createObjectURL: () => "blob:test", revokeObjectURL: () => {} },
    document: {
        createElement() {
            return {
                width: 0,
                height: 0,
                getContext() {
                    return makeContext();
                }
            };
        }
    }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const file of ["studio-data.js", "studio-copy.js", "studio-intel.js", "studio-render.js"]) {
    vm.runInContext(fs.readFileSync(path.join(site, file), "utf8"), sandbox, { filename: file });
}

const DATA = sandbox.GOLDEN_STUDIO_DATA;
const COPY = sandbox.GOLDEN_STUDIO_COPY;
const RENDER = sandbox.GOLDEN_STUDIO_RENDER;
const INTEL = sandbox.GOLDEN_STUDIO_INTEL;
const U = DATA.utils;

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

const sampleInput = {
    departmentId: "fashion",
    productName: "Golden Leather Tote",
    brandName: "G&D Creation",
    category: "leather bag",
    description: "Hand-stitched leather tote with an adjustable strap and a lifetime repair promise.",
    benefit: "everyday confidence",
    audience: "people who dress with intention",
    price: "NGN 25,000",
    contact: "+234 800 000 0000",
    website: "gdcreation.example",
    tagline: "Made to be kept"
};

check("twelve departments with complete data", () => {
    assert(DATA.departments.length === 12, `expected 12 departments, got ${DATA.departments.length}`);
    const ids = new Set();
    for (const department of DATA.departments) {
        assert(!ids.has(department.id), `duplicate department id ${department.id}`);
        ids.add(department.id);
        for (const field of ["name", "icon", "tagline", "category", "tone"]) {
            assert(department[field], `${department.id} is missing ${field}`);
        }
        for (const field of ["benefits", "audiences", "styles", "ctas", "hashtags", "compliance"]) {
            assert(Array.isArray(department[field]) && department[field].length > 0, `${department.id} has no ${field}`);
        }
        assert(department.palette && department.palette.bg1 && department.palette.accent, `${department.id} palette incomplete`);
    }
});

check("every department generates complete copy", () => {
    for (const department of DATA.departments) {
        const campaign = COPY.generateCampaign(Object.assign({}, sampleInput, { departmentId: department.id }));
        for (const field of ["headline", "subheadline", "description", "script", "cta"]) {
            assert(campaign[field] && campaign[field].trim().length > 0, `${department.id}: ${field} empty`);
            assert(!/undefined|null|\{\{|\}\}/.test(campaign[field]), `${department.id}: ${field} has a placeholder`);
        }
        assert(campaign.hashtags.length >= 3, `${department.id}: too few hashtags`);
        assert(campaign.storyboard.length === 5, `${department.id}: expected 5 storyboard scenes`);
        assert(campaign.compliance.length > 0, `${department.id}: no compliance notes`);
    }
});

check("all 12 departments use distinct advertising language", () => {
    const inputWithoutTagline = Object.assign({}, sampleInput, { tagline: "" });
    for (let variation = 0; variation < 6; variation += 1) {
        const campaigns = DATA.departments.map((department) => COPY.generateCampaign(
            Object.assign({}, inputWithoutTagline, { departmentId: department.id }),
            { variation }
        ));
        for (const field of ["headline", "description", "script"]) {
            const values = campaigns.map((campaign) => campaign[field]);
            assert(new Set(values).size === values.length, `${field} repeats at variation ${variation}`);
        }
        const bodies = campaigns.map((campaign) => campaign.description.replace(campaign.cta, "").trim());
        assert(new Set(bodies).size === bodies.length, `description body repeats at variation ${variation}`);
        const subheads = campaigns.map((campaign) => campaign.subheadline);
        assert(new Set(subheads).size === subheads.length, `subheadline repeats at variation ${variation}`);
    }
});

check("copy is deterministic for the same input", () => {
    const first = COPY.generateCampaign(sampleInput);
    const second = COPY.generateCampaign(sampleInput);
    assert(first.headline === second.headline, "headline changed between identical runs");
    assert(first.script === second.script, "script changed between identical runs");
    const other = COPY.generateCampaign(sampleInput, { variation: 1 });
    assert(other.headline !== first.headline, "variation 1 produced the same headline as variation 0");
});

check("headlines stay within a publishable length", () => {
    for (const department of DATA.departments) {
        for (let variation = 0; variation < 6; variation += 1) {
            const campaign = COPY.generateCampaign(
                Object.assign({}, sampleInput, {
                    departmentId: department.id,
                    productName: "Extraordinary Handcrafted Signature Collection Product"
                }),
                { variation }
            );
            assert(campaign.headline.length <= 93, `${department.id} v${variation}: headline ${campaign.headline.length} chars`);
        }
    }
});

check("scripts are a usable commercial length", () => {
    const campaign = COPY.generateCampaign(sampleInput);
    const words = campaign.script.split(/\s+/).filter(Boolean).length;
    assert(words >= 25 && words <= 90, `script has ${words} words`);
    assert(campaign.readSeconds >= 8, `readSeconds is ${campaign.readSeconds}`);
});

check("claim scanner catches absolute claims", () => {
    const flagged = COPY.scanClaims("Guaranteed cure, 100% risk-free, clinically proven miracle.");
    const terms = flagged.map((item) => item.term);
    for (const expected of ["guaranteed", "cure", "100%", "risk-free", "clinically proven", "miracle"]) {
        assert(terms.includes(expected), `did not flag ${expected}`);
    }
    assert(COPY.scanClaims("Handmade leather bag with a repair promise.").length === 0, "clean copy was flagged");
});

check("healthcare copy avoids prohibited claim language", () => {
    const campaign = COPY.generateCampaign(
        Object.assign({}, sampleInput, {
            departmentId: "healthcare",
            productName: "Everyday Care Clinic",
            category: "healthcare service",
            description: "Friendly appointments, clear information and support for everyday wellbeing."
        })
    );
    const text = [campaign.headline, campaign.subheadline, campaign.description, campaign.script].join(" ").toLowerCase();
    for (const banned of ["guaranteed", "cure", "100%", "risk-free", "miracle", "clinically proven", "permanent"]) {
        assert(!text.includes(banned), `healthcare copy contains "${banned}"`);
    }
    assert(campaign.compliance.some((note) => /emergency/i.test(note)), "healthcare compliance has no emergency notice");
});

check("poster and video formats cover all orientations", () => {
    const ratios = DATA.formats.map((format) => format.ratio);
    for (const ratio of ["4:5", "1:1", "9:16", "16:9"]) {
        assert(ratios.includes(ratio), `missing poster ratio ${ratio}`);
    }
    const videoRatios = DATA.videoFormats.map((format) => `${format.width}x${format.height}`);
    for (const size of ["720x1280", "720x720", "1280x720"]) {
        assert(videoRatios.includes(size), `missing video size ${size}`);
    }
});

check("text wrapping keeps long words inside the frame", () => {
    const ctx = makeContext();
    ctx.font = "43px Arial";
    const width = 600;
    const lines = RENDER.wrapText(ctx, "Supercalifragilisticexpialidociousproductnamewithaverylongword", width);
    assert(lines.length > 1, "oversized word was not split");
    for (const line of lines) {
        assert(ctx.measureText(line).width <= width, `line overflows: ${line}`);
    }
});

check("layoutBlock respects max lines and max width", () => {
    const ctx = makeContext();
    const block = RENDER.layoutBlock(
        ctx,
        "An extremely long advertising headline that keeps going well past the available width of the poster",
        { maxWidth: 520, maxLines: 2, weight: "800", baseSize: 64, minSize: 30 }
    );
    assert(block.lines.length <= 2, `drew ${block.lines.length} lines`);
    for (const line of block.lines) {
        assert(ctx.measureText(line).width <= 520, `line overflows: ${line}`);
    }
    assert(block.lines[block.lines.length - 1].endsWith("…") || block.lines.length < 2, "truncation marker missing");
});

check("scene plan covers the full duration without gaps", () => {
    const campaign = COPY.generateCampaign(sampleInput);
    const spec = {
        campaign,
        product: { name: "Golden Leather Tote", price: "NGN 25,000", contact: "+234 800 000 0000" },
        duration: 12
    };
    const scenes = RENDER.scenePlan(spec);
    assert(scenes.length === 5, `expected 5 scenes, got ${scenes.length}`);
    assert(Math.abs(scenes[0].start) < 0.001, `first scene starts at ${scenes[0].start}`);
    assert(Math.abs(scenes[scenes.length - 1].end - 12) < 0.001, "last scene does not end at the duration");
    for (let index = 1; index < scenes.length; index += 1) {
        assert(Math.abs(scenes[index].start - scenes[index - 1].end) < 0.001, `gap between scenes ${index - 1} and ${index}`);
    }
    for (const scene of scenes) {
        assert(scene.caption && scene.caption.trim().length > 0, `scene ${scene.index} has no caption`);
        assert(scene.end > scene.start, `scene ${scene.index} has no duration`);
    }
});

check("SRT output follows the subtitle format", () => {
    const srt = RENDER.toSRT([
        { start: 0, end: 2.4, caption: "First line" },
        { start: 2.4, end: 12, caption: "Second line" }
    ]);
    assert(/^1\n00:00:00,000 --> 00:00:02,400\nFirst line\n\n2\n/.test(srt), `unexpected SRT:\n${srt}`);
    assert(srt.trim().endsWith("Second line"), "SRT does not end with the last caption");
});

check("HTML escaping neutralises markup", () => {
    const escaped = U.escapeHTML('<img src=x onerror="alert(1)"> & more');
    assert(!escaped.includes("<img"), "angle brackets were not escaped");
    assert(escaped.includes("&lt;img"), "expected &lt;img");
    assert(escaped.includes("&amp;"), "ampersand was not escaped");
});

check("plans are structured and none is on sale", () => {
    assert(DATA.plans.length === 6, `expected 6 plans, got ${DATA.plans.length}`);
    const active = DATA.plans.filter((plan) => plan.status === "ACTIVE IN THIS BUILD");
    assert(active.length === 1 && active[0].id === "free", "only the free preview may be active");
    for (const plan of DATA.plans) {
        assert(plan.features.length >= 3, `${plan.id} has too few features`);
        assert(plan.note, `${plan.id} has no note`);
    }
});

check("international currency formatting works without conversion", () => {
    assert(DATA.currencies.length >= 10, "too few currencies");
    const naira = U.formatPrice("25000", "NGN");
    assert(naira.includes("25,000"), `unexpected NGN formatting: ${naira}`);
    const usd = U.formatPrice("25000", "USD");
    assert(usd.includes("25,000"), `unexpected USD formatting: ${usd}`);
    assert(U.formatPrice("25% off", "NGN") === "25% off", "non-numeric offer was altered");
});

check("Creative Director returns a full rule-based plan", () => {
    const result = COPY.analyseProduct(sampleInput, {
        brightness: 0.5,
        contrast: 0.4,
        orientation: "portrait",
        uniformity: 0.2,
        dominant: [{ hex: "#332211", share: 0.5 }]
    });
    assert(result.benefits.length >= 1, "no benefits identified");
    assert(result.styles.length >= 2, "no styles recommended");
    assert(result.strategy.length >= 4, "strategy too short");
    assert(result.concepts.length === 3, "expected 3 concepts");
    assert(result.headlines.length === 5, "expected 5 headlines");
    assert(result.script.length > 40, "script too short");
    assert(result.ctas.length >= 3, "no calls to action");
    assert(result.alternatives.length >= 2, "no alternative campaigns");
    assert(result.productionNotes.some((note) => /background/i.test(note)), "no background advice");
});

check("video environment and camera data are complete", () => {
    assert(DATA.videoEnvironments.length >= 5, `expected 5 environments, got ${DATA.videoEnvironments.length}`);
    assert(DATA.cameraMoves.length >= 5, `expected 5 camera moves, got ${DATA.cameraMoves.length}`);
    for (const environment of DATA.videoEnvironments) {
        assert(environment.id && environment.label && environment.description, "environment is incomplete");
    }
    for (const camera of DATA.cameraMoves) {
        assert(camera.id && camera.label && camera.description, "camera move is incomplete");
    }
});

check("storyboard carries shot direction and camera movement", () => {
    const campaign = COPY.generateCampaign(sampleInput);
    for (const scene of campaign.storyboard) {
        assert(scene.shot, `scene ${scene.title} has no shot`);
        assert(["push", "pan", "drift", "hold", "pull"].includes(scene.camera), `scene ${scene.title} has bad camera`);
    }
});

check("camera engine moves, pans, drifts, pulls and holds", () => {
    const width = 720;
    const height = 1280;
    const scene = { camera: "push" };
    const start = RENDER.cameraFor({ cameraMode: "auto" }, scene, 0, 4, width, height);
    const end = RENDER.cameraFor({ cameraMode: "auto" }, scene, 4, 4, width, height);
    assert(end.scale > start.scale, "push-in does not scale up");
    const pan = RENDER.cameraFor({ cameraMode: "pan" }, scene, 4, 4, width, height);
    assert(Math.abs(pan.x) > 0, "pan does not move horizontally");
    const drift = RENDER.cameraFor({ cameraMode: "drift" }, scene, 4, 4, width, height);
    assert(Math.abs(drift.y) > 0, "drift does not move vertically");
    const pullStart = RENDER.cameraFor({ cameraMode: "pull" }, scene, 0, 4, width, height);
    const pullEnd = RENDER.cameraFor({ cameraMode: "pull" }, scene, 4, 4, width, height);
    assert(pullEnd.scale < pullStart.scale, "pull-back does not scale down");
    const hold = RENDER.cameraFor({ cameraMode: "hold" }, scene, 2, 4, width, height);
    assert(hold.scale === 1 && hold.x === 0 && hold.y === 0, "hold camera moved");
});

check("video frame renders every environment without throwing", () => {
    const campaign = COPY.generateCampaign(sampleInput);
    for (const environment of DATA.videoEnvironments) {
        const spec = {
            campaign,
            department: DATA.departmentById("fashion"),
            brand: { name: "G&D Creation", primary: "#e8b4b8" },
            product: { name: "Golden Leather Tote", price: "NGN 25,000", contact: "+234 800 000 0000" },
            videoFormat: DATA.videoFormats[0],
            duration: 10,
            transition: "slide",
            environment: environment.id,
            cameraMode: "auto",
            captions: true,
            scenes: RENDER.scenePlan({ campaign, duration: 10 })
        };
        const ctx = makeContext();
        RENDER.drawVideoFrame(ctx, spec, 3.2);
    }
});

check("product intelligence scores completeness and photo notes", () => {
    const withPhoto = INTEL.productIntelligence(sampleInput, {
        width: 1200,
        height: 900,
        orientation: "landscape",
        brightness: 0.52,
        contrast: 0.41,
        uniformity: 0.2,
        dominant: [{ hex: "#332211", share: 0.4 }]
    });
    assert(withPhoto.score === 100, `expected 100, got ${withPhoto.score}`);
    assert(withPhoto.imageNotes.some((note) => /background/i.test(note)), "no background note");
    const withoutPhoto = INTEL.productIntelligence({ departmentId: "food" }, null);
    assert(withoutPhoto.score < 60, "empty product should score low");
    assert(withoutPhoto.risks.length > 0, "empty product has no risks");
});

check("workforce brief contains seven specialist roles", () => {
    const campaign = COPY.generateCampaign(sampleInput);
    const analysis = COPY.analyseProduct(sampleInput, null);
    const quality = INTEL.qualityJudge(sampleInput, campaign, { imageStats: null, formatId: "portrait", captions: true });
    const roles = INTEL.workforceBrief(sampleInput, campaign, analysis, quality, INTEL.markets[0]);
    assert(roles.length === 7, `expected 7 roles, got ${roles.length}`);
    for (const role of roles) {
        assert(role.title && role.output.length >= 2, `${role.id} is incomplete`);
    }
});

check("quality judge rewards complete copy and blocks unsafe claims", () => {
    const campaign = COPY.generateCampaign(sampleInput);
    const good = INTEL.qualityJudge(sampleInput, campaign, {
        imageStats: { brightness: 0.5, contrast: 0.4 },
        formatId: "portrait",
        captions: true
    });
    assert(good.score >= 95, `complete campaign scored ${good.score}`);
    assert(good.verdict === "Ready for human review", `unexpected verdict ${good.verdict}`);
    assert(good.blockers.length === 0, "complete campaign has blockers");

    const riskyInput = Object.assign({}, sampleInput, { description: "Guaranteed results and 100% risk-free." });
    const risky = COPY.generateCampaign(riskyInput);
    const bad = INTEL.qualityJudge(riskyInput, risky, { imageStats: null, formatId: "portrait", captions: true });
    assert(bad.verdict === "Needs work", `unsafe campaign verdict ${bad.verdict}`);
    assert(bad.blockers.length > 0, "unsafe campaign has no blockers");
});

check("market, competitor, sales and coach engines work", () => {
    const market = INTEL.globalIntelligence("food", "NG");
    assert(market.market.code === "NG" && market.currency === "NGN", "market not resolved");
    assert(market.channels.includes("WhatsApp"), "Nigeria channels incomplete");

    const rival = INTEL.competitorIntelligence("The cheapest granola. 100% natural.", sampleInput);
    assert(!rival.empty && rival.claims.some((item) => item.term === "100%"), "competitor claim not found");
    assert(rival.gaps.length > 0, "no competitor gaps found");

    const campaign = COPY.generateCampaign(sampleInput);
    const sales = INTEL.salesReadiness(sampleInput, campaign);
    assert(sales.readiness === 100, `complete funnel scored ${sales.readiness}`);
    const funnel = INTEL.funnelCalculator({ impressions: 1000, clicks: 50, enquiries: 10, sales: 2 });
    assert(Math.abs(funnel.ctr - 0.05) < 0.0001, "CTR is wrong");
    assert(Math.abs(funnel.conversionRate - 0.2) < 0.0001, "sale rate is wrong");

    const quality = INTEL.qualityJudge(sampleInput, campaign, { imageStats: null, formatId: "portrait", captions: true });
    const coach = INTEL.advertisingCoach(sampleInput, campaign, quality, { imageStats: null });
    assert(coach.length >= 1, "coach has no steps");
});

check("adaptation and marketplace drafts are honest and complete", () => {
    const campaign = COPY.generateCampaign(sampleInput);
    const plan = INTEL.adaptationPlan(campaign);
    assert(plan.length === 4, `expected 4 formats, got ${plan.length}`);
    for (const item of plan) {
        assert(item.headline.length > 0 && item.headline.length <= 90, `${item.label} headline length ${item.headline.length}`);
        assert(item.note, `${item.label} has no note`);
    }
    const draft = INTEL.marketplaceDraft(sampleInput, campaign);
    assert(draft.status.includes("NOT SUBMITTED"), "marketplace draft is not labelled");
    assert(draft.requirements.length >= 4, "marketplace requirements are incomplete");
});

check("no generated copy contains unresolved template markers", () => {
    const campaign = COPY.generateCampaign(sampleInput);
    const text = JSON.stringify(campaign);
    assert(!/\{\w+\}|\[object Object\]|NaN/.test(text), "template marker or bad value found");
});

const failed = results.filter(([, ok]) => !ok);
const width = Math.max(...results.map(([name]) => name.length)) + 2;

console.log("\nGOLDEN AI ADVERTISING STUDIO — engine\n" + "=".repeat(width + 30));
for (const [name, ok, message] of results) {
    console.log(`${ok ? "PASS" : "FAIL"}  ${name.padEnd(width)}  ${message}`);
}
console.log("=".repeat(width + 30));
console.log(`${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length === 0 ? 0 : 1);
