/*
 * GOLDEN AI ADVERTISING STUDIO — copy engine
 * Version 1.2.1 · Founder: Godwin Jonathan
 *
 * RULE-BASED ONLY. This module composes headlines, descriptions, scripts and
 * creative direction from approved templates and the user's own words.
 * It does not call an AI model, a server or a paid API.
 */

(function (global) {
    "use strict";

    const DATA = global.GOLDEN_STUDIO_DATA;
    const U = DATA.utils;

    const SCENE_WEIGHTS = [0.15, 0.27, 0.22, 0.18, 0.18];

    const DEPARTMENT_COPY = {
        fashion: {
            headlines: [
                "Style that speaks before you do.",
                "The piece that finishes the look.",
                "Wear the confidence you already have."
            ],
            descriptionAngle: "Built for a wardrobe that works as hard as you do."
        },
        food: {
            headlines: [
                "Bring the table to life.",
                "Flavour worth gathering for.",
                "Made for the moment before the first bite."
            ],
            descriptionAngle: "Made for tables where people stay a little longer."
        },
        beauty: {
            headlines: [
                "Care that fits your routine.",
                "A finish that feels like you.",
                "Confidence, one simple step at a time."
            ],
            descriptionAngle: "Made for routines that feel like care, not a chore."
        },
        technology: {
            headlines: [
                "Less friction. More done.",
                "Built to work without getting in the way.",
                "The upgrade that earns its place."
            ],
            descriptionAngle: "Built to remove friction, not add another setting."
        },
        automotive: {
            headlines: [
                "Every road feels different.",
                "Made for the miles that matter.",
                "The drive you look forward to."
            ],
            descriptionAngle: "Made for the miles between work, family and the open road."
        },
        realestate: {
            headlines: [
                "The right address changes the everyday.",
                "Space that fits the life you want.",
                "A home that feels like the next chapter."
            ],
            descriptionAngle: "A decision measured in light, space and the life that follows."
        },
        luxury: {
            headlines: [
                "Made slowly. Kept for years.",
                "Quality that does not need to announce itself.",
                "The detail is the difference."
            ],
            descriptionAngle: "Finished with restraint, because quality rarely needs to announce itself."
        },
        business: {
            headlines: [
                "Growth starts with the basics working.",
                "Built around the way real teams work.",
                "Clearer work. Better decisions."
            ],
            descriptionAngle: "Built around the way real teams work, not a diagram."
        },
        entertainment: {
            headlines: [
                "The room is waiting.",
                "Made for the moment people remember.",
                "Turn the night into the story."
            ],
            descriptionAngle: "Made for the moment the room goes quiet, then lifts."
        },
        travel: {
            headlines: [
                "A better view changes everything.",
                "Go where the story is.",
                "Made for the break you keep postponing."
            ],
            descriptionAngle: "Made for the version of you that needs a change of view."
        },
        education: {
            headlines: [
                "Learning that fits your life.",
                "The next step, made clearer.",
                "Progress you can feel."
            ],
            descriptionAngle: "Built for people learning around a full life."
        },
        healthcare: {
            headlines: [
                "Clear information makes care easier.",
                "Care that starts with listening.",
                "Support for everyday wellbeing."
            ],
            descriptionAngle: "Presented with clarity, because care starts with understanding."
        }
    };

    function normaliseInput(input) {
        const source = input || {};
        const department = DATA.departmentById(source.departmentId);
        return {
            department: department,
            productName: String(source.productName || "").trim() || "Your product",
            brandName: String(source.brandName || "").trim() || "YOUR BRAND",
            category: String(source.category || "").trim() || department.category,
            description: String(source.description || "").trim(),
            benefit: String(source.benefit || "").trim(),
            audience: String(source.audience || "").trim(),
            price: String(source.price || "").trim(),
            contact: String(source.contact || "").trim(),
            website: String(source.website || "").trim(),
            tagline: String(source.tagline || "").trim(),
            cta: String(source.cta || "").trim()
        };
    }

    function departmentCopy(department) {
        const voice = DEPARTMENT_COPY[department.id];
        if (voice) return voice;
        return {
            headlines: [
                "Made for " + department.name + ".",
                "A clearer way to choose.",
                "Quality you can recognise."
            ],
            descriptionAngle: department.tagline
        };
    }

    function headlinePool(context, voice) {
        const name = context.productName;
        const benefit = context.benefit;
        const lines = voice.headlines.map(U.ensureStop);
        return [
            lines[0] + " " + name + ": " + benefit + ".",
            lines[1] + " " + name + ".",
            lines[2] + " " + name + " — " + benefit + ".",
            name + " — " + lines[0],
            name + ": " + lines[1],
            lines[2] + " " + name + "."
        ];
    }

    function shortHeadline(text, limit) {
        const max = limit || 92;
        const clean = String(text || "").replace(/\s+/g, " ").trim();
        if (clean.length <= max) return clean;
        const cut = clean.slice(0, max - 1);
        const boundary = cut.lastIndexOf(" ");
        return (boundary > 30 ? cut.slice(0, boundary) : cut).replace(/[,;:.\s]+$/, "") + "…";
    }

    function generateCampaign(input, options) {
        const context = normaliseInput(input);
        const department = context.department;
        const opts = options || {};
        const variation = Number(opts.variation || 0);
        const seed = U.hashString([
            department.id,
            context.productName,
            context.description,
            context.benefit,
            context.audience,
            context.price,
            variation
        ].join("|"));
        const random = U.mulberry32(seed);

        const benefit = context.benefit || U.pick(department.benefits, random);
        const audience = context.audience || U.pick(department.audiences, random);
        const cta = context.cta || U.pick(department.ctas, random);
        const proof = U.pick(department.proofs, random);
        const hook = U.pick(department.hooks, random);
        const voice = departmentCopy(department);

        const pool = headlinePool({
            productName: context.productName,
            benefit: benefit,
            audience: audience
        }, voice);
        const headline = shortHeadline(pool[variation % pool.length]);

        const subheadline = context.tagline
            ? U.ensureStop(context.tagline)
            : (variation % 2 === 0 ? U.ensureStop(voice.descriptionAngle) : U.ensureStop(proof));

        const descriptionParts = [
            context.productName + " is " + U.articleFor(context.category) + " " +
                context.category + " for " + audience + ".",
            U.ensureStop(voice.descriptionAngle)
        ];
        if (context.description) {
            descriptionParts.push(U.ensureStop(context.description));
        } else {
            descriptionParts.push(U.ensureStop(proof));
        }
        if (context.price) descriptionParts.push("Available at " + context.price + ".");
        descriptionParts.push(U.ensureStop(cta));

        const scriptLines = [
            U.ensureStop(hook),
            context.productName + " is " + U.articleFor(context.category) + " " +
                context.category + " for " + audience + ".",
            U.capitalise(benefit) + ". " + U.ensureStop(proof),
            U.ensureStop(voice.descriptionAngle),
            context.price ? "Available at " + context.price + "." : "Available now.",
            U.ensureStop(cta) + " " + (context.contact
                ? "Call or message " + context.contact + "."
                : "Get in touch today.")
        ];

        const storyboard = [
            {
                title: "Opening",
                shot: "Wide establishing",
                camera: "push",
                visual: "Brand mark and headline animate into a clean brand-coloured frame.",
                onScreen: headline,
                caption: headline,
                weight: SCENE_WEIGHTS[0]
            },
            {
                title: "Product reveal",
                shot: "Medium product",
                camera: "pan",
                visual: "The product photo scales into a spotlight card with a soft glow.",
                onScreen: context.productName,
                caption: context.productName + " — " + benefit + ".",
                weight: SCENE_WEIGHTS[1]
            },
            {
                title: "Benefit",
                shot: "Close-up detail",
                camera: "drift",
                visual: "A close detail of the product while the main benefit is stated.",
                onScreen: U.capitalise(benefit),
                caption: U.ensureStop(proof),
                weight: SCENE_WEIGHTS[2]
            },
            {
                title: "Offer",
                shot: "Medium offer",
                camera: "hold",
                visual: "Price or availability badge animates in beside the product.",
                onScreen: context.price || "Available now",
                caption: context.price ? "Available at " + context.price + "." : "Available now.",
                weight: SCENE_WEIGHTS[3]
            },
            {
                title: "Call to action",
                shot: "Wide call to action",
                camera: "pull",
                visual: "Contact details and call to action fill the frame.",
                onScreen: cta,
                caption: cta + (context.contact ? " · " + context.contact : ""),
                weight: SCENE_WEIGHTS[4]
            }
        ];

        const allText = [
            headline,
            subheadline,
            descriptionParts.join(" "),
            scriptLines.join(" "),
            context.description
        ].join(" ");
        const claimWarnings = U.findClaims(allText);

        return {
            departmentId: department.id,
            departmentName: department.name,
            productName: context.productName,
            brandName: context.brandName,
            category: context.category,
            benefit: benefit,
            audience: audience,
            price: context.price,
            contact: context.contact,
            website: context.website,
            cta: cta,
            headline: headline,
            subheadline: subheadline,
            description: descriptionParts.join(" "),
            hashtags: U.unique(
                department.hashtags.concat([
                    "#" + context.brandName.replace(/[^a-z0-9]/gi, ""),
                    "#" + context.productName.replace(/[^a-z0-9]/gi, "")
                ])
            ).slice(0, 7),
            script: scriptLines.join(" "),
            scriptLines: scriptLines,
            readSeconds: Math.max(8, Math.round(scriptLines.join(" ").split(/\s+/).length / 2.6)),
            storyboard: storyboard,
            compliance: department.compliance.slice(),
            claimWarnings: claimWarnings,
            seed: seed,
            variation: variation
        };
    }

    function generateVariations(input, count) {
        const total = Math.max(1, Math.min(6, Number(count || 4)));
        const templates = ["spotlight", "split", "badge", "editorial", "minimal", "spotlight"];
        const labels = ["Benefit-led", "Audience-led", "Offer-led", "Brand-led", "Detail-led", "Message-led"];
        const output = [];

        for (let index = 0; index < total; index += 1) {
            const campaign = generateCampaign(input, { variation: index });
            output.push({
                label: labels[index % labels.length],
                templateId: templates[index % templates.length],
                headline: campaign.headline,
                subheadline: campaign.subheadline,
                cta: campaign.cta,
                benefit: campaign.benefit,
                campaign: campaign
            });
        }

        return output;
    }

    function buildScript(input) {
        return generateCampaign(input, { variation: 0 }).script;
    }

    function scoreBenefits(department, text) {
        const source = String(text || "").toLowerCase();
        return department.benefits
            .map(function (benefit) {
                const words = benefit.toLowerCase().split(/\s+/).filter(function (word) {
                    return word.length > 3;
                });
                const score = words.reduce(function (total, word) {
                    return total + (source.indexOf(word) !== -1 ? 1 : 0);
                }, 0);
                return { benefit: benefit, score: score };
            })
            .sort(function (a, b) {
                return b.score - a.score;
            });
    }

    function analyseProduct(input, imageStats) {
        const context = normaliseInput(input);
        const department = context.department;
        const random = U.mulberry32(U.hashString([
            department.id,
            context.productName,
            context.description,
            context.benefit
        ].join("|")));

        const ranked = scoreBenefits(
            department,
            [context.description, context.benefit, context.category, context.productName].join(" ")
        );
        const matched = ranked.filter(function (item) {
            return item.score > 0;
        });
        const benefits = (matched.length ? matched : ranked)
            .slice(0, 3)
            .map(function (item) {
                return U.capitalise(item.benefit) + ".";
            });

        const styleNotes = department.styles.slice();
        const productionNotes = [];

        if (imageStats) {
            if (imageStats.brightness < 0.35) {
                styleNotes.push("High-contrast dark presentation to suit a darker product photo.");
            } else if (imageStats.brightness > 0.75) {
                styleNotes.push("Soft light presentation so a bright photo does not blow out.");
            }
            if (imageStats.orientation === "portrait") {
                productionNotes.push("Your photo is portrait, so the Story / Reel format will crop least.");
            } else if (imageStats.orientation === "landscape") {
                productionNotes.push("Your photo is landscape, so the Landscape format will crop least.");
            } else {
                productionNotes.push("Your photo is roughly square, so Square and Portrait both work well.");
            }
            if (imageStats.uniformity < 0.35) {
                productionNotes.push("The background looks busy. Background removal will give the cleanest product card.");
            } else {
                productionNotes.push("The background looks fairly even, so background removal should work well.");
            }
            productionNotes.push(
                "Photo analysis: average brightness " + Math.round(imageStats.brightness * 100) +
                "%, contrast " + Math.round(imageStats.contrast * 100) + "%."
            );
        } else {
            productionNotes.push("Add a product photo to unlock colour, light and background analysis.");
        }

        const headlines = generateVariations(input, 5).map(function (item) {
            return item.headline;
        });

        const offer = context.price || "available now";
        const audience = context.audience || U.pick(department.audiences, random);
        const benefit = context.benefit || U.pick(department.benefits, random);
        const cta = U.pick(department.ctas, random);

        const concepts = [
            {
                title: "The Everyday Moment",
                idea: context.productName + " shown in a real moment for " + audience + ".",
                visual: "Natural light, product in use, one clear benefit on screen.",
                copy: headlines[0]
            },
            {
                title: "The Detail Story",
                idea: "Close-up craft and material that show why the product is worth the price.",
                visual: "Macro shots, slow pans, quiet typography.",
                copy: U.capitalise(benefit) + "."
            },
            {
                title: "The Clear Offer",
                idea: "One message, one offer and one action, with no distractions.",
                visual: "Bold product card, price badge, contact details.",
                copy: context.productName + " — " + offer + "."
            }
        ];

        const strategy = [
            "Positioning: lead with " + benefit + " for " + audience + ".",
            "Creative: use a " + department.styles[0].toLowerCase() + " with a clean product hero.",
            "Channel: publish the Story / Reel format first, then reuse the Square and Portrait crops.",
            "Offer: " + (context.price ? "state " + context.price + " clearly and keep the terms visible." : "state the offer plainly; do not invent a discount."),
            "Measurement: compare saves, enquiries and click-through between two variations before spending more.",
            "Review: check every claim and product image before publishing."
        ];

        const alternatives = [
            {
                angle: "Value-led",
                headline: U.capitalise(benefit) + ", without the fuss.",
                when: "Use when price or convenience is the main reason to buy."
            },
            {
                angle: "Trust-led",
                headline: "Built for " + audience + ".",
                when: "Use when the buyer needs reassurance before an enquiry."
            },
            {
                angle: "Seasonal",
                headline: "A better " + context.category + " for right now.",
                when: "Use for a dated campaign, launch or seasonal offer."
            }
        ];

        return {
            departmentId: department.id,
            departmentName: department.name,
            productName: context.productName,
            summary: context.productName + " is " + U.articleFor(context.category) + " " +
                context.category + " for " + audience + ".",
            benefits: benefits,
            audience: audience,
            audienceNotes: department.audiences.slice(),
            styles: U.unique(styleNotes),
            productionNotes: productionNotes,
            strategy: strategy,
            concepts: concepts,
            headlines: headlines,
            script: generateCampaign(input, { variation: 0 }).script,
            ctas: department.ctas.slice(),
            recommendedCta: cta,
            alternatives: alternatives,
            compliance: department.compliance.slice(),
            claimWarnings: U.findClaims(
                [context.description, headlines.join(" "), concepts.map(function (item) {
                    return item.idea;
                }).join(" ")].join(" ")
            ),
            imageStats: imageStats || null
        };
    }

    function scanClaims(text) {
        return U.findClaims(text);
    }

    function complianceForDepartment(id) {
        return DATA.departmentById(id).compliance.slice();
    }

    global.GOLDEN_STUDIO_COPY = {
        generateCampaign: generateCampaign,
        generateVariations: generateVariations,
        buildScript: buildScript,
        analyseProduct: analyseProduct,
        scanClaims: scanClaims,
        complianceForDepartment: complianceForDepartment
    };
})(typeof window !== "undefined" ? window : globalThis);
