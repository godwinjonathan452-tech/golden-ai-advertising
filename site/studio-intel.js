/*
 * GOLDEN DIGITAL — Advertising Studio intelligence layer
 * Version 1.1 · Founder: Godwin Jonathan
 *
 * RULE-BASED ONLY. Product intelligence, workforce briefs, market notes,
 * competitor text analysis, quality judging, sales-readiness checks, coaching,
 * format adaptation and marketplace drafts. No model, server or paid API is
 * called. Every function is deterministic from the text the user supplies.
 */

(function (global) {
    "use strict";

    const DATA = global.GOLDEN_STUDIO_DATA;
    const U = DATA.utils;

    const WORKFORCE_ROLES = [
        { id: "strategist", title: "Strategy Director", focus: "Positioning, audience and offer" },
        { id: "copy", title: "Copy Chief", focus: "Headline, description and script" },
        { id: "art", title: "Art Director", focus: "Template, palette and image direction" },
        { id: "editor", title: "Video Editor", focus: "Scenes, camera movement and sound" },
        { id: "quality", title: "Quality Judge", focus: "Claims, clarity and completeness" },
        { id: "local", title: "Localisation Lead", focus: "Market, language and cultural fit" },
        { id: "sales", title: "Sales Analyst", focus: "Funnel readiness and calls to action" }
    ];

    const MARKETS = [
        {
            code: "NG", name: "Nigeria", currency: "NGN", language: "en-NG",
            channels: ["WhatsApp", "Instagram", "Facebook", "TikTok"],
            notes: [
                "Mobile-first creative: most viewers will see this on a phone.",
                "State the price and contact route clearly; trust signals matter.",
                "Keep the poster readable at low data and on a small screen."
            ]
        },
        {
            code: "US", name: "United States", currency: "USD", language: "en-US",
            channels: ["Instagram", "Facebook", "TikTok", "YouTube"],
            notes: [
                "Lead with a specific benefit and a clear next step.",
                "Use direct, plain language and avoid unexplained superlatives.",
                "Make the offer and any conditions easy to find."
            ]
        },
        {
            code: "GB", name: "United Kingdom", currency: "GBP", language: "en-GB",
            channels: ["Instagram", "Facebook", "TikTok", "LinkedIn"],
            notes: [
                "Understated confidence usually works better than hard selling.",
                "Keep pricing and promotional conditions unambiguous.",
                "Spelling and tone should be consistent British English."
            ]
        },
        {
            code: "DE", name: "Germany", currency: "EUR", language: "de-DE",
            channels: ["Instagram", "Facebook", "LinkedIn", "YouTube"],
            notes: [
                "Evidence, clarity and privacy are strong buying signals.",
                "Avoid vague claims; explain what the product does and does not do.",
                "Keep data collection and tracking to the minimum needed."
            ]
        },
        {
            code: "BR", name: "Brazil", currency: "BRL", language: "pt-BR",
            channels: ["Instagram", "WhatsApp", "TikTok", "YouTube"],
            notes: [
                "Warm, human creative with a clear local-language call to action.",
                "WhatsApp is a practical response channel for many buyers.",
                "Use local currency and local spelling."
            ]
        },
        {
            code: "IN", name: "India", currency: "INR", language: "hi-IN",
            channels: ["WhatsApp", "Instagram", "YouTube", "Facebook"],
            notes: [
                "Multilingual and mobile-first creative broadens reach.",
                "Value, trust and a clear contact route are important.",
                "Keep text short enough for a small phone screen."
            ]
        },
        {
            code: "AE", name: "United Arab Emirates", currency: "AED", language: "ar-SA",
            channels: ["Instagram", "Facebook", "TikTok", "LinkedIn"],
            notes: [
                "Consider bilingual Arabic and English assets.",
                "Premium presentation and family relevance can matter.",
                "Check local advertising and cultural rules before publishing."
            ]
        },
        {
            code: "KE", name: "Kenya", currency: "KES", language: "sw-KE",
            channels: ["WhatsApp", "Facebook", "Instagram", "TikTok"],
            notes: [
                "Mobile-first and low-data friendly assets are practical.",
                "State mobile-money and contact options plainly.",
                "Use local currency and local-language review where possible."
            ]
        },
        {
            code: "ZA", name: "South Africa", currency: "ZAR", language: "en-ZA",
            channels: ["Facebook", "Instagram", "WhatsApp", "TikTok"],
            notes: [
                "A clear offer and trust signals travel well across audiences.",
                "Consider multilingual review for regional campaigns.",
                "Keep price and delivery conditions explicit."
            ]
        },
        {
            code: "JP", name: "Japan", currency: "JPY", language: "ja-JP",
            channels: ["Instagram", "X", "YouTube", "LINE"],
            notes: [
                "Polished presentation and precise product detail matter.",
                "Use local-language review before publishing.",
                "Keep instructions and conditions easy to find."
            ]
        },
        {
            code: "GLOBAL", name: "Global / multiple markets", currency: "USD", language: "en-US",
            channels: ["Instagram", "Facebook", "YouTube", "TikTok"],
            notes: [
                "Keep the core message simple enough to translate.",
                "Avoid idioms, local slang and culture-specific humour.",
                "Review currency, claims and contact details for each market."
            ]
        }
    ];

    const FORMAT_LIMITS = {
        portrait: { headline: 72, subheadline: 88, cta: 24, note: "4:5 feed crop. Keep the product and headline in the upper two-thirds." },
        square: { headline: 58, subheadline: 72, cta: 20, note: "1:1 feed crop. Shorten the headline and keep one clear offer." },
        story: { headline: 46, subheadline: 60, cta: 18, note: "9:16 full-screen. Use the centre safe area and leave room for platform controls." },
        landscape: { headline: 84, subheadline: 100, cta: 26, note: "16:9 banner. Use the left half for copy and the right half for the product." }
    };

    function text(value) {
        return String(value === undefined || value === null ? "" : value).trim();
    }

    function words(value) {
        return text(value).split(/\s+/).filter(Boolean);
    }

    function truncate(value, limit) {
        const clean = text(value).replace(/\s+/g, " ");
        if (clean.length <= limit) return clean;
        const cut = clean.slice(0, limit - 1);
        const boundary = cut.lastIndexOf(" ");
        return (boundary > Math.floor(limit * 0.45) ? cut.slice(0, boundary) : cut).replace(/[,;:.\s]+$/, "") + "…";
    }

    function hasContact(input) {
        return Boolean(text(input.contact) || text(input.website));
    }

    function productIntelligence(input, imageStats) {
        const source = input || {};
        const department = DATA.departmentById(source.departmentId);
        const checks = [
            { id: "name", label: "Product name", ok: Boolean(text(source.productName)), weight: 18 },
            { id: "description", label: "Product detail", ok: words(source.description).length >= 6, weight: 18 },
            { id: "benefit", label: "Main benefit", ok: Boolean(text(source.benefit)), weight: 14 },
            { id: "audience", label: "Target audience", ok: Boolean(text(source.audience)), weight: 12 },
            { id: "brand", label: "Brand name", ok: Boolean(text(source.brandName)), weight: 8 },
            { id: "price", label: "Price or offer", ok: Boolean(text(source.price)), weight: 8 },
            { id: "contact", label: "Contact route", ok: hasContact(source), weight: 8 },
            { id: "image", label: "Product photo", ok: Boolean(imageStats), weight: 14 }
        ];

        const score = checks.reduce(function (total, check) {
            return total + (check.ok ? check.weight : 0);
        }, 0);

        const strengths = [];
        const risks = [];
        checks.forEach(function (check) {
            if (check.ok) strengths.push(check.label + " supplied.");
            else risks.push(check.label + " is missing.");
        });

        const imageNotes = [];
        if (imageStats) {
            if (imageStats.brightness < 0.35) imageNotes.push("The photo is dark; raise brightness before export.");
            else if (imageStats.brightness > 0.78) imageNotes.push("The photo is very bright; reduce brightness or use a softer backdrop.");
            else imageNotes.push("The photo brightness is in a usable range.");
            if (imageStats.contrast < 0.22) imageNotes.push("The photo has low contrast; a small contrast lift will separate it from the background.");
            if (imageStats.uniformity < 0.35) imageNotes.push("The background looks busy; background removal is likely to help.");
            else imageNotes.push("The background looks fairly even, which suits background removal.");
            if (imageStats.dominant && imageStats.dominant.length) {
                imageNotes.push("Dominant colours: " + imageStats.dominant.slice(0, 3).map(function (colour) {
                    return colour.hex;
                }).join(", ") + ".");
            }
        } else {
            imageNotes.push("No product photo supplied. Product accuracy and image quality cannot be checked.");
        }

        const audience = text(source.audience) || department.audiences[0];
        const benefit = text(source.benefit) || department.benefits[0];
        const summary = text(source.productName)
            ? text(source.productName) + " is presented as a " + (text(source.category) || department.category) +
                " for " + audience + ", leading with " + benefit + "."
            : "Add a product name to start the product analysis.";

        return {
            score: score,
            checks: checks,
            strengths: strengths,
            risks: risks,
            imageNotes: imageNotes,
            summary: summary,
            department: department.name,
            suggestedCategory: text(source.category) || department.category,
            audience: audience,
            benefit: benefit
        };
    }

    function workforceBrief(input, campaign, analysis, quality, market) {
        const source = input || {};
        const department = DATA.departmentById(source.departmentId);
        const marketInfo = market || MARKETS[MARKETS.length - 1];
        const campaignInfo = campaign || {};
        const image = analysis && analysis.imageStats;
        const qualityInfo = quality || { score: 0, verdict: "Not judged yet", blockers: [] };

        return WORKFORCE_ROLES.map(function (role) {
            let output = [];
            if (role.id === "strategist") {
                output = [
                    "Positioning: " + (campaignInfo.benefit || department.benefits[0]) + " for " + (campaignInfo.audience || department.audiences[0]) + ".",
                    "Offer: " + (campaignInfo.price || "state the price or availability plainly."),
                    "Market: " + marketInfo.name + "."
                ];
            } else if (role.id === "copy") {
                output = [
                    "Headline: " + (campaignInfo.headline || "not generated yet"),
                    "CTA: " + (campaignInfo.cta || "not generated yet"),
                    "Script: " + (campaignInfo.script ? words(campaignInfo.script).length + " words" : "not generated yet")
                ];
            } else if (role.id === "art") {
                output = [
                    "Template: " + (campaignInfo.templateId || "spotlight"),
                    "Palette: " + department.palette.accent + " on " + department.palette.bg1 + ".",
                    image ? "Photo: " + image.width + "×" + image.height + ", " + image.orientation + "." : "Photo: not supplied."
                ];
            } else if (role.id === "editor") {
                output = [
                    "Scenes: " + (campaignInfo.storyboard ? campaignInfo.storyboard.length : 5) + " planned.",
                    "Shot direction: " + (campaignInfo.storyboard ? campaignInfo.storyboard.map(function (scene) { return scene.shot; }).join(" / ") : "wide / medium / close / medium / wide"),
                    "Audio: music, sound effects and browser narration are separate."
                ];
            } else if (role.id === "quality") {
                output = [
                    "Score: " + qualityInfo.score + "/100.",
                    "Verdict: " + qualityInfo.verdict + ".",
                    qualityInfo.blockers && qualityInfo.blockers.length
                        ? "Blockers: " + qualityInfo.blockers.join("; ")
                        : "No automatic blockers found; human review is still required."
                ];
            } else if (role.id === "local") {
                output = [
                    "Language: " + marketInfo.language + ".",
                    "Channels: " + marketInfo.channels.join(", ") + ".",
                    marketInfo.notes[0]
                ];
            } else {
                output = [
                    "Attention: " + (campaignInfo.headline ? "headline present" : "headline missing") + ".",
                    "Action: " + (hasContact(source) ? "contact route present" : "contact route missing") + ".",
                    "Offer: " + (campaignInfo.price ? "price present" : "price or availability not stated") + "."
                ];
            }
            return {
                id: role.id,
                title: role.title,
                focus: role.focus,
                output: output
            };
        });
    }

    function globalIntelligence(departmentId,marketCode) {
        const department = DATA.departmentById(departmentId);
        const market = MARKETS.find(function (item) {
            return item.code === marketCode;
        }) || MARKETS[MARKETS.length - 1];

        const adjustments = [
            "Lead with " + department.benefits[0] + ".",
            "Use a " + department.styles[0].toLowerCase() + ".",
            "Keep the call to action short enough for a phone screen."
        ];

        if (department.id === "healthcare") adjustments.push("Use plain language and keep the emergency notice visible.");
        if (department.id === "food") adjustments.push("Show texture, freshness and the real serving.");
        if (department.id === "real-estate") adjustments.push("State location, size and availability accurately.");
        if (department.id === "automotive") adjustments.push("Do not imply safety ratings or performance beyond the evidence.");
        if (department.id === "education") adjustments.push("Do not promise grades, admissions or jobs.");
        if (department.id === "luxury") adjustments.push("Use restraint, craft detail and generous spacing.");
        if (department.id === "technology") adjustments.push("Explain the benefit before the specification.");

        return {
            market: market,
            department: department.name,
            language: market.language,
            currency: market.currency,
            channels: market.channels.slice(),
            notes: market.notes.slice(),
            adjustments: adjustments,
            compliance: department.compliance.slice(),
            formatAdvice: "Start with 9:16 for reach, then reuse 4:5 and 1:1. Use 16:9 for YouTube and website placements."
        };
    }

    function competitorIntelligence(value, input) {
        const source = text(value);
        const department = DATA.departmentById(input && input.departmentId);
        if (!source) {
            return {
                empty: true,
                summary: "Paste competitor headlines, claims or offers to compare. This is text analysis only; nothing is fetched from the web.",
                claims: [],
                gaps: [],
                overlaps: [],
                recommendations: []
            };
        }

        const lines = source.split(/\n|;|\.\s+/).map(text).filter(Boolean);
        const claims = U.findClaims(source);
        const lower = source.toLowerCase();
        const mentionedBenefits = department.benefits.filter(function (benefit) {
            return words(benefit).some(function (word) {
                return word.length > 3 && lower.indexOf(word.toLowerCase()) !== -1;
            });
        });
        const gaps = department.benefits.filter(function (benefit) {
            return mentionedBenefits.indexOf(benefit) === -1;
        }).slice(0, 4);
        const prices = lines.filter(function (line) {
            return /[₦$€£¥₹]|\b(?:ngn|usd|gbp|eur|kes|ghs|zar|inr|aed)\b|\d[\d,.]*\s*(?:k|thousand)?/i.test(line);
        });
        const recommendations = [
            "Do not copy competitor wording or claims; use the gaps to sharpen your own message.",
            gaps.length ? "Your clearest gap: " + gaps[0] + "." : "Cover the main benefits and differentiate with proof.",
            prices.length ? "Competitor pricing language detected. Check that your price and conditions are equally clear." : "No price was found in the competitor text; state your own price or availability plainly.",
            claims.length ? "Competitor text contains absolute claims. Do not repeat them without evidence." : "No absolute claim patterns were found in the competitor text."
        ];

        return {
            empty: false,
            mentions: lines.length,
            claims: claims,
            overlaps: mentionedBenefits,
            gaps: gaps,
            prices: prices,
            recommendations: recommendations,
            summary: lines.length + " competitor line(s) analysed. " + gaps.length + " benefit gap(s) found."
        };
    }

    function qualityJudge(input, campaign, options) {
        const source = input || {};
        const opts = options || {};
        const campaignInfo = campaign || {};
        const imageStats = opts.imageStats || null;
        const format = DATA.formatById(opts.formatId);
        const checks = [];

        function add(id, label, status, points, max, detail) {
            checks.push({ id: id, label: label, status: status, points: points, max: max, detail: detail });
        }

        add("name", "Product name", text(source.productName) ? "pass" : "fail", text(source.productName) ? 10 : 0, 10,
            text(source.productName) ? "Present." : "Add the product name.");
        add("description", "Product detail", words(source.description).length >= 6 ? "pass" : (text(source.description) ? "warn" : "fail"),
            words(source.description).length >= 6 ? 12 : (text(source.description) ? 6 : 0), 12,
            words(source.description).length >= 6 ? "Enough detail supplied." : "Add at least six words of product detail.");
        add("benefit", "Main benefit", text(source.benefit) ? "pass" : "warn", text(source.benefit) ? 8 : 4, 8,
            text(source.benefit) ? "Present." : "Name one concrete benefit.");
        add("audience", "Target audience", text(source.audience) ? "pass" : "warn", text(source.audience) ? 8 : 4, 8,
            text(source.audience) ? "Present." : "Name the audience you want to reach.");
        add("cta", "Call to action", campaignInfo.cta ? "pass" : "fail", campaignInfo.cta ? 6 : 0, 6,
            campaignInfo.cta ? "Present." : "Add a clear next step.");
        add("contact", "Contact route", hasContact(source) ? "pass" : "fail", hasContact(source) ? 8 : 0, 8,
            hasContact(source) ? "Present." : "Add a phone, social handle or website.");
        add("price", "Price or availability", text(source.price) ? "pass" : "warn", text(source.price) ? 4 : 2, 4,
            text(source.price) ? "Present." : "State the price or say 'available now'.");
        add("image", "Product photo", imageStats ? "pass" : "warn", imageStats ? 14 : 7, 14,
            imageStats ? "Photo supplied." : "Add a product photo for a stronger poster.");
        add("image-quality", "Photo quality", !imageStats ? "warn" : ((imageStats.brightness >= 0.3 && imageStats.brightness <= 0.8 && imageStats.contrast >= 0.2) ? "pass" : "warn"),
            !imageStats ? 4 : ((imageStats.brightness >= 0.3 && imageStats.brightness <= 0.8 && imageStats.contrast >= 0.2) ? 8 : 4), 8,
            !imageStats ? "Cannot judge without a photo." : "Brightness " + Math.round(imageStats.brightness * 100) + "%, contrast " + Math.round(imageStats.contrast * 100) + "%.");
        add("claims", "Claim safety", campaignInfo.claimWarnings && campaignInfo.claimWarnings.length ? "fail" : "pass",
            campaignInfo.claimWarnings && campaignInfo.claimWarnings.length ? 0 : 10, 10,
            campaignInfo.claimWarnings && campaignInfo.claimWarnings.length
                ? campaignInfo.claimWarnings.map(function (item) { return item.term; }).join(", ")
                : "No absolute claim patterns found.");
        add("format", "Format fit", format ? "pass" : "warn", format ? 6 : 3, 6,
            format ? format.label + " " + format.ratio + "." : "Choose a format.");
        add("captions", "Captions", opts.captions === false ? "warn" : "pass", opts.captions === false ? 2 : 4, 4,
            opts.captions === false ? "Captions are off in the video." : "Captions are on for the video.");
        add("brand", "Brand identity", text(source.brandName) ? "pass" : "warn", text(source.brandName) ? 2 : 1, 2,
            text(source.brandName) ? "Present." : "Add a brand name.");

        const score = checks.reduce(function (total, check) {
            return total + check.points;
        }, 0);
        const blockers = checks.filter(function (check) {
            return check.status === "fail" && (check.id === "name" || check.id === "claims" || check.id === "contact");
        }).map(function (check) {
            return check.label + ": " + check.detail;
        });
        const warnings = checks.filter(function (check) {
            return check.status === "warn";
        }).map(function (check) {
            return check.label + ": " + check.detail;
        });
        const verdict = blockers.length || score < 65 ? "Needs work" : (score < 85 ? "Needs polish" : "Ready for human review");

        return {
            score: score,
            verdict: verdict,
            checks: checks,
            blockers: blockers,
            warnings: warnings,
            note: "Rule-based quality gate. It does not replace a human review or legal advice."
        };
    }

    function salesReadiness(input, campaign) {
        const source = input || {};
        const campaignInfo = campaign || {};
        const stages = [
            {
                id: "attention",
                stage: "Attention",
                status: campaignInfo.headline ? "pass" : "fail",
                detail: campaignInfo.headline || "No headline yet."
            },
            {
                id: "interest",
                stage: "Interest",
                status: (text(source.description) && (text(source.benefit) || campaignInfo.benefit)) ? "pass" : "warn",
                detail: text(source.description) ? "Product detail and benefit are present." : "Add product detail and a concrete benefit."
            },
            {
                id: "desire",
                stage: "Desire",
                status: (text(source.price) || campaignInfo.price) ? "pass" : "warn",
                detail: text(source.price) ? "Price or offer is stated." : "State the price, availability or offer."
            },
            {
                id: "action",
                stage: "Action",
                status: hasContact(source) && campaignInfo.cta ? "pass" : "fail",
                detail: hasContact(source) ? "Contact route and call to action are present." : "Add a phone, social handle or website."
            }
        ];
        const passed = stages.filter(function (stage) { return stage.status === "pass"; }).length;
        const recommendations = stages.filter(function (stage) { return stage.status !== "pass"; }).map(function (stage) {
            return stage.detail;
        });
        if (!recommendations.length) recommendations.push("Run a small test, then compare saves, enquiries and clicks before spending more.");

        return {
            stages: stages,
            readiness: Math.round((passed / stages.length) * 100),
            recommendations: recommendations,
            note: "This is a rule-based readiness check, not a sales forecast or a guarantee."
        };
    }

    function funnelCalculator(metrics) {
        const source = metrics || {};
        const impressions = Math.max(0, Number(source.impressions) || 0);
        const clicks = Math.max(0, Number(source.clicks) || 0);
        const enquiries = Math.max(0, Number(source.enquiries) || 0);
        const sales = Math.max(0, Number(source.sales) || 0);
        const safe = function (numerator, denominator) {
            return denominator > 0 ? numerator / denominator : 0;
        };
        return {
            ctr: safe(clicks, impressions),
            enquiryRate: safe(enquiries, clicks),
            conversionRate: safe(sales, enquiries),
            clickToSale: safe(sales, clicks),
            note: "Calculated only from the numbers you entered. No benchmark, prediction or guarantee is applied."
        };
    }

    function advertisingCoach(input, campaign, quality, analysis) {
        const source = input || {};
        const qualityInfo = quality || { score: 0, checks: [] };
        const analysisInfo = analysis || {};
        const steps = [];

        if (!text(source.productName)) {
            steps.push({ priority: "Now", title: "Add the product name", detail: "Nothing else can be reviewed until the product is identified." });
        }
        if (!words(source.description).length) {
            steps.push({ priority: "Now", title: "Describe the product", detail: "Add materials, service, size, flavour or the detail a buyer needs." });
        }
        if (campaign && campaign.claimWarnings && campaign.claimWarnings.length) {
            steps.push({ priority: "Now", title: "Resolve claim warnings", detail: campaign.claimWarnings.map(function (item) { return item.term; }).join(", ") + ". Remove or qualify each one." });
        }
        if (!analysisInfo.imageStats) {
            steps.push({ priority: "Next", title: "Add a product photo", detail: "A real photo improves accuracy, poster quality and buyer trust." });
        }
        if (!hasContact(source)) {
            steps.push({ priority: "Now", title: "Add a contact route", detail: "A phone, social handle or website turns attention into an enquiry." });
        }
        if (!text(source.price)) {
            steps.push({ priority: "Next", title: "State the price or availability", detail: "Buyers need to know what happens next, even if the answer is 'available now'." });
        }
        if (qualityInfo.score < 85) {
            steps.push({ priority: "Next", title: "Raise the quality score", detail: "Work through the Quality Judge warnings before publishing." });
        }
        if (!steps.length) {
            steps.push({ priority: "Next", title: "Run a small test", detail: "Compare two variations and measure saves, enquiries and clicks before spending more." });
        }

        const order = { Now: 0, Next: 1, Later: 2 };
        return steps.sort(function (a, b) {
            return order[a.priority] - order[b.priority];
        });
    }

    function adaptationPlan(campaign) {
        const campaignInfo = campaign || {};
        return DATA.formats.map(function (format) {
            const limit = FORMAT_LIMITS[format.id] || FORMAT_LIMITS.portrait;
            return {
                formatId: format.id,
                label: format.label,
                ratio: format.ratio,
                width: format.width,
                height: format.height,
                headline: truncate(campaignInfo.headline || "", limit.headline),
                subheadline: truncate(campaignInfo.subheadline || "", limit.subheadline),
                cta: truncate(campaignInfo.cta || "", limit.cta),
                note: limit.note
            };
        });
    }

    function marketplaceDraft(input, campaign) {
        const source = input || {};
        const campaignInfo = campaign || {};
        return {
            status: "DRAFT — NOT SUBMITTED",
            note: "No marketplace, account, payment or listing service is connected. This file is a local preparation draft only.",
            listing: {
                title: text(source.productName) || "Untitled product",
                brand: text(source.brandName) || "GOLDEN DIGITAL",
                category: text(source.category) || DATA.departmentById(source.departmentId).category,
                description: campaignInfo.description || "",
                price: campaignInfo.price || "",
                contact: text(source.contact),
                website: text(source.website),
                hashtags: campaignInfo.hashtags || []
            },
            assets: DATA.formats.map(function (format) {
                return format.label + " " + format.ratio + " (" + format.width + "×" + format.height + ")";
            }),
            requirements: [
                "Founder approval for marketplace scope",
                "Secure accounts and seller identity",
                "Listing moderation and product-protection rules",
                "A verified payment provider before any transaction"
            ]
        };
    }

    function marketByCode(code) {
        return MARKETS.find(function (item) {
            return item.code === code;
        }) || MARKETS[MARKETS.length - 1];
    }

    global.GOLDEN_STUDIO_INTEL = {
        version: "1.1.0",
        workforceRoles: WORKFORCE_ROLES,
        markets: MARKETS,
        formatLimits: FORMAT_LIMITS,
        productIntelligence: productIntelligence,
        workforceBrief: workforceBrief,
        globalIntelligence: globalIntelligence,
        competitorIntelligence: competitorIntelligence,
        qualityJudge: qualityJudge,
        salesReadiness: salesReadiness,
        funnelCalculator: funnelCalculator,
        advertisingCoach: advertisingCoach,
        adaptationPlan: adaptationPlan,
        marketplaceDraft: marketplaceDraft,
        marketByCode: marketByCode,
        truncate: truncate
    };
})(typeof window !== "undefined" ? window : globalThis);
