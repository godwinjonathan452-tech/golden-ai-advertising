/*
 * GOLDEN DIGITAL — Advertising Studio application
 * Version 1.0 · Founder: Godwin Jonathan
 *
 * UI wiring, local image handling, downloads, video export, browser
 * narration, generated audio and on-device drafts. No server calls.
 */

(function () {
    "use strict";

    const DATA = window.GOLDEN_STUDIO_DATA;
    const COPY = window.GOLDEN_STUDIO_COPY;
    const RENDER = window.GOLDEN_STUDIO_RENDER;
    const U = DATA.utils;

    const DRAFT_KEY = "goldenStudioDraftV1";
    const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
    const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

    const $ = function (id) {
        return document.getElementById(id);
    };

    const els = {};

    const state = {
        departmentId: "fashion",
        formatId: "portrait",
        templateId: "spotlight",
        variation: 0,
        campaign: null,
        imageSource: null,
        image: null,
        processedKey: "",
        bgImage: null,
        brandLogo: null,
        musicFile: null,
        colorsTouched: false,
        scriptTouched: false,
        videoBlob: null,
        videoUrl: "",
        voices: [],
        busy: false
    };

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    }

    function setStatus(node, message, statusState) {
        if (!node) return;
        node.textContent = message;
        if (statusState) node.dataset.state = statusState;
        else delete node.dataset.state;
    }

    function setBusy(button, busy) {
        if (!button) return;
        button.classList.toggle("is-busy", busy);
        button.disabled = busy;
    }

    function readInputs() {
        return {
            departmentId: state.departmentId,
            productName: els.productName.value.trim(),
            brandName: els.brandName.value.trim(),
            category: els.productCategory.value.trim(),
            description: els.productDescription.value.trim(),
            benefit: els.productBenefit.value.trim(),
            audience: els.productAudience.value.trim(),
            price: U.formatPrice(els.productPrice.value, els.currencySelect.value),
            contact: els.productContact.value.trim(),
            website: els.productWebsite.value.trim(),
            tagline: els.brandTagline.value.trim()
        };
    }

    function currentCampaign() {
        return COPY.generateCampaign(readInputs(), { variation: state.variation });
    }

    function brandObject() {
        return {
            name: els.brandName.value.trim() || "GOLDEN DIGITAL",
            tagline: els.brandTagline.value.trim(),
            primary: els.brandPrimary.value,
            accent: els.brandAccent.value,
            logo: state.brandLogo
        };
    }

    function productObject() {
        return {
            name: els.productName.value.trim() || "Your product",
            category: els.productCategory.value.trim(),
            price: U.formatPrice(els.productPrice.value, els.currencySelect.value),
            contact: els.productContact.value.trim(),
            website: els.productWebsite.value.trim()
        };
    }

    function buildSpec(format) {
        const campaign = currentCampaign();
        return {
            format: format || DATA.formatById(state.formatId),
            template: state.templateId,
            department: DATA.departmentById(state.departmentId),
            campaign: campaign,
            brand: brandObject(),
            product: productObject(),
            image: state.image,
            bgImage: state.bgImage,
            background: els.backgroundSelect.value,
            solidColor: els.solidColor.value,
            productScale: Number(els.productScale.value) / 100
        };
    }

    function buildVideoSpec() {
        const campaign = currentCampaign();
        const videoFormat = DATA.videoFormatById(els.videoFormat.value);
        const spec = {
            videoFormat: videoFormat,
            format: videoFormat,
            duration: Number(els.videoDuration.value),
            transition: els.videoTransition.value,
            captions: els.captionsToggle.checked,
            department: DATA.departmentById(state.departmentId),
            campaign: campaign,
            brand: brandObject(),
            product: productObject(),
            image: state.image,
            background: els.backgroundSelect.value,
            solidColor: els.solidColor.value,
            productScale: Number(els.productScale.value) / 100
        };
        spec.scenes = RENDER.scenePlan(spec);
        return spec;
    }

    function schedulePreview() {
        window.clearTimeout(state.previewTimer);
        state.previewTimer = window.setTimeout(renderPreview, 110);
    }

    function refreshProcessedImage() {
        if (!state.imageSource) {
            state.image = null;
            state.processedKey = "";
            return;
        }
        const enhance = els.enhanceToggle.checked;
        const removeBackground = els.removeBg.checked;
        if (!enhance && !removeBackground) {
            state.image = state.imageSource;
            state.processedKey = "original";
            return;
        }
        const key = [
            enhance,
            removeBackground,
            els.brightness.value,
            els.contrast.value,
            els.saturation.value,
            els.tolerance.value,
            state.imageSource.naturalWidth || state.imageSource.width,
            state.imageSource.naturalHeight || state.imageSource.height
        ].join("|");
        if (key === state.processedKey && state.image) return;
        try {
            state.image = RENDER.processImage(state.imageSource, {
                removeBackground: removeBackground,
                tolerance: Number(els.tolerance.value),
                brightness: enhance ? Number(els.brightness.value) : 100,
                contrast: enhance ? Number(els.contrast.value) : 100,
                saturation: enhance ? Number(els.saturation.value) : 100
            });
            state.processedKey = key;
        } catch (error) {
            state.image = state.imageSource;
            state.processedKey = key;
            setStatus(els.studioStatus, "Image tools could not run on this photo; the original was used.", "warn");
        }
    }

    function renderPreview() {
        try {
            refreshProcessedImage();
            RENDER.renderPoster(els.posterCanvas, buildSpec());
            const format = DATA.formatById(state.formatId);
            els.previewMeta.textContent = format.label + " · " + format.ratio + " · " +
                format.width + "×" + format.height;
        } catch (error) {
            setStatus(els.studioStatus, "Preview could not be rendered: " + error.message, "error");
        }
    }

    function renderDepartments() {
        const grid = els.departmentGrid;
        grid.textContent = "";
        DATA.departments.forEach(function (department) {
            const card = el("button", "department-card");
            card.type = "button";
            card.dataset.department = department.id;
            card.setAttribute("aria-pressed", "false");
            card.appendChild(el("span", "department-icon", department.icon));
            card.appendChild(el("strong", "", department.name));
            card.appendChild(el("small", "", department.tagline));
            card.appendChild(el("span", "department-cta", "Open " + department.name + " studio →"));
            card.addEventListener("click", function () {
                selectDepartment(department.id, true);
            });
            grid.appendChild(card);
        });
    }

    function selectDepartment(id, scroll) {
        state.departmentId = id;
        const department = DATA.departmentById(id);
        els.departmentSelect.value = department.id;
        els.departmentHint.textContent = department.tagline + " Tone: " + department.tone + ".";
        Array.prototype.forEach.call(els.departmentGrid.children, function (card) {
            const active = card.dataset && card.dataset.department === id;
            card.classList.toggle("is-active", Boolean(active));
            card.setAttribute("aria-pressed", String(Boolean(active)));
        });
        if (!state.colorsTouched) {
            els.brandPrimary.value = department.palette.accent;
            els.brandAccent.value = department.palette.ink;
        }
        schedulePreview();
        updateSubtitleText();
        if (scroll) {
            els.workspace.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    function renderFormatGroup() {
        els.formatGroup.textContent = "";
        DATA.formats.forEach(function (format) {
            const label = el("label", "format-option");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = "posterFormat";
            input.value = format.id;
            input.id = "format-" + format.id;
            input.checked = format.id === state.formatId;
            const span = el("span", "", format.label);
            span.appendChild(el("small", "", format.ratio));
            label.appendChild(input);
            label.appendChild(span);
            input.addEventListener("change", function () {
                state.formatId = format.id;
                renderPreview();
                updateSubtitleText();
            });
            els.formatGroup.appendChild(label);
        });
    }

    function populateSelects() {
        DATA.departments.forEach(function (department) {
            const option = document.createElement("option");
            option.value = department.id;
            option.textContent = department.name;
            els.departmentSelect.appendChild(option);
        });

        DATA.templates.forEach(function (template) {
            const option = document.createElement("option");
            option.value = template.id;
            option.textContent = template.name + " — " + template.description;
            els.templateSelect.appendChild(option);
        });

        DATA.currencies.forEach(function (currency) {
            [els.currencySelect, els.planCurrency].forEach(function (select) {
                const option = document.createElement("option");
                option.value = currency.code;
                option.textContent = currency.code + " · " + currency.name;
                select.appendChild(option);
            });
        });

        DATA.videoFormats.forEach(function (format) {
            const option = document.createElement("option");
            option.value = format.id;
            option.textContent = format.label + " — " + format.use;
            els.videoFormat.appendChild(option);
        });

        DATA.languages.forEach(function (language) {
            const option = document.createElement("option");
            option.value = language.code;
            option.textContent = language.name;
            els.voiceLanguage.appendChild(option);
        });

        els.departmentSelect.value = state.departmentId;
        els.templateSelect.value = state.templateId;
        els.currencySelect.value = "NGN";
        els.planCurrency.value = "NGN";
        els.videoFormat.value = "vertical";
        els.voiceLanguage.value = "en-US";
    }

    function updateSliderLabels() {
        els.brightnessValue.textContent = els.brightness.value + "%";
        els.contrastValue.textContent = els.contrast.value + "%";
        els.saturationValue.textContent = els.saturation.value + "%";
        els.toleranceValue.textContent = els.tolerance.value;
        els.productScaleValue.textContent = els.productScale.value + "%";
        els.videoDurationValue.textContent = els.videoDuration.value;
        els.musicVolumeValue.textContent = els.musicVolume.value;
        els.voiceRateValue.textContent = Number(els.voiceRate.value).toFixed(2) + "×";
        els.voicePitchValue.textContent = Number(els.voicePitch.value).toFixed(2);
        els.voiceVolumeValue.textContent = Math.round(Number(els.voiceVolume.value) * 100) + "%";
    }

    function updateDownloadState() {
        const hasName = els.productName.value.trim().length > 0;
        ["downloadPoster", "downloadCopy", "downloadJson", "downloadSrt", "createVideoBtn", "analyseBtn"].forEach(function (id) {
            if (els[id]) els[id].disabled = !hasName;
        });
        if (!state.videoBlob && els.downloadVideo) els.downloadVideo.disabled = true;
        if (els.downloadVideoSrt) els.downloadVideoSrt.disabled = !hasName;
    }

    function fillOutput(campaign) {
        els.outputHeadline.textContent = campaign.headline;
        els.outputSubheadline.textContent = campaign.subheadline;
        els.outputDescription.textContent = campaign.description;
        els.outputCta.textContent = campaign.cta;
        els.outputHashtags.textContent = campaign.hashtags.join(" ");
        els.outputScript.textContent = campaign.script;
        els.outputReadTime.textContent = "Approximate narration length: " + campaign.readSeconds + " seconds.";

        els.outputStoryboard.textContent = "";
        campaign.storyboard.forEach(function (scene) {
            const item = el("li");
            item.appendChild(el("b", "", scene.title));
            item.appendChild(document.createTextNode(scene.visual + " On screen: " + scene.onScreen));
            els.outputStoryboard.appendChild(item);
        });

        els.outputCompliance.textContent = "";
        campaign.compliance.forEach(function (note) {
            els.outputCompliance.appendChild(el("li", "", note));
        });

        els.outputClaims.textContent = "";
        if (campaign.claimWarnings.length) {
            campaign.claimWarnings.forEach(function (warning) {
                els.outputClaims.appendChild(el("li", "", warning.term + " — " + warning.advice));
            });
        } else {
            els.outputClaims.appendChild(el("li", "", "No absolute claim patterns found. Manual review is still required."));
        }

        if (!state.scriptTouched) {
            els.narrationText.value = campaign.script;
        }
    }

    function generate(showStatus) {
        const name = els.productName.value.trim();
        if (!name) {
            setStatus(els.studioStatus, "Add a product or business name before generating.", "error");
            els.productName.focus();
            return false;
        }
        state.campaign = currentCampaign();
        fillOutput(state.campaign);
        renderPreview();
        renderVariations();
        updateSubtitleText();
        updateDownloadState();
        if (showStatus !== false) {
            const warning = state.campaign.claimWarnings.length
                ? " Review the claim warnings before publishing."
                : "";
            setStatus(els.studioStatus, "Advertisement generated. Download the poster or compare the variations." + warning, "ok");
        }
        return true;
    }

    function variationSpec(format, variation) {
        const spec = buildSpec(format);
        spec.template = variation.templateId;
        spec.campaign = variation.campaign;
        return spec;
    }

    function renderVariations() {
        const base = DATA.formatById(state.formatId);
        const width = 300;
        const height = Math.round(width * base.height / base.width);
        const thumbFormat = {
            id: base.id,
            label: base.label,
            ratio: base.ratio,
            width: width,
            height: height
        };
        const variations = COPY.generateVariations(readInputs(), 4);
        els.variationsGrid.textContent = "";

        variations.forEach(function (variation, index) {
            const card = el("button", "variation-card");
            card.type = "button";
            card.dataset.index = String(index);
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            canvas.setAttribute("aria-label", variation.label + " variation preview");
            try {
                RENDER.renderPoster(canvas, variationSpec(thumbFormat, variation));
            } catch (error) {
                canvas.setAttribute("aria-label", "Variation preview unavailable");
            }
            card.appendChild(canvas);
            card.appendChild(el("strong", "", variation.label));
            card.appendChild(el("small", "", variation.headline));
            card.addEventListener("click", function () {
                state.variation = index;
                state.templateId = variation.templateId;
                state.campaign = variation.campaign;
                els.templateSelect.value = variation.templateId;
                fillOutput(variation.campaign);
                renderPreview();
                Array.prototype.forEach.call(els.variationsGrid.children, function (node) {
                    node.classList.toggle("is-active", node === card);
                });
                setStatus(els.studioStatus, variation.label + " variation applied.", "ok");
            });
            els.variationsGrid.appendChild(card);
        });
    }

    function renderPlans() {
        els.plansGrid.textContent = "";
        DATA.plans.forEach(function (plan) {
            const card = el("article", "plan-card" + (plan.status === "ACTIVE IN THIS BUILD" ? " is-active" : ""));
            card.appendChild(el("h3", "", plan.name));
            card.appendChild(el("p", "plan-price", plan.price));
            card.appendChild(el("span", "plan-status", plan.status));
            const list = el("ul");
            plan.features.forEach(function (feature) {
                list.appendChild(el("li", "", feature));
            });
            card.appendChild(list);
            card.appendChild(el("p", "micro-note", plan.note));
            els.plansGrid.appendChild(card);
        });
    }

    function renderDirector(result) {
        const container = els.directorResults;
        container.textContent = "";

        function block(title, contentBuilder) {
            const section = el("div", "director-block");
            section.appendChild(el("h3", "", title));
            contentBuilder(section);
            container.appendChild(section);
        }

        block("Product summary", function (section) {
            section.appendChild(el("p", "", result.summary));
            section.appendChild(el("p", "micro-note", "Department: " + result.departmentName + " · Analysis is rule-based."));
        });

        block("Product benefits", function (section) {
            const list = el("ul");
            result.benefits.forEach(function (benefit) {
                list.appendChild(el("li", "", benefit));
            });
            section.appendChild(list);
        });

        block("Recommended audience", function (section) {
            section.appendChild(el("p", "", result.audience));
            const list = el("ul");
            result.audienceNotes.forEach(function (note) {
                list.appendChild(el("li", "", U.capitalise(note) + "."));
            });
            section.appendChild(list);
        });

        block("Advertising styles", function (section) {
            const list = el("ul");
            result.styles.forEach(function (style) {
                list.appendChild(el("li", "", style));
            });
            section.appendChild(list);
        });

        block("Production notes", function (section) {
            const list = el("ul");
            result.productionNotes.forEach(function (note) {
                list.appendChild(el("li", "", note));
            });
            section.appendChild(list);
            if (result.imageStats && result.imageStats.dominant.length) {
                const row = el("p");
                result.imageStats.dominant.forEach(function (colour) {
                    const swatch = el("span", "director-swatch");
                    swatch.style.backgroundColor = colour.hex;
                    swatch.setAttribute("title", colour.hex);
                    row.appendChild(swatch);
                    row.appendChild(document.createTextNode(colour.hex + " "));
                });
                section.appendChild(row);
            }
        });

        block("Marketing strategy", function (section) {
            const list = el("ol");
            result.strategy.forEach(function (step) {
                list.appendChild(el("li", "", step));
            });
            section.appendChild(list);
        });

        block("Campaign concepts", function (section) {
            result.concepts.forEach(function (concept) {
                const item = el("div");
                item.appendChild(el("p", "", concept.title + " — " + concept.idea));
                item.appendChild(el("p", "micro-note", "Visual: " + concept.visual + " Copy: " + concept.copy));
                section.appendChild(item);
            });
        });

        block("Headline options", function (section) {
            const list = el("ul");
            result.headlines.forEach(function (headline) {
                list.appendChild(el("li", "", headline));
            });
            section.appendChild(list);
        });

        block("Commercial script", function (section) {
            section.appendChild(el("p", "", result.script));
            const copy = el("button", "copy-button", "Copy script");
            copy.type = "button";
            copy.addEventListener("click", function () {
                copyText(result.script, copy);
            });
            section.appendChild(copy);
        });

        block("Recommended calls to action", function (section) {
            const list = el("ul");
            result.ctas.forEach(function (cta) {
                list.appendChild(el("li", "", cta + (cta === result.recommendedCta ? "  ← recommended" : "")));
            });
            section.appendChild(list);
        });

        block("Alternative campaigns", function (section) {
            result.alternatives.forEach(function (alternative) {
                section.appendChild(el("p", "", alternative.angle + ": " + alternative.headline + " " + alternative.when));
            });
        });

        block("Compliance and claims", function (section) {
            const list = el("ul", "compliance-list");
            result.compliance.forEach(function (note) {
                list.appendChild(el("li", "", note));
            });
            section.appendChild(list);
            if (result.claimWarnings.length) {
                const warnings = el("ul", "warning-list");
                result.claimWarnings.forEach(function (warning) {
                    warnings.appendChild(el("li", "", warning.term + " — " + warning.advice));
                });
                section.appendChild(warnings);
            } else {
                section.appendChild(el("p", "micro-note", "No absolute claim patterns found in the supplied text."));
            }
        });
    }

    function copyText(text, button) {
        const finish = function (ok) {
            if (!button) return;
            button.textContent = ok ? "Copied" : "Select and copy";
            window.setTimeout(function () {
                button.textContent = "Copy";
            }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
                finish(true);
            }).catch(function () {
                finish(false);
            });
        } else {
            finish(false);
        }
    }

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 5000);
    }

    function dataUrlToBlob(dataUrl) {
        const parts = dataUrl.split(",");
        const mime = /data:([^;]+)/.exec(parts[0]);
        const binary = atob(parts[1]);
        const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) {
            bytes[index] = binary.charCodeAt(index);
        }
        return new Blob([bytes], { type: mime ? mime[1] : "application/octet-stream" });
    }

    function fileBase() {
        return U.slugify(els.productName.value.trim() || "golden-advertisement") + "-" +
            state.departmentId + "-" + state.formatId;
    }

    function downloadPoster() {
        if (!els.productName.value.trim()) {
            setStatus(els.downloadStatus, "Add a product name first.", "error");
            return;
        }
        renderPreview();
        const filename = fileBase() + ".png";
        const done = function (blob) {
            if (blob) {
                downloadBlob(blob, filename);
                setStatus(els.downloadStatus, "Poster downloaded as " + filename + ".", "ok");
            } else {
                setStatus(els.downloadStatus, "The browser could not export this poster.", "error");
            }
        };
        try {
            if (els.posterCanvas.toBlob) {
                els.posterCanvas.toBlob(done, "image/png");
            } else {
                done(dataUrlToBlob(els.posterCanvas.toDataURL("image/png")));
            }
        } catch (error) {
            setStatus(els.downloadStatus, "Poster export failed: " + error.message, "error");
        }
    }

    function buildCopyText(campaign) {
        return [
            "GOLDEN DIGITAL — ADVERTISING CAMPAIGN",
            "Department: " + campaign.departmentName,
            "Product: " + campaign.productName,
            "Brand: " + campaign.brandName,
            "",
            "HEADLINE",
            campaign.headline,
            "",
            "SUBHEADLINE",
            campaign.subheadline,
            "",
            "DESCRIPTION",
            campaign.description,
            "",
            "CALL TO ACTION",
            campaign.cta,
            "",
            "HASHTAGS",
            campaign.hashtags.join(" "),
            "",
            "COMMERCIAL SCRIPT",
            campaign.script,
            "",
            "STORYBOARD",
            campaign.storyboard.map(function (scene, index) {
                return (index + 1) + ". " + scene.title + " — " + scene.visual + " On screen: " + scene.onScreen;
            }).join("\n"),
            "",
            "COMPLIANCE NOTES",
            campaign.compliance.map(function (note) { return "- " + note; }).join("\n"),
            "",
            campaign.claimWarnings.length
                ? "CLAIM WARNINGS\n" + campaign.claimWarnings.map(function (warning) {
                    return "- " + warning.term + ": " + warning.advice;
                }).join("\n")
                : "No absolute claim patterns were detected. Manual review is still required.",
            "",
            "Generated by the rule-based GOLDEN Advertising Studio. Review before publishing."
        ].join("\n");
    }

    function downloadCopy() {
        if (!els.productName.value.trim()) return;
        const campaign = currentCampaign();
        downloadBlob(new Blob([buildCopyText(campaign)], { type: "text/plain;charset=utf-8" }), fileBase() + "-copy.txt");
        setStatus(els.downloadStatus, "Advertising copy downloaded.", "ok");
    }

    function downloadJson() {
        if (!els.productName.value.trim()) return;
        const campaign = currentCampaign();
        const payload = {
            studio: "GOLDEN AI Advertising Studio",
            version: DATA.version,
            generatedAt: new Date().toISOString(),
            department: campaign.departmentName,
            format: DATA.formatById(state.formatId),
            template: DATA.templateById(state.templateId),
            inputs: readInputs(),
            campaign: campaign,
            compliance: campaign.compliance,
            claimWarnings: campaign.claimWarnings,
            note: "Generated by a rule-based engine. No AI service was called."
        };
        downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), fileBase() + "-campaign.json");
        setStatus(els.downloadStatus, "Campaign file downloaded.", "ok");
    }

    function downloadSrt() {
        if (!els.productName.value.trim()) return;
        const spec = buildVideoSpec();
        downloadBlob(new Blob([RENDER.toSRT(spec.scenes)], { type: "text/plain;charset=utf-8" }), fileBase() + "-subtitles.srt");
        setStatus(els.downloadStatus, "Subtitle file downloaded.", "ok");
    }

    function updateSubtitleText() {
        try {
            const spec = buildVideoSpec();
            els.subtitleText.value = RENDER.toSRT(spec.scenes);
        } catch (error) {
            els.subtitleText.value = "";
        }
    }

    function loadImageFile(file, onLoad, label) {
        if (!file) return;
        if (!/^image\//.test(file.type)) {
            setStatus(els.studioStatus, label + " must be an image file.", "error");
            return;
        }
        if (file.size > MAX_IMAGE_BYTES) {
            setStatus(els.studioStatus, label + " is larger than 12 MB. Use a smaller image.", "error");
            return;
        }
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = function () {
            URL.revokeObjectURL(url);
            onLoad(image, file);
        };
        image.onerror = function () {
            URL.revokeObjectURL(url);
            setStatus(els.studioStatus, "That image could not be loaded. Try a different file.", "error");
        };
        image.src = url;
    }

    function updatePhotoPreview(file) {
        if (!file) {
            els.photoPreviewWrap.hidden = true;
            els.photoPreview.removeAttribute("src");
            els.photoName.textContent = "No photo selected";
            return;
        }
        const url = URL.createObjectURL(file);
        els.photoPreview.src = url;
        els.photoPreview.onload = function () {
            URL.revokeObjectURL(url);
        };
        els.photoName.textContent = file.name + " · " + Math.round(file.size / 1024) + " KB";
        els.photoPreviewWrap.hidden = false;
    }

    function clearPhoto() {
        state.imageSource = null;
        state.image = null;
        state.processedKey = "";
        els.productPhoto.value = "";
        updatePhotoPreview(null);
        schedulePreview();
    }

    function populateVoices() {
        const synth = window.speechSynthesis;
        if (!synth || typeof window.SpeechSynthesisUtterance === "undefined") {
            els.voiceSelect.textContent = "";
            const option = document.createElement("option");
            option.textContent = "Browser narration is not supported on this device";
            els.voiceSelect.appendChild(option);
            els.speakBtn.disabled = true;
            setStatus(els.voiceStatus, "This browser does not provide speech synthesis. Subtitle files still work.", "warn");
            return;
        }

        state.voices = synth.getVoices() || [];
        const language = els.voiceLanguage.value || "en-US";
        const prefix = language.split("-")[0].toLowerCase();
        const matching = state.voices.filter(function (voice) {
            return voice.lang.toLowerCase().indexOf(prefix) === 0;
        });
        const list = matching.length ? matching : state.voices;

        els.voiceSelect.textContent = "";
        if (!list.length) {
            const option = document.createElement("option");
            option.textContent = "No installed voices found";
            els.voiceSelect.appendChild(option);
            els.voiceHint.textContent = "Your browser reported no installed voices. Try another browser or device.";
            return;
        }

        list.forEach(function (voice) {
            const option = document.createElement("option");
            option.value = voice.voiceURI;
            option.textContent = voice.name + " (" + voice.lang + ")" + (voice.default ? " · default" : "");
            els.voiceSelect.appendChild(option);
        });

        els.voiceHint.textContent = matching.length
            ? matching.length + " voice(s) installed for this language."
            : "No installed voice matches this language; showing every available voice.";
    }

    function speakNarration() {
        const synth = window.speechSynthesis;
        if (!synth || typeof window.SpeechSynthesisUtterance === "undefined") {
            setStatus(els.voiceStatus, "Speech synthesis is not available in this browser.", "error");
            return;
        }
        const text = els.narrationText.value.trim() || currentCampaign().script;
        if (!text) {
            setStatus(els.voiceStatus, "Write or generate a narration script first.", "error");
            return;
        }
        synth.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voice = state.voices.find(function (item) {
            return item.voiceURI === els.voiceSelect.value;
        });
        if (voice) utterance.voice = voice;
        utterance.lang = voice ? voice.lang : els.voiceLanguage.value;
        utterance.rate = Number(els.voiceRate.value);
        utterance.pitch = Number(els.voicePitch.value);
        utterance.volume = Number(els.voiceVolume.value);
        utterance.onstart = function () {
            setStatus(els.voiceStatus, "Narration preview is playing on this device.", "ok");
        };
        utterance.onend = function () {
            setStatus(els.voiceStatus, "Narration preview finished. It is not embedded in the video export.", "");
        };
        utterance.onerror = function () {
            setStatus(els.voiceStatus, "The browser could not play this voice. Try another installed voice.", "warn");
        };
        synth.speak(utterance);
    }

    function stopNarration() {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        setStatus(els.voiceStatus, "Narration stopped.", "");
    }

    function makeToneBed(audioContext, destination, volume) {
        const master = audioContext.createGain();
        master.gain.value = Math.max(0.02, Math.min(1, volume)) * 0.22;
        master.connect(destination);

        const filter = audioContext.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1500;
        filter.Q.value = 0.6;
        filter.connect(master);

        const notes = [130.81, 196.0, 261.63, 329.63];
        const oscillators = notes.map(function (frequency, index) {
            const oscillator = audioContext.createOscillator();
            oscillator.type = index % 2 === 0 ? "sine" : "triangle";
            oscillator.frequency.value = frequency;
            oscillator.detune.value = (index - 1.5) * 4;
            const gain = audioContext.createGain();
            gain.gain.value = index === 0 ? 0.32 : 0.16;
            oscillator.connect(gain);
            gain.connect(filter);
            oscillator.start();
            return oscillator;
        });

        const lfo = audioContext.createOscillator();
        lfo.frequency.value = 0.08;
        const lfoGain = audioContext.createGain();
        lfoGain.gain.value = 420;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();

        return {
            stop: function () {
                oscillators.forEach(function (oscillator) {
                    try { oscillator.stop(); } catch (error) { /* already stopped */ }
                });
                try { lfo.stop(); } catch (error) { /* already stopped */ }
                try { master.disconnect(); } catch (error) { /* already disconnected */ }
            }
        };
    }

    function playWhoosh(audioContext, destination, when, volume) {
        const duration = 0.3;
        const sampleRate = audioContext.sampleRate;
        const buffer = audioContext.createBuffer(1, Math.ceil(sampleRate * duration), sampleRate);
        const data = buffer.getChannelData(0);
        for (let index = 0; index < data.length; index += 1) {
            const progress = index / data.length;
            data[index] = (Math.random() * 2 - 1) * Math.pow(1 - progress, 2);
        }
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        const filter = audioContext.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 850;
        filter.Q.value = 0.8;
        const gain = audioContext.createGain();
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.linearRampToValueAtTime(0.22 * Math.max(0.05, volume), when + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(destination);
        source.start(when);
        source.stop(when + duration + 0.02);
    }

    function makeUploadedMusic(audioContext, destination, file, volume) {
        const url = URL.createObjectURL(file);
        const audio = new Audio(url);
        audio.loop = true;
        audio.volume = Math.max(0, Math.min(1, volume));
        const source = audioContext.createMediaElementSource(audio);
        const gain = audioContext.createGain();
        gain.gain.value = 1;
        source.connect(gain);
        gain.connect(destination);
        const playing = audio.play();
        if (playing && playing.catch) {
            playing.catch(function () {
                setStatus(els.videoStatus, "The uploaded music could not start; the video will use the generated tone bed.", "warn");
            });
        }
        return {
            stop: function () {
                audio.pause();
                audio.removeAttribute("src");
                URL.revokeObjectURL(url);
                try { source.disconnect(); } catch (error) { /* already disconnected */ }
                try { gain.disconnect(); } catch (error) { /* already disconnected */ }
            }
        };
    }

    async function createVideo() {
        if (!els.productName.value.trim()) {
            setStatus(els.videoStatus, "Add a product name in the workspace first.", "error");
            return;
        }
        if (!window.MediaRecorder || !els.videoCanvas.captureStream) {
            setStatus(els.videoStatus, "This browser cannot record canvas video. Try an updated Chrome, Edge or Firefox. The poster download still works.", "error");
            return;
        }

        const mimeTypes = [
            "video/webm;codecs=vp9,opus",
            "video/webm;codecs=vp8,opus",
            "video/webm;codecs=vp9",
            "video/webm;codecs=vp8",
            "video/webm"
        ];
        const mimeType = mimeTypes.find(function (type) {
            return MediaRecorder.isTypeSupported(type);
        });
        if (!mimeType) {
            setStatus(els.videoStatus, "WebM video export is not supported by this browser. Use the poster download instead.", "error");
            return;
        }

        setBusy(els.createVideoBtn, true);
        setStatus(els.videoStatus, "Rendering your video advertisement…", "warn");
        if (els.videoUrl) {
            URL.revokeObjectURL(els.videoUrl);
            els.videoUrl = "";
        }
        state.videoBlob = null;
        els.downloadVideo.disabled = true;
        els.videoPreview.hidden = true;
        els.videoPreview.removeAttribute("src");
        els.videoCanvas.hidden = false;

        const spec = buildVideoSpec();
        const duration = spec.duration;
        els.videoCanvas.width = spec.videoFormat.width;
        els.videoCanvas.height = spec.videoFormat.height;
        const ctx = els.videoCanvas.getContext("2d");
        if (!ctx) {
            setBusy(els.createVideoBtn, false);
            setStatus(els.videoStatus, "Canvas rendering is unavailable in this browser.", "error");
            return;
        }

        RENDER.drawVideoFrame(ctx, spec, 0);

        let audioContext = null;
        let music = null;
        let audioDestination = null;
        const volume = Number(els.musicVolume.value) / 100;

        if (els.musicToggle.checked || els.sfxToggle.checked || state.musicFile) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                try {
                    audioContext = new AudioContextClass();
                    await audioContext.resume();
                    audioDestination = audioContext.createMediaStreamDestination();
                    if (state.musicFile) {
                        music = makeUploadedMusic(audioContext, audioDestination, state.musicFile, volume);
                    } else if (els.musicToggle.checked) {
                        music = makeToneBed(audioContext, audioDestination, volume);
                    }
                    if (els.sfxToggle.checked) {
                        spec.scenes.slice(1).forEach(function (scene) {
                            playWhoosh(audioContext, audioDestination, audioContext.currentTime + scene.start, 0.7);
                        });
                    }
                } catch (error) {
                    setStatus(els.videoStatus, "Audio could not start; rendering a silent video instead.", "warn");
                    audioDestination = null;
                }
            }
        }

        const canvasStream = els.videoCanvas.captureStream(30);
        const tracks = canvasStream.getVideoTracks().slice();
        if (audioDestination) {
            audioDestination.stream.getAudioTracks().forEach(function (track) {
                tracks.push(track);
            });
        }
        const stream = new MediaStream(tracks);
        const chunks = [];
        let recorder;

        try {
            recorder = new MediaRecorder(stream, { mimeType: mimeType });
        } catch (error) {
            stream.getTracks().forEach(function (track) { track.stop(); });
            if (audioContext) audioContext.close();
            setBusy(els.createVideoBtn, false);
            setStatus(els.videoStatus, "The recorder could not start: " + error.message, "error");
            return;
        }

        recorder.ondataavailable = function (event) {
            if (event.data && event.data.size > 0) chunks.push(event.data);
        };

        recorder.onerror = function () {
            stream.getTracks().forEach(function (track) { track.stop(); });
            if (music) music.stop();
            if (audioContext) audioContext.close();
            setBusy(els.createVideoBtn, false);
            setStatus(els.videoStatus, "Recording failed. Try a shorter video or another browser.", "error");
        };

        recorder.onstop = function () {
            stream.getTracks().forEach(function (track) { track.stop(); });
            if (music) music.stop();
            if (audioContext) {
                audioContext.close().catch(function () { /* ignore */ });
            }

            const blob = new Blob(chunks, { type: mimeType.split(";")[0] });
            state.videoBlob = blob;
            state.videoUrl = URL.createObjectURL(blob);
            els.videoPreview.src = state.videoUrl;
            els.videoPreview.hidden = false;
            els.videoCanvas.hidden = true;
            els.downloadVideo.disabled = false;
            els.downloadVideoSrt.disabled = false;
            setBusy(els.createVideoBtn, false);
            setStatus(els.videoStatus, "Video advertisement ready. Preview it above or download the WebM file.", "ok");
            updateSubtitleText();
        };

        const start = performance.now();
        let stopped = false;
        const stop = function () {
            if (stopped) return;
            stopped = true;
            if (recorder.state === "recording") recorder.stop();
        };

        function frame(now) {
            const elapsed = (now - start) / 1000;
            RENDER.drawVideoFrame(ctx, spec, Math.min(elapsed, duration));
            if (elapsed < duration && recorder.state === "recording") {
                requestAnimationFrame(frame);
            }
        }

        recorder.start(250);
        requestAnimationFrame(frame);
        window.setTimeout(stop, duration * 1000 + 250);
    }

    function downloadVideo() {
        if (!state.videoBlob) {
            setStatus(els.videoStatus, "Create a video first.", "error");
            return;
        }
        downloadBlob(state.videoBlob, fileBase() + "-" + els.videoFormat.value + ".webm");
        setStatus(els.videoStatus, "Video downloaded as a WebM file.", "ok");
    }

    function downloadVideoSrt() {
        if (!els.productName.value.trim()) return;
        const spec = buildVideoSpec();
        downloadBlob(new Blob([RENDER.toSRT(spec.scenes)], { type: "text/plain;charset=utf-8" }), fileBase() + "-video-subtitles.srt");
        setStatus(els.videoStatus, "Video subtitles downloaded.", "ok");
    }

    function draftPayload() {
        return {
            version: 1,
            savedAt: new Date().toISOString(),
            departmentId: state.departmentId,
            formatId: state.formatId,
            templateId: state.templateId,
            currency: els.currencySelect.value,
            inputs: {
                productName: els.productName.value,
                productCategory: els.productCategory.value,
                productPrice: els.productPrice.value,
                productBenefit: els.productBenefit.value,
                productAudience: els.productAudience.value,
                productDescription: els.productDescription.value,
                productContact: els.productContact.value,
                productWebsite: els.productWebsite.value
            },
            brand: {
                name: els.brandName.value,
                tagline: els.brandTagline.value,
                primary: els.brandPrimary.value,
                accent: els.brandAccent.value
            },
            imageTools: {
                enhance: els.enhanceToggle.checked,
                brightness: els.brightness.value,
                contrast: els.contrast.value,
                saturation: els.saturation.value,
                removeBackground: els.removeBg.checked,
                tolerance: els.tolerance.value,
                background: els.backgroundSelect.value,
                solidColor: els.solidColor.value,
                productScale: els.productScale.value
            },
            video: {
                format: els.videoFormat.value,
                duration: els.videoDuration.value,
                transition: els.videoTransition.value,
                captions: els.captionsToggle.checked,
                music: els.musicToggle.checked,
                sfx: els.sfxToggle.checked,
                volume: els.musicVolume.value
            }
        };
    }

    function saveDraft() {
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(draftPayload()));
            setStatus(els.downloadStatus, "Draft saved in this browser. Photos are not included.", "ok");
            els.restoreDraft.textContent = "Restore saved draft";
        } catch (error) {
            setStatus(els.downloadStatus, "This browser blocked local storage, so the draft could not be saved.", "warn");
        }
    }

    function applyDraft(draft) {
        if (!draft || draft.version !== 1) return false;
        state.departmentId = DATA.departmentById(draft.departmentId).id;
        state.formatId = DATA.formatById(draft.formatId).id;
        state.templateId = DATA.templateById(draft.templateId).id;
        els.departmentSelect.value = state.departmentId;
        els.templateSelect.value = state.templateId;
        els.currencySelect.value = draft.currency || "NGN";
        els.formatGroup.querySelectorAll("input").forEach(function (input) {
            input.checked = input.value === state.formatId;
        });

        Object.keys(draft.inputs || {}).forEach(function (key) {
            if (els[key]) els[key].value = draft.inputs[key];
        });
        Object.keys(draft.brand || {}).forEach(function (key) {
            const map = { name: "brandName", tagline: "brandTagline", primary: "brandPrimary", accent: "brandAccent" };
            if (map[key] && els[map[key]]) els[map[key]].value = draft.brand[key];
        });
        const tools = draft.imageTools || {};
        els.enhanceToggle.checked = Boolean(tools.enhance);
        if (tools.brightness) els.brightness.value = tools.brightness;
        if (tools.contrast) els.contrast.value = tools.contrast;
        if (tools.saturation) els.saturation.value = tools.saturation;
        els.removeBg.checked = Boolean(tools.removeBackground);
        if (tools.tolerance) els.tolerance.value = tools.tolerance;
        if (tools.background) els.backgroundSelect.value = tools.background;
        if (tools.solidColor) els.solidColor.value = tools.solidColor;
        if (tools.productScale) els.productScale.value = tools.productScale;

        const video = draft.video || {};
        if (video.format) els.videoFormat.value = video.format;
        if (video.duration) els.videoDuration.value = video.duration;
        if (video.transition) els.videoTransition.value = video.transition;
        if (typeof video.captions === "boolean") els.captionsToggle.checked = video.captions;
        if (typeof video.music === "boolean") els.musicToggle.checked = video.music;
        if (typeof video.sfx === "boolean") els.sfxToggle.checked = video.sfx;
        if (video.volume) els.musicVolume.value = video.volume;

        state.colorsTouched = true;
        state.variation = 0;
        selectDepartment(state.departmentId, false);
        updateSliderLabels();
        updateDownloadState();
        updateSubtitleText();
        renderPreview();
        return true;
    }

    function restoreDraft() {
        try {
            const raw = localStorage.getItem(DRAFT_KEY);
            if (!raw) {
                setStatus(els.downloadStatus, "No saved draft was found in this browser.", "warn");
                return;
            }
            const draft = JSON.parse(raw);
            if (!applyDraft(draft)) {
                setStatus(els.downloadStatus, "The saved draft could not be read.", "error");
                return;
            }
            setStatus(els.downloadStatus, "Draft restored. Photos are not saved, so add your product photo again.", "ok");
        } catch (error) {
            setStatus(els.downloadStatus, "The saved draft is damaged and could not be restored.", "error");
        }
    }

    function clearDraft() {
        try {
            localStorage.removeItem(DRAFT_KEY);
            setStatus(els.downloadStatus, "Saved draft deleted from this browser.", "ok");
        } catch (error) {
            setStatus(els.downloadStatus, "This browser blocked local storage.", "warn");
        }
    }

    function resetWorkspace() {
        if (!window.confirm("Reset the workspace? Unsaved changes and photos will be cleared.")) return;
        els.studioForm.reset();
        state.departmentId = "fashion";
        state.formatId = "portrait";
        state.templateId = "spotlight";
        state.variation = 0;
        state.campaign = null;
        state.imageSource = null;
        state.image = null;
        state.processedKey = "";
        state.bgImage = null;
        state.brandLogo = null;
        state.musicFile = null;
        state.colorsTouched = false;
        state.scriptTouched = false;
        state.videoBlob = null;
        els.departmentSelect.value = "fashion";
        els.templateSelect.value = "spotlight";
        els.currencySelect.value = "NGN";
        els.videoFormat.value = "vertical";
        els.voiceLanguage.value = "en-US";
        els.backgroundSelect.value = "gradient";
        els.brandPrimary.value = DATA.departmentById("fashion").palette.accent;
        els.brandAccent.value = DATA.departmentById("fashion").palette.ink;
        updatePhotoPreview(null);
        els.musicFileName.textContent = "No music uploaded. The generated tone bed will be used.";
        els.musicFile.value = "";
        els.photoPreviewWrap.hidden = true;
        renderFormatGroup();
        selectDepartment("fashion", false);
        updateSliderLabels();
        updateDownloadState();
        updateSubtitleText();
        renderPreview();
        els.outputHeadline.textContent = "Your headline will appear here.";
        els.outputSubheadline.textContent = "Your subheadline will appear here.";
        els.outputDescription.textContent = "Your product description will appear here.";
        els.outputCta.textContent = "Your call to action will appear here.";
        els.outputHashtags.textContent = "#GOLDENDIGITAL";
        els.outputScript.textContent = "Your commercial script will appear here.";
        els.outputReadTime.textContent = "";
        els.outputStoryboard.textContent = "";
        els.outputStoryboard.appendChild(el("li", "", "Generate an advertisement to see the scene plan."));
        els.outputCompliance.textContent = "";
        els.outputCompliance.appendChild(el("li", "", "Department guidance will appear here."));
        els.outputClaims.textContent = "";
        els.outputClaims.appendChild(el("li", "", "No claims have been checked yet."));
        els.variationsGrid.textContent = "";
        els.variationsGrid.appendChild(el("p", "notice", "Generate an advertisement, then create variations to compare angles and templates."));
        els.narrationText.value = "";
        els.directorResults.textContent = "";
        els.directorResults.appendChild(el("p", "notice", "Your creative direction will appear here after analysis."));
        els.videoPreview.hidden = true;
        els.videoCanvas.hidden = false;
        els.downloadVideo.disabled = true;
        els.downloadVideoSrt.disabled = true;
        els.downloadStatus.textContent = "";
        setStatus(els.studioStatus, "Workspace reset. Add your product details to begin.", "");
    }

    function analyse() {
        if (!els.productName.value.trim()) {
            setStatus(els.directorStatus, "Add a product name in the workspace first.", "error");
            return;
        }
        setBusy(els.analyseBtn, true);
        setStatus(els.directorStatus, "Analysing the product information…", "warn");
        window.setTimeout(function () {
            try {
                let imageStats = null;
                if (state.imageSource) {
                    try {
                        imageStats = RENDER.analyseImage(state.imageSource);
                    } catch (error) {
                        imageStats = null;
                    }
                }
                const result = COPY.analyseProduct(readInputs(), imageStats);
                renderDirector(result);
                setStatus(els.directorStatus, "Creative direction ready. Rule-based analysis, no AI service called.", "ok");
            } catch (error) {
                setStatus(els.directorStatus, "Analysis failed: " + error.message, "error");
            } finally {
                setBusy(els.analyseBtn, false);
            }
        }, 60);
    }

    function updateVideoMeta() {
        const format = DATA.videoFormatById(els.videoFormat.value);
        els.videoMeta.textContent = format.label + " · " + format.width + "×" + format.height;
        els.videoCanvas.width = format.width;
        els.videoCanvas.height = format.height;
        els.videoCanvas.hidden = false;
        els.videoPreview.hidden = true;
        try {
            const previewTime = Math.min(1.5, Number(els.videoDuration.value) * 0.1);
            RENDER.drawVideoFrame(els.videoCanvas.getContext("2d"), buildVideoSpec(), previewTime);
        } catch (error) {
            setStatus(els.videoStatus, "Video preview could not be rendered: " + error.message, "error");
        }
        updateSubtitleText();
    }

    function bindEvents() {
        els.departmentSelect.addEventListener("change", function () {
            selectDepartment(els.departmentSelect.value, false);
        });

        els.templateSelect.addEventListener("change", function () {
            state.templateId = els.templateSelect.value;
            renderPreview();
        });

        els.studioForm.addEventListener("input", function (event) {
            if (event.target === els.productName) {
                updateDownloadState();
            }
            if (event.target === els.narrationText) {
                state.scriptTouched = true;
            }
            if (event.target === els.brandPrimary || event.target === els.brandAccent) {
                state.colorsTouched = true;
            }
            updateSliderLabels();
            schedulePreview();
        });

        els.studioForm.addEventListener("change", function () {
            updateSliderLabels();
            schedulePreview();
            updateSubtitleText();
        });

        els.productPhoto.addEventListener("change", function () {
            const file = els.productPhoto.files && els.productPhoto.files[0];
            if (!file) return;
            loadImageFile(file, function (image, loadedFile) {
                state.imageSource = image;
                state.processedKey = "";
                updatePhotoPreview(loadedFile);
                schedulePreview();
                setStatus(els.studioStatus, "Product photo loaded on this device.", "ok");
            }, "Product photo");
        });

        els.removePhoto.addEventListener("click", clearPhoto);

        els.brandLogo.addEventListener("change", function () {
            const file = els.brandLogo.files && els.brandLogo.files[0];
            if (!file) return;
            loadImageFile(file, function (image) {
                state.brandLogo = image;
                schedulePreview();
                setStatus(els.studioStatus, "Brand logo loaded.", "ok");
            }, "Logo");
        });

        els.backgroundImage.addEventListener("change", function () {
            const file = els.backgroundImage.files && els.backgroundImage.files[0];
            if (!file) return;
            loadImageFile(file, function (image) {
                state.bgImage = image;
                els.backgroundSelect.value = "image";
                schedulePreview();
                setStatus(els.studioStatus, "Background image loaded.", "ok");
            }, "Background image");
        });

        els.generateBtn.addEventListener("click", function () {
            generate(true);
        });

        els.variationBtn.addEventListener("click", function () {
            if (!generate(false)) return;
            setStatus(els.studioStatus, "Four variations are ready below the campaign output.", "ok");
            els.variationsGrid.scrollIntoView({ behavior: "smooth", block: "start" });
        });

        els.resetBtn.addEventListener("click", resetWorkspace);

        els.downloadPoster.addEventListener("click", downloadPoster);
        els.downloadCopy.addEventListener("click", downloadCopy);
        els.downloadJson.addEventListener("click", downloadJson);
        els.downloadSrt.addEventListener("click", downloadSrt);

        els.saveDraft.addEventListener("click", saveDraft);
        els.restoreDraft.addEventListener("click", restoreDraft);
        els.clearDraft.addEventListener("click", clearDraft);

        els.analyseBtn.addEventListener("click", analyse);

        els.videoFormat.addEventListener("change", updateVideoMeta);
        els.videoDuration.addEventListener("input", function () {
            updateSliderLabels();
            updateSubtitleText();
        });
        els.videoTransition.addEventListener("change", function () {
            if (els.videoPreview.hidden) updateVideoMeta();
        });
        els.captionsToggle.addEventListener("change", updateVideoMeta);
        els.musicToggle.addEventListener("change", function () { /* used at render time */ });
        els.sfxToggle.addEventListener("change", function () { /* used at render time */ });
        els.musicVolume.addEventListener("input", updateSliderLabels);

        els.createVideoBtn.addEventListener("click", createVideo);
        els.downloadVideo.addEventListener("click", downloadVideo);
        els.downloadVideoSrt.addEventListener("click", downloadVideoSrt);

        els.voiceLanguage.addEventListener("change", populateVoices);
        els.speakBtn.addEventListener("click", speakNarration);
        els.stopSpeakBtn.addEventListener("click", stopNarration);
        els.narrationText.addEventListener("input", function () {
            state.scriptTouched = true;
        });
        [els.voiceRate, els.voicePitch, els.voiceVolume].forEach(function (input) {
            input.addEventListener("input", updateSliderLabels);
        });

        els.musicFile.addEventListener("change", function () {
            const file = els.musicFile.files && els.musicFile.files[0];
            if (!file) return;
            if (!/^audio\//.test(file.type)) {
                setStatus(els.voiceStatus, "Choose an audio file (MP3, WAV, OGG or M4A).", "error");
                els.musicFile.value = "";
                return;
            }
            if (file.size > MAX_AUDIO_BYTES) {
                setStatus(els.voiceStatus, "That audio file is larger than 20 MB.", "error");
                els.musicFile.value = "";
                return;
            }
            state.musicFile = file;
            els.musicFileName.textContent = file.name + " · " + Math.round(file.size / 1024) + " KB";
            setStatus(els.voiceStatus, "Music uploaded. It will be used in the next video export.", "ok");
        });

        els.removeMusic.addEventListener("click", function () {
            state.musicFile = null;
            els.musicFile.value = "";
            els.musicFileName.textContent = "No music uploaded. The generated tone bed will be used.";
            setStatus(els.voiceStatus, "Uploaded music removed.", "");
        });

        els.downloadSubtitle.addEventListener("click", downloadSrt);

        document.querySelectorAll(".copy-button[data-copy-target]").forEach(function (button) {
            button.addEventListener("click", function () {
                const target = document.getElementById(button.dataset.copyTarget);
                if (target) copyText(target.textContent, button);
            });
        });

        els.planCurrency.addEventListener("change", function () {
            const note = document.getElementById("planCurrencyNote");
            if (note) {
                note.textContent = "Display currency: " + els.planCurrency.value +
                    ". No price is set and no exchange rate is applied.";
            }
        });

        const menuToggle = $("studioMenuToggle");
        const nav = $("studioNav");
        if (menuToggle && nav) {
            menuToggle.addEventListener("click", function () {
                const open = nav.classList.toggle("open");
                menuToggle.setAttribute("aria-expanded", String(open));
            });
            nav.querySelectorAll("a").forEach(function (link) {
                link.addEventListener("click", function () {
                    nav.classList.remove("open");
                    menuToggle.setAttribute("aria-expanded", "false");
                });
            });
        }
    }

    function cacheElements() {
        [
            "studioMenuToggle", "studioNav", "studioForm", "departmentGrid", "departmentSelect",
            "departmentHint", "formatGroup", "templateSelect", "productPhoto", "photoPreviewWrap",
            "photoPreview", "photoName", "removePhoto", "productName", "productCategory",
            "productPrice", "currencySelect", "productBenefit", "productAudience",
            "productDescription", "productContact", "productWebsite", "brandName",
            "brandTagline", "brandPrimary", "brandAccent", "brandLogo", "enhanceToggle",
            "brightness", "brightnessValue", "contrast", "contrastValue", "saturation",
            "saturationValue", "removeBg", "tolerance", "toleranceValue", "backgroundSelect",
            "solidColor", "backgroundImage", "productScale", "productScaleValue",
            "generateBtn", "variationBtn", "resetBtn", "studioStatus", "posterCanvas",
            "previewMeta", "downloadPoster", "downloadCopy", "downloadJson", "downloadSrt",
            "downloadStatus", "saveDraft", "restoreDraft", "clearDraft", "outputHeadline",
            "outputSubheadline", "outputDescription", "outputCta", "outputHashtags",
            "outputScript", "outputReadTime", "outputStoryboard", "outputCompliance",
            "outputClaims", "variationsGrid", "analyseBtn", "directorStatus",
            "directorResults", "videoFormat", "videoTransition", "videoDuration",
            "videoDurationValue", "captionsToggle", "musicToggle", "sfxToggle",
            "musicVolume", "musicVolumeValue", "createVideoBtn", "videoStatus",
            "videoCanvas", "videoPreview", "videoMeta", "downloadVideo", "downloadVideoSrt",
            "voiceLanguage", "voiceSelect", "voiceHint", "voiceRate", "voiceRateValue",
            "voicePitch", "voicePitchValue", "voiceVolume", "voiceVolumeValue",
            "narrationText", "speakBtn", "stopSpeakBtn", "voiceStatus", "musicFile",
            "musicHint", "musicFileName", "removeMusic", "subtitleText", "downloadSubtitle",
            "planCurrency", "plansGrid", "workspace"
        ].forEach(function (id) {
            els[id] = $(id);
        });
    }

    function init() {
        cacheElements();
        if (!els.posterCanvas || !els.studioForm) return;

        populateSelects();
        renderDepartments();
        renderFormatGroup();
        renderPlans();
        bindEvents();

        els.brandPrimary.value = DATA.departmentById(state.departmentId).palette.accent;
        els.brandAccent.value = DATA.departmentById(state.departmentId).palette.ink;
        selectDepartment(state.departmentId, false);
        updateSliderLabels();
        updateDownloadState();
        updateVideoMeta();
        renderPreview();
        updateSubtitleText();
        populateVoices();
        if (window.speechSynthesis) {
            window.speechSynthesis.addEventListener("voiceschanged", populateVoices);
        }

        try {
            if (localStorage.getItem(DRAFT_KEY)) {
                els.restoreDraft.textContent = "Restore saved draft (found)";
            }
        } catch (error) {
            /* storage may be blocked */
        }

        setStatus(els.studioStatus, "Ready. Choose a department and add your product details.", "");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
