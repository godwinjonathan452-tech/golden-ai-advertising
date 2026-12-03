/* GOLDEN AI ADVERTISING STUDIO — shared shell behaviour.
   Handles navigation and reads only local, user-controlled workspace data. */
(function () {
    "use strict";

    const DRAFT_KEY = "goldenAdvertisingDraftV1";
    const BRAND_KEY = "goldenAdvertisingBrandV1";
    const LEARNING_KEY = "goldenAdvertisingLearningV1";

    const DEPARTMENTS = {
        fashion: "Fashion",
        food: "Food",
        beauty: "Beauty",
        technology: "Technology",
        automotive: "Automotive",
        "real-estate": "Real Estate",
        luxury: "Luxury",
        business: "Business",
        entertainment: "Entertainment",
        travel: "Travel",
        education: "Education",
        healthcare: "Healthcare"
    };

    function $(id) {
        return document.getElementById(id);
    }

    function readJSON(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            return null;
        }
    }

    function removeKey(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            /* Storage can be unavailable in private browsing. */
        }
    }

    function formatDate(value) {
        const date = value ? new Date(value) : null;
        if (!date || Number.isNaN(date.getTime())) return "";
        return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    }

    function bindMenu() {
        const button = $("appMenuToggle");
        const nav = $("appNav");
        if (!button || !nav) return;

        button.addEventListener("click", function () {
            const open = nav.classList.toggle("open");
            button.setAttribute("aria-expanded", open ? "true" : "false");
            button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        });

        nav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                nav.classList.remove("open");
                button.setAttribute("aria-expanded", "false");
                button.setAttribute("aria-label", "Open menu");
            });
        });
    }

    function renderDraft() {
        const summary = $("draftSummary");
        const details = $("draftDetails");
        const clear = $("clearDraft");
        if (!summary || !details) return;

        const draft = readJSON(DRAFT_KEY);
        if (!draft || !draft.inputs) {
            summary.textContent = "No draft saved";
            details.textContent = "Start a campaign, then choose “Save draft on this device” in the studio.";
            if (clear) clear.hidden = true;
            return;
        }

        const name = String(draft.inputs.productName || "").trim() || "Untitled draft";
        const department = DEPARTMENTS[draft.departmentId] || "Unassigned department";
        const brand = draft.brand && draft.brand.name ? String(draft.brand.name).trim() : "";
        const date = formatDate(draft.savedAt);

        summary.textContent = name;
        details.textContent = [department, brand, date].filter(Boolean).join(" · ");
        if (clear) {
            clear.hidden = false;
            clear.onclick = function () {
                if (!window.confirm("Delete the saved draft from this device?")) return;
                removeKey(DRAFT_KEY);
                renderDraft();
            };
        }
    }

    function renderBrand() {
        const summary = $("brandSummary");
        const details = $("brandDetails");
        if (!summary || !details) return;

        const brand = readJSON(BRAND_KEY);
        if (!brand || !brand.name) {
            summary.textContent = "No brand saved";
            details.textContent = "Save a brand name, tagline, palette and logo in the studio to reuse them next time.";
            return;
        }

        summary.textContent = String(brand.name);
        details.textContent = [brand.tagline, "Saved on this device"].filter(Boolean).join(" · ");
    }

    function renderLearning() {
        const summary = $("learningSummary");
        const details = $("learningDetails");
        if (!summary || !details) return;

        const entries = readJSON(LEARNING_KEY);
        if (!Array.isArray(entries) || !entries.length) {
            summary.textContent = "No ratings yet";
            details.textContent = "Rate a generated campaign from 1 to 5 in the studio. The local loop remembers the preferred template.";
            return;
        }

        const total = entries.reduce(function (sum, entry) {
            return sum + (Number(entry && entry.rating) || 0);
        }, 0);
        const average = (total / entries.length).toFixed(1);
        summary.textContent = entries.length + " rating" + (entries.length === 1 ? "" : "s") + " · " + average + "/5 average";
        details.textContent = "The preferred template is chosen from this local history. It is not connected to real campaign performance.";
    }

    function bindYear() {
        const year = $("year");
        if (year) year.textContent = String(new Date().getFullYear());
    }

    bindMenu();
    renderDraft();
    renderBrand();
    renderLearning();
    bindYear();
})();
