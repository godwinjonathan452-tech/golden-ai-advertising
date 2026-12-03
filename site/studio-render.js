/*
 * GOLDEN DIGITAL — Advertising Studio render engine
 * Version 1.0 · Founder: Godwin Jonathan
 *
 * Canvas poster templates, image enhancement, plain-background removal,
 * multi-scene video frames and subtitle export. Everything runs locally.
 */

(function (global) {
    "use strict";

    const FONT = "Manrope, 'DM Sans', Arial, Helvetica, sans-serif";
    const MAX_IMAGE_EDGE = 1400;

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function pseudo(index) {
        const value = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
        return value - Math.floor(value);
    }

    function hexToRgba(hex, alpha) {
        const clean = String(hex || "#000000").replace("#", "");
        const value = clean.length === 3
            ? clean.split("").map(function (part) { return part + part; }).join("")
            : clean.padEnd(6, "0").slice(0, 6);
        const number = parseInt(value, 16);
        const r = (number >> 16) & 255;
        const g = (number >> 8) & 255;
        const b = number & 255;
        return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
    }

    function accentColor(spec) {
        return (spec.brand && spec.brand.primary) || spec.department.palette.accent;
    }

    function readableOn(hex) {
        const clean = String(hex || "#000000").replace("#", "");
        const value = clean.length === 3
            ? clean.split("").map(function (part) { return part + part; }).join("")
            : clean.padEnd(6, "0").slice(0, 6);
        const number = parseInt(value, 16);
        const r = (number >> 16) & 255;
        const g = (number >> 8) & 255;
        const b = number & 255;
        const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        return luminance > 0.62 ? "#101014" : "#ffffff";
    }

    function onAccent(spec) {
        return readableOn(accentColor(spec));
    }

    function roundRectPath(ctx, x, y, width, height, radius) {
        const r = Math.max(0, Math.min(radius, Math.min(width, height) / 2));
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + width - r, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + r);
        ctx.lineTo(x + width, y + height - r);
        ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
        ctx.lineTo(x + r, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    function wrapText(ctx, text, maxWidth) {
        const words = String(text || "").trim().split(/\s+/).filter(Boolean);
        const lines = [];
        let current = "";

        for (const word of words) {
            const candidate = current ? current + " " + word : word;
            if (ctx.measureText(candidate).width <= maxWidth) {
                current = candidate;
                continue;
            }
            if (current) {
                lines.push(current);
                current = "";
            }
            if (ctx.measureText(word).width <= maxWidth) {
                current = word;
                continue;
            }
            let chunk = "";
            for (const character of word) {
                if (chunk && ctx.measureText(chunk + character).width > maxWidth) {
                    lines.push(chunk);
                    chunk = character;
                } else {
                    chunk += character;
                }
            }
            current = chunk;
        }

        if (current) lines.push(current);
        return lines;
    }

    function fitLines(ctx, lines, maxLines, maxWidth) {
        if (lines.length <= maxLines) return lines;
        const kept = lines.slice(0, maxLines);
        let last = kept[maxLines - 1];
        while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) {
            last = last.slice(0, -1);
        }
        kept[maxLines - 1] = last.trimEnd() + "…";
        return kept;
    }

    function layoutBlock(ctx, text, options) {
        const opts = options || {};
        const maxWidth = opts.maxWidth;
        const maxLines = opts.maxLines || 2;
        const weight = opts.weight || "";
        const lineHeight = opts.lineHeight || 1.14;
        const minSize = Math.max(8, opts.minSize || 12);
        let size = Math.max(minSize, opts.baseSize || 32);
        let lines = [];

        for (;;) {
            ctx.font = weight + " " + size + "px " + FONT;
            lines = wrapText(ctx, text, maxWidth);
            const fits = lines.every(function (line) {
                return ctx.measureText(line).width <= maxWidth;
            });
            if ((fits && lines.length <= maxLines) || size <= minSize) break;
            size = Math.max(minSize, size - Math.max(1, Math.round(size * 0.06)));
        }

        lines = fitLines(ctx, lines, maxLines, maxWidth);
        const step = size * lineHeight;

        return {
            text: String(text || ""),
            lines: lines,
            size: size,
            weight: weight,
            step: step,
            height: lines.length * step,
            maxWidth: maxWidth
        };
    }

    function paintBlock(ctx, block, x, top, align, color) {
        ctx.fillStyle = color;
        ctx.textAlign = align || "center";
        ctx.textBaseline = "alphabetic";
        ctx.font = block.weight + " " + block.size + "px " + FONT;
        block.lines.forEach(function (line, index) {
            ctx.fillText(line, x, top + block.size * 0.82 + index * block.step);
        });
    }

    function drawFitted(ctx, text, x, baseline, options) {
        const opts = options || {};
        const block = layoutBlock(ctx, text, opts);
        ctx.fillStyle = opts.color || "#ffffff";
        ctx.textAlign = opts.align || "center";
        ctx.textBaseline = "alphabetic";
        ctx.font = block.weight + " " + block.size + "px " + FONT;
        const first = baseline - block.step * (block.lines.length - 1);
        block.lines.forEach(function (line, index) {
            ctx.fillText(line, x, first + index * block.step);
        });
        return block;
    }

    function imageSize(image) {
        return {
            width: image.naturalWidth || image.videoWidth || image.width || 0,
            height: image.naturalHeight || image.videoHeight || image.height || 0
        };
    }

    function drawImageContain(ctx, image, x, y, width, height, scale) {
        const size = imageSize(image);
        if (!size.width || !size.height) return;
        const factor = Math.min(width / size.width, height / size.height) * (scale || 1);
        const drawWidth = size.width * factor;
        const drawHeight = size.height * factor;
        ctx.drawImage(
            image,
            x + (width - drawWidth) / 2,
            y + (height - drawHeight) / 2,
            drawWidth,
            drawHeight
        );
    }

    function drawImageCover(ctx, image, x, y, width, height) {
        const size = imageSize(image);
        if (!size.width || !size.height) return;
        const factor = Math.max(width / size.width, height / size.height);
        const drawWidth = size.width * factor;
        const drawHeight = size.height * factor;
        ctx.drawImage(
            image,
            x + (width - drawWidth) / 2,
            y + (height - drawHeight) / 2,
            drawWidth,
            drawHeight
        );
    }

    function paintBackground(ctx, width, height, spec) {
        const department = spec.department;
        const accent = accentColor(spec);
        const unit = Math.min(width, height);
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, department.palette.bg1);
        gradient.addColorStop(1, department.palette.bg2);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        const glow = ctx.createRadialGradient(
            width * 0.78, height * 0.12, 0,
            width * 0.78, height * 0.12, unit * 0.95
        );
        glow.addColorStop(0, hexToRgba(accent, 0.26));
        glow.addColorStop(1, hexToRgba(accent, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.strokeStyle = hexToRgba(accent, 0.13);
        ctx.lineWidth = Math.max(1, unit * 0.003);
        ctx.beginPath();
        ctx.arc(width * 0.9, height * 0.04, unit * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(width * 0.05, height * 0.96, unit * 0.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = hexToRgba(accent, 0.22);
        ctx.lineWidth = Math.max(1, unit * 0.0025);
        const inset = unit * 0.028;
        roundRectPath(ctx, inset, inset, width - inset * 2, height - inset * 2, unit * 0.03);
        ctx.stroke();
    }

    function drawBrandMark(ctx, x, y, size, spec) {
        const department = spec.department;
        const brand = spec.brand || {};
        const accent = accentColor(spec);
        ctx.save();
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(accent, 0.16);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(1, size * 0.03);
        ctx.stroke();

        if (brand.logo) {
            ctx.beginPath();
            ctx.arc(x + size / 2, y + size / 2, size / 2 - size * 0.06, 0, Math.PI * 2);
            ctx.clip();
            drawImageCover(ctx, brand.logo, x, y, size, size);
        } else {
            const initial = String(brand.name || department.name || "G").trim().charAt(0).toUpperCase() || "G";
            ctx.fillStyle = accent;
            ctx.font = "800 " + Math.round(size * 0.5) + "px " + FONT;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(initial, x + size / 2, y + size / 2 + size * 0.02);
        }
        ctx.restore();
    }

    function drawHeader(ctx, width, height, spec) {
        const department = spec.department;
        const brand = spec.brand || {};
        const unit = Math.min(width, height);
        const pad = unit * 0.075;
        const mark = unit * 0.082;

        drawBrandMark(ctx, pad, pad, mark, spec);

        const textX = pad + mark + unit * 0.025;
        const textWidth = width - textX - pad - unit * 0.15;
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = department.palette.ink;
        ctx.font = "800 " + Math.round(unit * 0.036) + "px " + FONT;
        const brandName = String(brand.name || "GOLDEN DIGITAL");
        let brandSize = Math.round(unit * 0.036);
        while (brandSize > unit * 0.022 && ctx.measureText(brandName).width > textWidth) {
            brandSize -= 1;
            ctx.font = "800 " + brandSize + "px " + FONT;
        }
        ctx.fillText(brandName, textX, pad + mark * 0.46);

        ctx.fillStyle = hexToRgba(department.palette.ink, 0.68);
        ctx.font = "600 " + Math.round(unit * 0.021) + "px " + FONT;
        ctx.fillText(department.name.toUpperCase(), textX, pad + mark * 0.82);

        ctx.textAlign = "right";
        ctx.fillStyle = hexToRgba(department.palette.ink, 0.55);
        ctx.font = "600 " + Math.round(unit * 0.019) + "px " + FONT;
        ctx.fillText("ADVERTISING STUDIO", width - pad, pad + mark * 0.5);

        return pad + mark;
    }

    function drawFooter(ctx, width, height, spec) {
        const department = spec.department;
        const product = spec.product || {};
        const unit = Math.min(width, height);
        const pad = unit * 0.075;
        const baseline = height - pad * 0.95;
        const parts = [];

        if (height / width > 1.4) {
            drawTallBenefits(ctx, width, height, spec);
        }

        if (product.contact) parts.push("Contact: " + product.contact);
        if (product.website) parts.push(product.website);
        if (!parts.length) parts.push("GOLDEN DIGITAL");

        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = hexToRgba(department.palette.ink, 0.82);
        drawFitted(ctx, parts.join("  ·  "), width / 2, baseline, {
            maxWidth: width - pad * 2,
            maxLines: 1,
            weight: "600",
            baseSize: Math.round(unit * 0.024),
            minSize: Math.round(unit * 0.015),
            color: hexToRgba(department.palette.ink, 0.82)
        });

        ctx.fillStyle = hexToRgba(department.palette.ink, 0.42);
        ctx.font = "600 " + Math.round(unit * 0.016) + "px " + FONT;
        ctx.textAlign = "center";
        ctx.fillText("MADE WITH GOLDEN DIGITAL", width / 2, height - pad * 0.42);
    }

    function drawTallBenefits(ctx, width, height, spec) {
        const benefits = (spec.department.benefits || []).slice(1, 4);
        if (!benefits.length) return;
        const unit = Math.min(width, height);
        const pad = unit * 0.075;
        const start = height * 0.78;
        const step = unit * 0.045;
        const accent = accentColor(spec);

        benefits.forEach(function (benefit, index) {
            const y = start + index * step;
            ctx.beginPath();
            ctx.arc(pad + unit * 0.008, y - unit * 0.008, unit * 0.006, 0, Math.PI * 2);
            ctx.fillStyle = accent;
            ctx.fill();
            drawFitted(
                ctx,
                benefit.charAt(0).toUpperCase() + benefit.slice(1),
                pad + unit * 0.028,
                y,
                {
                    maxWidth: width - pad * 2,
                    maxLines: 1,
                    weight: "600",
                    baseSize: Math.round(unit * 0.026),
                    minSize: Math.round(unit * 0.016),
                    align: "left",
                    color: hexToRgba(spec.department.palette.ink, 0.72)
                }
            );
        });
    }

    function drawPanelBackground(ctx, x, y, width, height, spec) {
        const department = spec.department;
        const background = spec.background || "gradient";
        ctx.save();
        roundRectPath(ctx, x, y, width, height, Math.min(width, height) * 0.045);
        ctx.clip();

        if (background === "solid") {
            ctx.fillStyle = spec.solidColor || department.palette.bg2;
            ctx.fillRect(x, y, width, height);
        } else if (background === "image" && spec.bgImage) {
            drawImageCover(ctx, spec.bgImage, x, y, width, height);
            ctx.fillStyle = "rgba(0,0,0,0.22)";
            ctx.fillRect(x, y, width, height);
        } else if (background === "transparent") {
            ctx.clearRect(x, y, width, height);
        } else {
            const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
            gradient.addColorStop(0, hexToRgba(accentColor(spec), 0.20));
            gradient.addColorStop(1, "rgba(255,255,255,0.04)");
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, width, height);
        }
        ctx.restore();
    }

    function drawProduct(ctx, x, y, width, height, spec) {
        const department = spec.department;
        const scale = spec.productScale || 0.92;
        const transparent = (spec.background || "gradient") === "transparent";

        if (spec.image) {
            if (transparent) {
                ctx.save();
                ctx.shadowColor = "rgba(0,0,0,0.42)";
                ctx.shadowBlur = Math.min(width, height) * 0.05;
                ctx.shadowOffsetY = Math.min(width, height) * 0.02;
                drawImageContain(ctx, spec.image, x, y, width, height, scale);
                ctx.restore();
            } else {
                drawImageContain(ctx, spec.image, x, y, width, height, scale);
            }
            return;
        }

        const unit = Math.min(width, height);
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = hexToRgba(accentColor(spec), 0.9);
        ctx.font = "800 " + Math.round(unit * 0.2) + "px " + FONT;
        ctx.fillText(String(spec.brand && spec.brand.name || department.name).charAt(0).toUpperCase(), x + width / 2, y + height * 0.44);
        ctx.fillStyle = hexToRgba(department.palette.ink, 0.7);
        ctx.font = "600 " + Math.round(unit * 0.04) + "px " + FONT;
        ctx.fillText("ADD YOUR PRODUCT PHOTO", x + width / 2, y + height * 0.68);
        ctx.restore();
    }

    function drawImageCard(ctx, x, y, width, height, spec) {
        const department = spec.department;
        const radius = Math.min(width, height) * 0.045;

        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = Math.min(width, height) * 0.06;
        ctx.shadowOffsetY = Math.min(width, height) * 0.018;
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        roundRectPath(ctx, x, y, width, height, radius);
        ctx.fill();
        ctx.restore();

        drawPanelBackground(ctx, x, y, width, height, spec);

        ctx.save();
        roundRectPath(ctx, x, y, width, height, radius);
        ctx.clip();
        drawProduct(ctx, x + width * 0.06, y + height * 0.06, width * 0.88, height * 0.88, spec);
        ctx.restore();

        ctx.strokeStyle = hexToRgba(accentColor(spec), 0.55);
        ctx.lineWidth = Math.max(1, Math.min(width, height) * 0.0035);
        roundRectPath(ctx, x, y, width, height, radius);
        ctx.stroke();
    }

    function pillMetrics(ctx, text, spec, kind, maxWidth) {
        const unit = Math.min(spec.format.width, spec.format.height);
        const paddingX = unit * (kind === "badge" ? 0.028 : 0.03);
        const paddingY = unit * (kind === "badge" ? 0.018 : 0.019);
        const label = kind === "cta" ? String(text).toUpperCase() : String(text);
        const cap = Math.min(
            spec.format.width * (kind === "badge" ? 0.62 : 0.7),
            maxWidth || spec.format.width
        );
        let fontSize = Math.round(unit * (kind === "badge" ? 0.038 : 0.03));
        let width = 0;

        for (;;) {
            ctx.font = "800 " + fontSize + "px " + FONT;
            width = ctx.measureText(label).width + paddingX * 2;
            if (width <= cap || fontSize <= 11) break;
            fontSize -= 1;
        }

        return {
            label: label,
            fontSize: fontSize,
            width: Math.min(width, cap),
            height: fontSize + paddingY * 2
        };
    }

    function drawBadgeAt(ctx, text, left, y, spec, pill) {
        const metrics = pill || pillMetrics(ctx, text, spec, "badge");

        ctx.fillStyle = accentColor(spec);
        roundRectPath(ctx, left, y, metrics.width, metrics.height, metrics.height / 2);
        ctx.fill();

        ctx.fillStyle = onAccent(spec);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "800 " + metrics.fontSize + "px " + FONT;
        ctx.fillText(metrics.label, left + metrics.width / 2, y + metrics.height / 2 + metrics.fontSize * 0.04);

        return metrics;
    }

    function drawCtaAt(ctx, text, left, y, spec, pill) {
        const department = spec.department;
        const metrics = pill || pillMetrics(ctx, text, spec, "cta");

        ctx.fillStyle = hexToRgba(department.palette.ink, 0.96);
        roundRectPath(ctx, left, y, metrics.width, metrics.height, metrics.height * 0.28);
        ctx.fill();

        ctx.fillStyle = department.palette.bg1;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "800 " + metrics.fontSize + "px " + FONT;
        ctx.fillText(metrics.label, left + metrics.width / 2, y + metrics.height / 2 + metrics.fontSize * 0.04);

        return metrics;
    }

    function typeScale(format) {
        const width = format.width;
        const height = format.height;
        const unit = Math.min(width, height);
        const tall = height / width > 1.4;
        const wide = width / height > 1.3;
        return {
            headline: Math.round(tall ? unit * 0.078 : wide ? unit * 0.082 : unit * 0.066),
            headlineMin: Math.round(tall ? unit * 0.048 : wide ? unit * 0.05 : unit * 0.042),
            headlineLines: tall ? 3 : 2,
            sub: Math.round(tall ? unit * 0.034 : wide ? unit * 0.032 : unit * 0.028),
            subMin: Math.round(unit * 0.02),
            badge: Math.round(unit * 0.036),
            cta: Math.round(unit * 0.03),
            small: Math.round(unit * 0.022)
        };
    }

    function drawTextStack(ctx, spec, x, top, width, align, availableHeight) {
        const department = spec.department;
        const campaign = spec.campaign || {};
        const scale = typeScale(spec.format);
        const unit = Math.min(spec.format.width, spec.format.height);

        let headlineSize = scale.headline;
        let subSize = scale.sub;
        let block;
        let subBlock;
        let total;

        for (;;) {
            block = layoutBlock(ctx, campaign.headline || spec.product.name || "Your advertisement", {
                maxWidth: width,
                maxLines: scale.headlineLines,
                weight: "800",
                baseSize: headlineSize,
                minSize: scale.headlineMin,
                lineHeight: 1.08
            });
            subBlock = layoutBlock(ctx, campaign.subheadline || department.tagline, {
                maxWidth: width,
                maxLines: 2,
                weight: "500",
                baseSize: subSize,
                minSize: scale.subMin,
                lineHeight: 1.25
            });
            total = block.height + unit * 0.03 + subBlock.height;
            if (total <= availableHeight * 0.62 || (headlineSize <= scale.headlineMin && subSize <= scale.subMin)) {
                break;
            }
            headlineSize = Math.max(scale.headlineMin, headlineSize - 2);
            subSize = Math.max(scale.subMin, subSize - 1);
        }

        paintBlock(ctx, block, x, top, align, department.palette.ink);
        const subTop = top + block.height + unit * 0.025;
        paintBlock(ctx, subBlock, x, subTop, align, hexToRgba(department.palette.ink, 0.72));

        return subTop + subBlock.height;
    }

    function drawOfferRow(ctx, spec, x, y, width, align) {
        const campaign = spec.campaign || {};
        const product = spec.product || {};
        const unit = Math.min(spec.format.width, spec.format.height);
        const price = product.price || campaign.price;
        const cta = campaign.cta || "Learn more";
        const gap = unit * 0.028;

        const badgeMetrics = price ? pillMetrics(ctx, price, spec, "badge", width) : null;
        const ctaMetrics = pillMetrics(ctx, cta, spec, "cta", width);
        const total = (badgeMetrics ? badgeMetrics.width + gap : 0) + ctaMetrics.width;
        const startX = align === "left" ? x : x - total / 2;

        let cursor = startX;
        if (badgeMetrics) {
            drawBadgeAt(ctx, price, cursor, y, spec, badgeMetrics);
            cursor += badgeMetrics.width + gap;
        }
        drawCtaAt(ctx, cta, cursor, y, spec, ctaMetrics);

        return Math.max(badgeMetrics ? badgeMetrics.height : 0, ctaMetrics.height);
    }

    function drawSpotlight(ctx, spec) {
        const format = spec.format;
        const width = format.width;
        const height = format.height;
        const department = spec.department;
        const unit = Math.min(width, height);
        const pad = unit * 0.075;
        const wide = width / height > 1.3;
        const headerBottom = drawHeader(ctx, width, height, spec);
        const footerTop = height - unit * 0.1;
        const contentTop = headerBottom + unit * 0.035;
        const contentBottom = footerTop - unit * 0.02;
        const contentHeight = contentBottom - contentTop;

        if (wide) {
            const gap = unit * 0.055;
            const imageWidth = (width - pad * 2 - gap) * 0.46;
            const imageHeight = Math.min(contentHeight * 0.94, imageWidth * 1.05);
            const imageY = contentTop + (contentHeight - imageHeight) / 2;
            drawImageCard(ctx, pad, imageY, imageWidth, imageHeight, spec);

            const textX = pad + imageWidth + gap;
            const textWidth = width - textX - pad;
            const textTop = contentTop + unit * 0.02;
            const bottom = drawTextStack(ctx, spec, textX, textTop, textWidth, "left", contentHeight);
            drawOfferRow(ctx, spec, textX, bottom + unit * 0.05, textWidth, "left");
        } else {
            const ratio = height / width > 1.4 ? 0.38 : (height / width < 1.05 ? 0.34 : 0.36);
            const imageHeight = Math.min(height * ratio, contentHeight * 0.62);
            drawImageCard(ctx, pad, contentTop, width - pad * 2, imageHeight, spec);

            const textTop = contentTop + imageHeight + unit * 0.06;
            const bottom = drawTextStack(ctx, spec, width / 2, textTop, width - pad * 2, "center", contentBottom - textTop);
            drawOfferRow(ctx, spec, width / 2, bottom + unit * 0.04, width - pad * 2, "center");
        }

        drawFooter(ctx, width, height, spec);
    }

    function drawSplit(ctx, spec) {
        const format = spec.format;
        const width = format.width;
        const height = format.height;
        const department = spec.department;
        const unit = Math.min(width, height);
        const pad = unit * 0.075;
        const wide = width / height > 1.3;
        const headerBottom = drawHeader(ctx, width, height, spec);
        const footerTop = height - unit * 0.1;

        if (wide) {
            const panelWidth = width * 0.48;
            ctx.fillStyle = hexToRgba(accentColor(spec), 0.13);
            ctx.fillRect(0, 0, panelWidth, height);
            drawImageCard(ctx, pad * 0.7, headerBottom + unit * 0.05, panelWidth - pad * 1.4, footerTop - headerBottom - unit * 0.12, spec);

            const textX = panelWidth + pad * 0.8;
            const textWidth = width - textX - pad;
            const textTop = headerBottom + unit * 0.08;
            const bottom = drawTextStack(ctx, spec, textX, textTop, textWidth, "left", footerTop - textTop);
            drawOfferRow(ctx, spec, textX, bottom + unit * 0.05, textWidth, "left");
        } else {
            const ratio = height / width > 1.4 ? 0.37 : (height / width < 1.05 ? 0.33 : 0.36);
            const imageHeight = height * ratio;
            const imageY = headerBottom + unit * 0.04;
            const panelHeight = imageY + imageHeight + unit * 0.03;
            ctx.fillStyle = hexToRgba(accentColor(spec), 0.13);
            ctx.fillRect(0, 0, width, panelHeight);
            drawImageCard(ctx, pad, imageY, width - pad * 2, imageHeight, spec);

            const textTop = panelHeight + unit * 0.05;
            const bottom = drawTextStack(ctx, spec, width / 2, textTop, width - pad * 2, "center", footerTop - textTop);
            drawOfferRow(ctx, spec, width / 2, bottom + unit * 0.04, width - pad * 2, "center");
        }

        drawFooter(ctx, width, height, spec);
    }

    function drawEditorial(ctx, spec) {
        const format = spec.format;
        const width = format.width;
        const height = format.height;
        const department = spec.department;
        const unit = Math.min(width, height);
        const pad = unit * 0.075;

        if (spec.image) {
            ctx.save();
            drawImageCover(ctx, spec.image, 0, 0, width, height);
            ctx.restore();
        } else {
            paintBackground(ctx, width, height, spec);
        }

        const overlay = ctx.createLinearGradient(0, height * 0.2, 0, height);
        overlay.addColorStop(0, "rgba(0,0,0,0)");
        overlay.addColorStop(0.42, hexToRgba(department.palette.bg1, 0.78));
        overlay.addColorStop(1, hexToRgba(department.palette.bg1, 0.97));
        ctx.fillStyle = overlay;
        ctx.fillRect(0, 0, width, height);

        const topScrim = ctx.createLinearGradient(0, 0, 0, unit * 0.25);
        topScrim.addColorStop(0, "rgba(0,0,0,0.45)");
        topScrim.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = topScrim;
        ctx.fillRect(0, 0, width, unit * 0.25);

        drawHeader(ctx, width, height, spec);

        const footerTop = height - unit * 0.1;
        const textTop = height * 0.46;
        const textWidth = width - pad * 2;
        const bottom = drawTextStack(ctx, spec, width / 2, textTop, textWidth, "center", footerTop - textTop);
        drawOfferRow(ctx, spec, width / 2, bottom + unit * 0.035, textWidth, "center");

        drawFooter(ctx, width, height, spec);
    }

    function drawBadgeTemplate(ctx, spec) {
        const format = spec.format;
        const width = format.width;
        const height = format.height;
        const department = spec.department;
        const unit = Math.min(width, height);
        const pad = unit * 0.075;
        const wide = width / height > 1.3;
        const headerBottom = drawHeader(ctx, width, height, spec);
        const footerTop = height - unit * 0.1;

        if (wide) {
            const size = Math.min(footerTop - headerBottom - unit * 0.08, width * 0.36);
            const circleX = pad;
            const circleY = headerBottom + (footerTop - headerBottom - size) / 2;
            drawCircleProduct(ctx, circleX, circleY, size, spec);

            const textX = circleX + size + unit * 0.07;
            const textWidth = width - textX - pad;
            const textTop = headerBottom + unit * 0.04;
            const bottom = drawTextStack(ctx, spec, textX, textTop, textWidth, "left", footerTop - textTop);
            drawOfferRow(ctx, spec, textX, bottom + unit * 0.04, textWidth, "left");
        } else {
            const size = Math.min(width - pad * 2, height * 0.36);
            const circleX = (width - size) / 2;
            const circleY = headerBottom + unit * 0.02;
            drawCircleProduct(ctx, circleX, circleY, size, spec);

            const textTop = circleY + size + unit * 0.06;
            const bottom = drawTextStack(ctx, spec, width / 2, textTop, width - pad * 2, "center", footerTop - textTop);
            drawOfferRow(ctx, spec, width / 2, bottom + unit * 0.035, width - pad * 2, "center");
        }

        drawFooter(ctx, width, height, spec);
    }

    function drawCircleProduct(ctx, x, y, size, spec) {
        const accent = accentColor(spec);
        const radius = size / 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(accent, 0.16);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(accent, 0.8);
        ctx.lineWidth = Math.max(2, size * 0.012);
        ctx.stroke();
        ctx.clip();
        drawProduct(ctx, x + size * 0.12, y + size * 0.12, size * 0.76, size * 0.76, spec);
        ctx.restore();
    }

    function drawMinimal(ctx, spec) {
        const format = spec.format;
        const width = format.width;
        const height = format.height;
        const department = spec.department;
        const unit = Math.min(width, height);
        const pad = unit * 0.075;
        const headerBottom = drawHeader(ctx, width, height, spec);
        const footerTop = height - unit * 0.1;

        const ruleY = headerBottom + unit * 0.02;
        ctx.strokeStyle = hexToRgba(department.palette.ink, 0.2);
        ctx.lineWidth = Math.max(1, unit * 0.0018);
        ctx.beginPath();
        ctx.moveTo(pad, ruleY);
        ctx.lineTo(width - pad, ruleY);
        ctx.stroke();

        const imageSize = Math.min(width - pad * 2, height * 0.3);
        const wide = width / height > 1.3;
        let textTop;
        let textX;
        let textWidth;
        let align;

        if (wide) {
            const size = Math.min(footerTop - ruleY - unit * 0.06, width * 0.26);
            const imageX = pad;
            const imageY = ruleY + unit * 0.04;
            ctx.save();
            ctx.fillStyle = "rgba(255,255,255,0.04)";
            roundRectPath(ctx, imageX, imageY, size, size, unit * 0.02);
            ctx.fill();
            drawProduct(ctx, imageX + size * 0.1, imageY + size * 0.1, size * 0.8, size * 0.8, spec);
            ctx.restore();

            textX = imageX + size + unit * 0.06;
            textWidth = width - textX - pad;
            textTop = ruleY + unit * 0.05;
            align = "left";
            const bottom = drawTextStack(ctx, spec, textX, textTop, textWidth, align, footerTop - textTop);
            drawOfferRow(ctx, spec, textX, bottom + unit * 0.035, textWidth, align);
        } else {
            const imageX = (width - imageSize) / 2;
            const imageY = ruleY + unit * 0.035;
            ctx.save();
            ctx.fillStyle = "rgba(255,255,255,0.04)";
            roundRectPath(ctx, imageX, imageY, imageSize, imageSize, unit * 0.02);
            ctx.fill();
            drawProduct(ctx, imageX + imageSize * 0.1, imageY + imageSize * 0.1, imageSize * 0.8, imageSize * 0.8, spec);
            ctx.restore();

            textTop = imageY + imageSize + unit * 0.05;
            textX = width / 2;
            textWidth = width - pad * 2;
            align = "center";
            const bottom = drawTextStack(ctx, spec, textX, textTop, textWidth, align, footerTop - textTop);
            drawOfferRow(ctx, spec, textX, bottom + unit * 0.03, textWidth, align);
        }

        drawFooter(ctx, width, height, spec);
    }

    function renderPoster(canvas, spec) {
        if (!canvas) throw new Error("No canvas supplied to renderPoster.");
        const format = spec.format || { width: 1080, height: 1350 };
        canvas.width = format.width;
        canvas.height = format.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas 2D context is unavailable.");

        const department = spec.department;
        paintBackground(ctx, format.width, format.height, spec);

        const template = spec.template || "spotlight";
        if (template === "split") drawSplit(ctx, spec);
        else if (template === "editorial") drawEditorial(ctx, spec);
        else if (template === "badge") drawBadgeTemplate(ctx, spec);
        else if (template === "minimal") drawMinimal(ctx, spec);
        else drawSpotlight(ctx, spec);

        return canvas;
    }

    function analyseImage(image) {
        const size = imageSize(image);
        if (!size.width || !size.height) throw new Error("Image has no size.");
        const sample = 64;
        const canvas = document.createElement("canvas");
        canvas.width = sample;
        canvas.height = sample;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(image, 0, 0, sample, sample);
        const data = ctx.getImageData(0, 0, sample, sample).data;

        let luminanceSum = 0;
        let luminanceSq = 0;
        let saturationSum = 0;
        const buckets = {};
        const count = sample * sample;

        for (let index = 0; index < data.length; index += 4) {
            const r = data[index];
            const g = data[index + 1];
            const b = data[index + 2];
            const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
            luminanceSum += luminance;
            luminanceSq += luminance * luminance;
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            saturationSum += max === 0 ? 0 : (max - min) / max;

            const key = (r >> 5) + "-" + (g >> 5) + "-" + (b >> 5);
            if (!buckets[key]) buckets[key] = { r: 0, g: 0, b: 0, count: 0 };
            buckets[key].r += r;
            buckets[key].g += g;
            buckets[key].b += b;
            buckets[key].count += 1;
        }

        const mean = luminanceSum / count;
        const variance = Math.max(0, luminanceSq / count - mean * mean);
        const dominant = Object.keys(buckets)
            .map(function (key) {
                const bucket = buckets[key];
                return {
                    r: Math.round(bucket.r / bucket.count),
                    g: Math.round(bucket.g / bucket.count),
                    b: Math.round(bucket.b / bucket.count),
                    share: bucket.count / count
                };
            })
            .sort(function (a, b) {
                return b.share - a.share;
            })
            .slice(0, 3)
            .map(function (item) {
                return {
                    hex: "#" + [item.r, item.g, item.b].map(function (channel) {
                        return channel.toString(16).padStart(2, "0");
                    }).join(""),
                    share: Number(item.share.toFixed(3))
                };
            });

        const borderLuminance = [];
        for (let x = 0; x < sample; x += 1) {
            [0, sample - 1].forEach(function (y) {
                const offset = (y * sample + x) * 4;
                borderLuminance.push(
                    (0.2126 * data[offset] + 0.7152 * data[offset + 1] + 0.0722 * data[offset + 2]) / 255
                );
            });
        }
        for (let y = 0; y < sample; y += 1) {
            [0, sample - 1].forEach(function (x) {
                const offset = (y * sample + x) * 4;
                borderLuminance.push(
                    (0.2126 * data[offset] + 0.7152 * data[offset + 1] + 0.0722 * data[offset + 2]) / 255
                );
            });
        }
        const borderMean = borderLuminance.reduce(function (total, value) {
            return total + value;
        }, 0) / borderLuminance.length;
        const borderVariance = borderLuminance.reduce(function (total, value) {
            return total + (value - borderMean) * (value - borderMean);
        }, 0) / borderLuminance.length;

        return {
            width: size.width,
            height: size.height,
            orientation: size.width > size.height * 1.1
                ? "landscape"
                : size.height > size.width * 1.1 ? "portrait" : "square",
            brightness: Number(mean.toFixed(3)),
            contrast: Number(Math.min(1, Math.sqrt(variance) * 2).toFixed(3)),
            saturation: Number(Math.min(1, saturationSum / count).toFixed(3)),
            uniformity: Number(Math.max(0, Math.min(1, 1 - Math.sqrt(borderVariance) * 3.2)).toFixed(3)),
            dominant: dominant
        };
    }

    function removeBackground(canvas, tolerance) {
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const width = canvas.width;
        const height = canvas.height;
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        const corners = [
            0,
            (width - 1) * 4,
            (height - 1) * width * 4,
            ((height - 1) * width + width - 1) * 4
        ];
        let baseR = 0;
        let baseG = 0;
        let baseB = 0;
        corners.forEach(function (offset) {
            baseR += data[offset];
            baseG += data[offset + 1];
            baseB += data[offset + 2];
        });
        baseR /= corners.length;
        baseG /= corners.length;
        baseB /= corners.length;

        const threshold = 18 + clamp(Number(tolerance) || 30, 0, 100) * 1.9;
        const thresholdSq = threshold * threshold;
        const visited = new Uint8Array(width * height);
        const stack = [];

        function consider(x, y) {
            if (x < 0 || y < 0 || x >= width || y >= height) return;
            const pixel = y * width + x;
            if (visited[pixel]) return;
            const offset = pixel * 4;
            const dr = data[offset] - baseR;
            const dg = data[offset + 1] - baseG;
            const db = data[offset + 2] - baseB;
            if (dr * dr + dg * dg + db * db <= thresholdSq) {
                visited[pixel] = 1;
                stack.push(pixel);
            }
        }

        for (let x = 0; x < width; x += 1) {
            consider(x, 0);
            consider(x, height - 1);
        }
        for (let y = 0; y < height; y += 1) {
            consider(0, y);
            consider(width - 1, y);
        }

        while (stack.length) {
            const pixel = stack.pop();
            const x = pixel % width;
            const y = (pixel - x) / width;
            consider(x - 1, y);
            consider(x + 1, y);
            consider(x, y - 1);
            consider(x, y + 1);
        }

        for (let pixel = 0; pixel < visited.length; pixel += 1) {
            if (visited[pixel]) data[pixel * 4 + 3] = 0;
        }

        for (let y = 1; y < height - 1; y += 1) {
            for (let x = 1; x < width - 1; x += 1) {
                const pixel = y * width + x;
                const offset = pixel * 4;
                if (data[offset + 3] === 0) continue;
                if (
                    visited[pixel - 1] || visited[pixel + 1] ||
                    visited[pixel - width] || visited[pixel + width]
                ) {
                    data[offset + 3] = Math.round(data[offset + 3] * 0.55);
                }
            }
        }

        ctx.putImageData(imageData, 0, 0);
        return canvas;
    }

    function processImage(image, options) {
        const opts = options || {};
        const size = imageSize(image);
        if (!size.width || !size.height) throw new Error("Image has no size.");
        const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(size.width, size.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(size.width * scale));
        canvas.height = Math.max(1, Math.round(size.height * scale));
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const brightness = Number(opts.brightness || 100);
        const contrast = Number(opts.contrast || 100);
        const saturation = Number(opts.saturation || 100);
        if ("filter" in ctx) {
            ctx.filter = "brightness(" + brightness + "%) contrast(" + contrast + "%) saturate(" + saturation + "%)";
        }
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        if ("filter" in ctx) ctx.filter = "none";
        if (opts.removeBackground) return removeBackground(canvas, opts.tolerance);
        return canvas;
    }

    const SCENE_WEIGHTS = [0.15, 0.27, 0.22, 0.18, 0.18];
    const SCENE_TITLES = ["Opening", "Product reveal", "Benefit", "Offer", "Call to action"];

    function scenePlan(spec) {
        const campaign = spec.campaign || {};
        const product = spec.product || {};
        const duration = Math.max(4, Number(spec.duration || 12));
        const storyboard = campaign.storyboard || [];
        const captions = [
            campaign.headline || product.name || "Your advertisement",
            (product.name || campaign.productName || "Your product") + (campaign.benefit ? " — " + campaign.benefit : ""),
            campaign.subheadline || campaign.benefit || "Why it matters",
            product.price ? "Available at " + product.price : "Available now",
            (campaign.cta || "Learn more") + (product.contact ? " · " + product.contact : "")
        ];

        let cursor = 0;
        return SCENE_WEIGHTS.map(function (weight, index) {
            const start = Math.round(cursor * duration * 1000) / 1000;
            cursor += weight;
            const end = index === SCENE_WEIGHTS.length - 1
                ? duration
                : Math.round(cursor * duration * 1000) / 1000;
            return {
                index: index,
                title: (storyboard[index] && storyboard[index].title) || SCENE_TITLES[index],
                caption: captions[index],
                start: start,
                end: end
            };
        });
    }

    function timestamp(seconds) {
        const total = Math.max(0, Math.round(seconds * 1000));
        const hours = Math.floor(total / 3600000);
        const minutes = Math.floor((total % 3600000) / 60000);
        const secs = Math.floor((total % 60000) / 1000);
        const millis = total % 1000;
        return String(hours).padStart(2, "0") + ":" +
            String(minutes).padStart(2, "0") + ":" +
            String(secs).padStart(2, "0") + "," +
            String(millis).padStart(3, "0");
    }

    function toSRT(scenes) {
        return (scenes || []).map(function (scene, index) {
            return [
                String(index + 1),
                timestamp(scene.start) + " --> " + timestamp(scene.end),
                String(scene.caption || "").replace(/\s+/g, " ").trim(),
                ""
            ].join("\n");
        }).join("\n");
    }

    function easeOut(value) {
        return 1 - Math.pow(1 - clamp(value, 0, 1), 3);
    }

    function paintVideoBackground(ctx, width, height, spec, elapsed) {
        const department = spec.department;
        const accent = accentColor(spec);
        const unit = Math.min(width, height);
        const shift = Math.sin(elapsed * 0.5) * 0.06;
        const environment = spec.environment || "studio";
        let gradient;

        if (environment === "sunset") {
            gradient = ctx.createLinearGradient(0, 0, width * (0.9 + shift), height);
            gradient.addColorStop(0, "#2a1608");
            gradient.addColorStop(0.55, department.palette.bg2);
            gradient.addColorStop(1, "#120b08");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
            const sun = ctx.createRadialGradient(width * 0.72, height * 0.24, 0, width * 0.72, height * 0.24, unit * 0.55);
            sun.addColorStop(0, hexToRgba(accent, 0.72));
            sun.addColorStop(0.45, hexToRgba(accent, 0.18));
            sun.addColorStop(1, hexToRgba(accent, 0));
            ctx.fillStyle = sun;
            ctx.fillRect(0, 0, width, height);
        } else if (environment === "night") {
            gradient = ctx.createLinearGradient(0, 0, width, height);
            gradient.addColorStop(0, "#070a12");
            gradient.addColorStop(0.6, department.palette.bg1);
            gradient.addColorStop(1, "#0b1320");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = hexToRgba(department.palette.ink, 0.5);
            for (let star = 0; star < 42; star += 1) {
                const x = pseudo(star * 3 + 1) * width;
                const y = pseudo(star * 3 + 2) * height * 0.7;
                const radius = unit * (0.0012 + pseudo(star * 3 + 3) * 0.0022);
                ctx.globalAlpha = 0.25 + pseudo(star + 11) * 0.55;
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
            const moon = ctx.createRadialGradient(width * 0.78, height * 0.18, 0, width * 0.78, height * 0.18, unit * 0.42);
            moon.addColorStop(0, hexToRgba(accent, 0.28));
            moon.addColorStop(1, hexToRgba(accent, 0));
            ctx.fillStyle = moon;
            ctx.fillRect(0, 0, width, height);
        } else if (environment === "editorial") {
            ctx.fillStyle = "#17181c";
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = hexToRgba(accent, 0.12);
            ctx.fillRect(width * 0.62, 0, width * 0.38, height);
            ctx.strokeStyle = hexToRgba(department.palette.ink, 0.08);
            ctx.lineWidth = Math.max(1, unit * 0.002);
            for (let line = 1; line < 6; line += 1) {
                ctx.beginPath();
                ctx.moveTo((width / 6) * line, 0);
                ctx.lineTo((width / 6) * line, height);
                ctx.stroke();
            }
        } else if (environment === "luxury") {
            gradient = ctx.createLinearGradient(0, 0, width, height);
            gradient.addColorStop(0, "#08080a");
            gradient.addColorStop(0.6, "#15110b");
            gradient.addColorStop(1, "#090806");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
            const beam = ctx.createLinearGradient(0, 0, width, height);
            beam.addColorStop(0, hexToRgba(accent, 0));
            beam.addColorStop(0.42, hexToRgba(accent, 0.16));
            beam.addColorStop(0.58, hexToRgba(accent, 0.05));
            beam.addColorStop(1, hexToRgba(accent, 0));
            ctx.fillStyle = beam;
            ctx.fillRect(0, 0, width, height);
        } else {
            gradient = ctx.createLinearGradient(0, 0, width * (0.9 + shift), height);
            gradient.addColorStop(0, department.palette.bg1);
            gradient.addColorStop(1, department.palette.bg2);
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);

            const glow = ctx.createRadialGradient(
                width * (0.7 + shift), height * 0.2, 0,
                width * (0.7 + shift), height * 0.2, unit * 0.9
            );
            glow.addColorStop(0, hexToRgba(accent, 0.3));
            glow.addColorStop(1, hexToRgba(accent, 0));
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, width, height);

            ctx.strokeStyle = hexToRgba(accent, 0.16);
            ctx.lineWidth = Math.max(1, unit * 0.003);
            for (let ring = 0; ring < 3; ring += 1) {
                ctx.beginPath();
                ctx.arc(width * 0.82, height * 0.14, unit * (0.16 + ring * 0.1) + Math.sin(elapsed + ring) * unit * 0.01, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
    }

    function drawCinematicLighting(ctx, width, height, spec, elapsed) {
        const unit = Math.min(width, height);
        const accent = accentColor(spec);
        const sweep = (Math.sin(elapsed * 0.6) + 1) / 2;
        const light = ctx.createLinearGradient(0, 0, width, height * 0.9);
        light.addColorStop(0, hexToRgba(accent, 0));
        light.addColorStop(0.35 + sweep * 0.25, hexToRgba(accent, 0.08));
        light.addColorStop(1, hexToRgba(accent, 0));
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, width, height);

        const vignette = ctx.createRadialGradient(width / 2, height * 0.48, unit * 0.25, width / 2, height * 0.48, unit * 0.95);
        vignette.addColorStop(0, "rgba(0,0,0,0)");
        vignette.addColorStop(1, "rgba(0,0,0,0.42)");
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, width, height);
    }

    function drawMotionGraphics(ctx, width, height, spec, elapsed) {
        const unit = Math.min(width, height);
        const accent = accentColor(spec);
        ctx.save();
        for (let dot = 0; dot < 16; dot += 1) {
            const baseX = pseudo(dot * 5 + 2) * width;
            const baseY = pseudo(dot * 5 + 4) * height;
            const drift = Math.sin(elapsed * 0.8 + dot) * unit * 0.012;
            const radius = unit * (0.0018 + pseudo(dot + 9) * 0.0032);
            ctx.fillStyle = hexToRgba(accent, 0.12 + pseudo(dot + 21) * 0.18);
            ctx.beginPath();
            ctx.arc(baseX + drift, baseY - drift * 0.6, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    function drawVideoHeader(ctx, width, height, spec, elapsed) {
        const department = spec.department;
        const unit = Math.min(width, height);
        const pad = unit * 0.055;
        const mark = unit * 0.075;
        const pulse = 1 + Math.sin((elapsed || 0) * 2.4) * 0.035;
        ctx.save();
        ctx.translate(pad + mark / 2, pad + mark / 2);
        ctx.scale(pulse, pulse);
        ctx.translate(-(pad + mark / 2), -(pad + mark / 2));
        drawBrandMark(ctx, pad, pad, mark, spec);
        ctx.restore();

        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = department.palette.ink;
        ctx.font = "800 " + Math.round(unit * 0.032) + "px " + FONT;
        ctx.fillText(String(spec.brand && spec.brand.name || "GOLDEN DIGITAL"), pad + mark + unit * 0.02, pad + mark * 0.45);

        ctx.fillStyle = hexToRgba(department.palette.ink, 0.6);
        ctx.font = "600 " + Math.round(unit * 0.018) + "px " + FONT;
        ctx.fillText(department.name.toUpperCase(), pad + mark + unit * 0.02, pad + mark * 0.82);

        ctx.textAlign = "right";
        ctx.fillStyle = hexToRgba(department.palette.ink, 0.5);
        ctx.font = "600 " + Math.round(unit * 0.017) + "px " + FONT;
        ctx.fillText("GOLDEN VIDEO STUDIO", width - pad, pad + mark * 0.5);
    }

    function drawVideoCaption(ctx, width, height, spec, scene, elapsed) {
        if (spec.captions === false) return;
        const department = spec.department;
        const unit = Math.min(width, height);
        const pad = unit * 0.055;
        const boxHeight = unit * 0.135;
        const boxY = height - pad - boxHeight - unit * 0.02;

        ctx.fillStyle = "rgba(0,0,0,0.55)";
        roundRectPath(ctx, pad, boxY, width - pad * 2, boxHeight, unit * 0.018);
        ctx.fill();

        drawFitted(ctx, scene.caption, width / 2, boxY + boxHeight * 0.62, {
            maxWidth: width - pad * 2 - unit * 0.06,
            maxLines: 2,
            weight: "600",
            baseSize: Math.round(unit * 0.032),
            minSize: Math.round(unit * 0.019),
            color: department.palette.ink
        });
    }

    function drawProgress(ctx, width, height, spec, elapsed) {
        const unit = Math.min(width, height);
        const pad = unit * 0.055;
        const duration = Math.max(0.1, Number(spec.duration || 12));
        const ratio = clamp(elapsed / duration, 0, 1);
        const y = height - pad * 0.55;
        ctx.fillStyle = hexToRgba(spec.department.palette.ink, 0.2);
        ctx.fillRect(pad, y, width - pad * 2, Math.max(2, unit * 0.004));
        ctx.fillStyle = accentColor(spec);
        ctx.fillRect(pad, y, (width - pad * 2) * ratio, Math.max(2, unit * 0.004));
    }

    function drawSceneOne(ctx, width, height, spec, scene, elapsed, enter) {
        const department = spec.department;
        const campaign = spec.campaign || {};
        const unit = Math.min(width, height);
        const pad = unit * 0.075;
        const top = height * 0.34 - (1 - enter) * unit * 0.05;

        ctx.globalAlpha = enter;
        ctx.fillStyle = hexToRgba(accentColor(spec), 0.9);
        ctx.font = "800 " + Math.round(unit * 0.028) + "px " + FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillText(department.name.toUpperCase() + " ADVERTISEMENT", width / 2, top - unit * 0.14);

        drawFitted(ctx, campaign.headline || "Your advertisement", width / 2, top + unit * 0.08, {
            maxWidth: width - pad * 2,
            maxLines: 3,
            weight: "800",
            baseSize: Math.round(unit * 0.075),
            minSize: Math.round(unit * 0.04),
            color: department.palette.ink
        });

        drawFitted(ctx, campaign.subheadline || department.tagline, width / 2, top + unit * 0.27, {
            maxWidth: width - pad * 2,
            maxLines: 2,
            weight: "500",
            baseSize: Math.round(unit * 0.032),
            minSize: Math.round(unit * 0.02),
            color: hexToRgba(department.palette.ink, 0.74)
        });
        ctx.globalAlpha = 1;
    }

    function drawSceneTwo(ctx, width, height, spec, scene, elapsed, enter) {
        const department = spec.department;
        const campaign = spec.campaign || {};
        const unit = Math.min(width, height);
        const size = Math.min(width * 0.72, height * 0.46);
        const x = (width - size) / 2;
        const y = height * 0.28 + (1 - enter) * unit * 0.04;
        const scale = 0.92 + enter * 0.08;

        const photoZoom = 1 + 0.045 * clamp(elapsed / 3.2, 0, 1);
        ctx.save();
        ctx.translate(width / 2, y + size / 2);
        ctx.scale(photoZoom, photoZoom);
        ctx.translate(-width / 2, -(y + size / 2));
        ctx.save();
        ctx.beginPath();
        ctx.arc(width / 2, y + size / 2, (size / 2) * scale, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(accentColor(spec), 0.16);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(accentColor(spec), 0.8);
        ctx.lineWidth = Math.max(2, unit * 0.006);
        ctx.stroke();
        ctx.clip();
        drawProduct(ctx, x + size * 0.12, y + size * 0.12, size * 0.76, size * 0.76, spec);
        ctx.restore();
        ctx.restore();

        drawFitted(ctx, campaign.productName || "Your product", width / 2, y + size + unit * 0.11, {
            maxWidth: width - unit * 0.14,
            maxLines: 2,
            weight: "800",
            baseSize: Math.round(unit * 0.055),
            minSize: Math.round(unit * 0.032),
            color: department.palette.ink
        });
    }

    function drawSceneThree(ctx, width, height, spec, scene, elapsed, enter) {
        const department = spec.department;
        const campaign = spec.campaign || {};
        const unit = Math.min(width, height);
        const pad = unit * 0.09;
        const top = height * 0.28;
        const benefits = [
            campaign.benefit || "Made with care",
            campaign.subheadline || department.tagline,
            (department.benefits && department.benefits[1]) || "Designed around you"
        ];

        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = hexToRgba(accentColor(spec), 0.9);
        ctx.font = "800 " + Math.round(unit * 0.024) + "px " + FONT;
        ctx.fillText("WHY IT MATTERS", width / 2, top - unit * 0.05);

        benefits.forEach(function (line, index) {
            const reveal = clamp((elapsed - index * 0.35) / 0.45, 0, 1);
            if (reveal <= 0) return;
            ctx.globalAlpha = reveal;
            ctx.fillStyle = index === 0 ? department.palette.ink : hexToRgba(department.palette.ink, 0.78);
            ctx.font = "700 " + Math.round(unit * (index === 0 ? 0.045 : 0.032)) + "px " + FONT;
            const y = top + unit * 0.06 + index * unit * 0.13;
            const text = layoutBlock(ctx, line, {
                maxWidth: width - pad * 2,
                maxLines: 2,
                weight: "700",
                baseSize: Math.round(unit * (index === 0 ? 0.045 : 0.032)),
                minSize: Math.round(unit * 0.02)
            });
            paintBlock(ctx, text, width / 2, y, "center", index === 0
                ? department.palette.ink
                : hexToRgba(department.palette.ink, 0.78));
            ctx.globalAlpha = 1;
        });
    }

    function drawSceneFour(ctx, width, height, spec, scene, elapsed, enter) {
        const department = spec.department;
        const product = spec.product || {};
        const campaign = spec.campaign || {};
        const unit = Math.min(width, height);
        const price = product.price || campaign.price;
        const pulse = 1 + Math.sin(elapsed * 4) * 0.015;

        ctx.save();
        ctx.translate(width / 2, height * 0.46);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = accentColor(spec);
        roundRectPath(ctx, -width * 0.36, -unit * 0.1, width * 0.72, unit * 0.2, unit * 0.04);
        ctx.fill();
        ctx.fillStyle = onAccent(spec);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "800 " + Math.round(unit * 0.028) + "px " + FONT;
        ctx.fillText(price ? "AVAILABLE AT" : "AVAILABLE NOW", 0, -unit * 0.035);
        if (price) {
            drawFitted(ctx, price, 0, unit * 0.06, {
                maxWidth: width * 0.62,
                maxLines: 1,
                weight: "800",
                baseSize: Math.round(unit * 0.06),
                minSize: Math.round(unit * 0.032),
                color: onAccent(spec)
            });
        }
        ctx.restore();

        drawFitted(ctx, campaign.cta || "Learn more", width / 2, height * 0.66, {
            maxWidth: width - unit * 0.16,
            maxLines: 2,
            weight: "800",
            baseSize: Math.round(unit * 0.04),
            minSize: Math.round(unit * 0.026),
            color: department.palette.ink
        });
    }

    function drawSceneFive(ctx, width, height, spec, scene, elapsed, enter) {
        const department = spec.department;
        const campaign = spec.campaign || {};
        const product = spec.product || {};
        const unit = Math.min(width, height);
        const top = height * 0.34;

        drawFitted(ctx, campaign.cta || "Contact us today", width / 2, top, {
            maxWidth: width - unit * 0.14,
            maxLines: 3,
            weight: "800",
            baseSize: Math.round(unit * 0.062),
            minSize: Math.round(unit * 0.034),
            color: department.palette.ink
        });

        const contact = product.contact || campaign.contact || "";
        const website = product.website || campaign.website || "";
        const line = [contact, website].filter(Boolean).join("  ·  ") || "Get in touch today";

        ctx.globalAlpha = clamp((elapsed - 0.4) / 0.5, 0, 1);
        drawFitted(ctx, line, width / 2, top + unit * 0.16, {
            maxWidth: width - unit * 0.14,
            maxLines: 2,
            weight: "600",
            baseSize: Math.round(unit * 0.032),
            minSize: Math.round(unit * 0.02),
            color: hexToRgba(department.palette.ink, 0.8)
        });
        ctx.globalAlpha = 1;
    }

    function cameraFor(spec, scene, elapsed, sceneLength, width, height) {
        const mode = spec.cameraMode || "auto";
        const move = mode === "auto" ? ((scene && scene.camera) || "push") : mode;
        const unit = Math.min(width, height);
        const progress = clamp(elapsed / Math.max(0.1, sceneLength), 0, 1);
        const eased = easeOut(progress);
        let scale = 1;
        let x = 0;
        let y = 0;

        if (move === "push") {
            scale = 1 + 0.065 * eased;
        } else if (move === "pan") {
            scale = 1.04;
            x = (eased - 0.5) * unit * 0.045;
        } else if (move === "drift") {
            scale = 1.035;
            y = (eased - 0.5) * unit * 0.035;
        } else if (move === "pull") {
            scale = 1.06 - 0.06 * eased;
        }

        return { move: move, scale: scale, x: x, y: y, progress: progress };
    }

    function drawVideoFrame(ctx, spec, elapsed) {
        const format = spec.videoFormat || { width: 720, height: 1280 };
        const width = format.width;
        const height = format.height;
        const department = spec.department;
        const scenes = spec.scenes || scenePlan(spec);
        const duration = Math.max(0.1, Number(spec.duration || 12));
        const time = clamp(elapsed, 0, Math.max(0, duration - 0.001));
        const scene = scenes.find(function (item) {
            return time >= item.start && time < item.end;
        }) || scenes[scenes.length - 1];

        paintVideoBackground(ctx, width, height, spec, time);
        drawCinematicLighting(ctx, width, height, spec, time);
        drawMotionGraphics(ctx, width, height, spec, time);
        drawVideoHeader(ctx, width, height, spec, time);

        const local = time - scene.start;
        const sceneLength = Math.max(0.1, scene.end - scene.start);
        const enter = easeOut(clamp(local / 0.45, 0, 1));
        const exit = clamp((sceneLength - local) / 0.35, 0, 1);
        const alpha = Math.min(enter, exit);
        const transition = spec.transition || "slide";
        const unit = Math.min(width, height);

        ctx.save();
        if (transition === "slide") {
            ctx.translate((1 - enter) * width * 0.12 - (1 - exit) * width * 0.08, 0);
            ctx.globalAlpha = alpha;
        } else if (transition === "zoom") {
            const scale = 0.94 + enter * 0.06;
            ctx.translate(width / 2, height / 2);
            ctx.scale(scale, scale);
            ctx.translate(-width / 2, -height / 2);
            ctx.globalAlpha = alpha;
        } else {
            ctx.globalAlpha = alpha;
        }

        const camera = cameraFor(spec, scene, local, sceneLength, width, height);
        ctx.translate(width / 2 + camera.x, height / 2 + camera.y);
        ctx.scale(camera.scale, camera.scale);
        ctx.translate(-width / 2, -height / 2);

        if (scene.index === 0) drawSceneOne(ctx, width, height, spec, scene, local, enter);
        else if (scene.index === 1) drawSceneTwo(ctx, width, height, spec, scene, local, enter);
        else if (scene.index === 2) drawSceneThree(ctx, width, height, spec, scene, local, enter);
        else if (scene.index === 3) drawSceneFour(ctx, width, height, spec, scene, local, enter);
        else drawSceneFive(ctx, width, height, spec, scene, local, enter);
        ctx.restore();

        drawVideoCaption(ctx, width, height, spec, scene, time);
        drawProgress(ctx, width, height, spec, time);

        ctx.fillStyle = hexToRgba(department.palette.ink, 0.35);
        ctx.font = "600 " + Math.round(unit * 0.016) + "px " + FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillText("GOLDEN DIGITAL · ADVERTISING STUDIO", width / 2, height - unit * 0.02);
    }

    global.GOLDEN_STUDIO_RENDER = {
        FONT: FONT,
        MAX_IMAGE_EDGE: MAX_IMAGE_EDGE,
        wrapText: wrapText,
        fitLines: fitLines,
        layoutBlock: layoutBlock,
        paintBlock: paintBlock,
        drawFitted: drawFitted,
        roundRectPath: roundRectPath,
        hexToRgba: hexToRgba,
        renderPoster: renderPoster,
        analyseImage: analyseImage,
        processImage: processImage,
        removeBackground: removeBackground,
        scenePlan: scenePlan,
        toSRT: toSRT,
        cameraFor: cameraFor,
        drawVideoFrame: drawVideoFrame
    };
})(typeof window !== "undefined" ? window : globalThis);
