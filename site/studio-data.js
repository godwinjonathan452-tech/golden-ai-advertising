/*
 * GOLDEN DIGITAL — Advertising Studio data layer
 * Version 1.0 · Founder: Godwin Jonathan
 *
 * Departments, formats, templates, plans, currencies and small utilities.
 * No network calls. No AI provider. Everything here runs in the browser.
 */

(function (global) {
    "use strict";

    const VERSION = "1.0.0";

    const DEPARTMENTS = [
        {
            id: "fashion",
            name: "Fashion",
            icon: "✂",
            tagline: "Style, fabric and fit, shown at its best.",
            category: "fashion piece",
            tone: "Confident, visual, modern",
            palette: { bg1: "#1b1218", bg2: "#3a1d2b", accent: "#e8b4b8", ink: "#fff8f4", muted: "#d3b6bb" },
            benefits: [
                "everyday confidence",
                "a fit that flatters",
                "a look that works from day to night",
                "considered fabric and finish",
                "easy styling for any occasion",
                "a wardrobe piece that lasts"
            ],
            audiences: [
                "people who dress with intention",
                "busy professionals who want easy style",
                "creators building a signature look",
                "shoppers who value fit and finish"
            ],
            styles: [
                "Editorial fashion campaign",
                "Lifestyle street-style advertisement",
                "Minimal studio product spotlight"
            ],
            presenters: ["Fashion model or virtual presenter", "Stylist-led product demonstration"],
            music: ["Modern fashion runway beat", "Warm acoustic lifestyle track"],
            hooks: ["Some pieces speak before you do.", "The right look changes the whole room."],
            proofs: [
                "Designed to be worn, not saved for later.",
                "Details you notice up close, comfort you feel all day."
            ],
            ctas: ["Shop the collection", "Discover your fit", "See the new arrivals", "Order yours today"],
            hashtags: ["#FashionStyle", "#WearItWell", "#NewCollection", "#StyleInspo", "#FashionDaily"],
            keywords: ["fashion", "clothing", "dress", "shirt", "bag", "shoe", "style", "fabric", "outfit", "wear"],
            compliance: [
                "Show the actual product, colour and fit; do not imply a fabric or cut that is not shown.",
                "Avoid body-shaming language and unverified \"best\" or \"luxury\" claims."
            ]
        },
        {
            id: "food",
            name: "Food",
            icon: "◉",
            tagline: "Flavour, freshness and a table worth gathering around.",
            category: "food product",
            tone: "Warm, sensory, inviting",
            palette: { bg1: "#1c1206", bg2: "#4a2a0a", accent: "#f2b544", ink: "#fff7e6", muted: "#e0cba6" },
            benefits: [
                "flavour in every bite",
                "a meal worth slowing down for",
                "fresh ingredients you can taste",
                "comfort that brings people together",
                "easy to prepare, hard to forget",
                "a treat for the whole table"
            ],
            audiences: [
                "families who love good food",
                "busy people who still want a real meal",
                "food lovers exploring new flavours",
                "hosts planning a gathering"
            ],
            styles: ["Appetite-led food commercial", "Warm kitchen lifestyle advertisement", "Close-up product hero shot"],
            presenters: ["Friendly food presenter", "Chef-led demonstration"],
            music: ["Warm, lively background music", "Upbeat acoustic food track"],
            hooks: ["Good food does not need a long introduction.", "Some flavours stay with you."],
            proofs: ["Made for real meals, not just photographs.", "Every batch is prepared with care and served with pride."],
            ctas: ["Order now", "Taste the difference", "Book a table", "Get yours today"],
            hashtags: ["#GoodFood", "#FoodLovers", "#FreshFlavour", "#MadeWithCare", "#Foodie"],
            keywords: ["food", "meal", "dish", "restaurant", "snack", "drink", "flavour", "flavor", "cake", "kitchen"],
            compliance: [
                "Describe real ingredients and real portion sizes; do not exaggerate what is served.",
                "Make no health or nutrition claims that are not verified and approved.",
                "State allergens and food-safety information where required."
            ]
        },
        {
            id: "beauty",
            name: "Beauty",
            icon: "✿",
            tagline: "Care, glow and rituals that fit real life.",
            category: "beauty product",
            tone: "Calm, elegant, reassuring",
            palette: { bg1: "#1a1420", bg2: "#3b2340", accent: "#e9b7d6", ink: "#fff5fb", muted: "#dcc4d8" },
            benefits: [
                "skin that feels cared for",
                "a routine that fits real life",
                "a finish that looks natural",
                "ingredients chosen with care",
                "confidence in your everyday glow",
                "self-care worth making time for"
            ],
            audiences: [
                "people building a simple skincare routine",
                "busy professionals who want quick care",
                "beauty lovers who read the label",
                "anyone looking for a thoughtful gift"
            ],
            styles: ["Soft-lit beauty editorial", "Routine-led demonstration", "Clean minimal product spotlight"],
            presenters: ["Beauty presenter with a calm tone", "Make-up artist or skincare educator"],
            music: ["Soft ambient beauty track", "Gentle piano and pads"],
            hooks: ["Good care starts with a simple routine.", "Your skin deserves a moment of its own."],
            proofs: ["Formulated for everyday use, with a finish that feels like you.", "A considered formula, presented honestly."],
            ctas: ["Start your routine", "Shop the collection", "Discover your glow", "Try it today"],
            hashtags: ["#BeautyRoutine", "#SkinCare", "#GlowUp", "#SelfCare", "#BeautyLovers"],
            keywords: ["beauty", "skin", "cream", "serum", "makeup", "cosmetic", "lotion", "glow", "hair", "fragrance"],
            compliance: [
                "Make no medical, cure or permanent-result claims; cosmetic products are not medicines.",
                "Do not use before-and-after imagery in a way that promises the same result for everyone.",
                "Advise a patch test and show the real product and quantity."
            ]
        },
        {
            id: "technology",
            name: "Technology",
            icon: "⌘",
            tagline: "Tools that work quietly and keep up with you.",
            category: "technology product",
            tone: "Clear, precise, forward-looking",
            palette: { bg1: "#06121c", bg2: "#0b2b3d", accent: "#5fd3e8", ink: "#eafcff", muted: "#a8d6e0" },
            benefits: [
                "work that moves faster",
                "technology that simply works",
                "battery life that keeps up",
                "a setup that stays out of your way",
                "performance you can feel",
                "smart features made simple"
            ],
            audiences: [
                "professionals who depend on their tools",
                "small teams working across devices",
                "students and creators on the move",
                "people upgrading an ageing setup"
            ],
            styles: ["Clean product launch film", "Feature-led demonstration", "Dark premium tech spotlight"],
            presenters: ["Product specialist presenter", "Animated interface walkthrough"],
            music: ["Minimal electronic tech bed", "Focused ambient pulse"],
            hooks: ["The best technology gets out of the way.", "Speed you notice. Friction you do not."],
            proofs: ["Built to do the job, day after day.", "Every feature earns its place."],
            ctas: ["See the specs", "Upgrade today", "Try it for yourself", "Explore the range"],
            hashtags: ["#Technology", "#TechTools", "#SmartTech", "#Upgrade", "#Innovation"],
            keywords: ["technology", "phone", "laptop", "computer", "app", "software", "device", "gadget", "battery", "camera"],
            compliance: [
                "Quote only verified specifications; do not claim \"fastest\" or \"best\" without evidence.",
                "State real battery, storage and performance figures under stated test conditions.",
                "Show the actual model and included accessories."
            ]
        },
        {
            id: "automotive",
            name: "Automotive",
            icon: "◈",
            tagline: "Control, comfort and the open road.",
            category: "vehicle",
            tone: "Bold, assured, precise",
            palette: { bg1: "#0e0f12", bg2: "#2a2d33", accent: "#e35b4f", ink: "#f6f7f9", muted: "#b9bdc4" },
            benefits: [
                "a drive that feels effortless",
                "control you can trust",
                "space for real life",
                "efficiency on every journey",
                "comfort from the first mile",
                "technology that watches the road"
            ],
            audiences: [
                "drivers who value comfort and control",
                "families who need space and safety",
                "professionals with a daily commute",
                "businesses managing a fleet"
            ],
            styles: ["Cinematic road film", "Detail-led showroom spotlight", "Family lifestyle advertisement"],
            presenters: ["Automotive presenter", "Driver-led real-world demonstration"],
            music: ["Cinematic drive soundtrack", "Confident percussive bed"],
            hooks: ["Some journeys deserve a better car.", "The road feels different from here."],
            proofs: ["Engineered for the miles you actually drive.", "Comfort and control, without the noise."],
            ctas: ["Book a test drive", "Explore the range", "Request a quote", "Find your model"],
            hashtags: ["#Automotive", "#DriveBetter", "#NewCar", "#TestDrive", "#OnTheRoad"],
            keywords: ["car", "vehicle", "automotive", "drive", "engine", "suv", "truck", "motor", "tyre", "fuel"],
            compliance: [
                "Never show or encourage unsafe or illegal driving; include standard safety wording where required.",
                "Fuel, range and performance figures must be official and state their test conditions.",
                "Do not claim \"safest\" or \"best\" without verified, approved evidence."
            ]
        },
        {
            id: "realestate",
            name: "Real Estate",
            icon: "⌂",
            tagline: "Space, light and a place that fits your life.",
            category: "property",
            tone: "Calm, trustworthy, aspirational",
            palette: { bg1: "#0c1612", bg2: "#1e3a2d", accent: "#b7d7a8", ink: "#f4fbf4", muted: "#c3d8c4" },
            benefits: [
                "a space that fits your life",
                "room to grow",
                "light, space and possibility",
                "a location that works for you",
                "a home you can imagine",
                "value in every detail"
            ],
            audiences: [
                "first-time buyers",
                "families looking for more space",
                "investors comparing locations",
                "people relocating for work"
            ],
            styles: ["Architectural walkthrough", "Warm lifestyle property tour", "Clean listing spotlight"],
            presenters: ["Property consultant presenter", "Guided virtual walkthrough"],
            music: ["Calm architectural soundtrack", "Warm lifestyle piano"],
            hooks: ["The right address changes the everyday.", "Some spaces just feel like home."],
            proofs: ["Presented with the details that matter.", "See the space, the light and the location."],
            ctas: ["Book a viewing", "Request the brochure", "Speak to an agent", "Explore the property"],
            hashtags: ["#RealEstate", "#PropertyForSale", "#NewHome", "#HouseHunting", "#PropertyTour"],
            keywords: ["property", "house", "home", "apartment", "land", "rent", "estate", "real estate", "office", "building"],
            compliance: [
                "State that price, availability and measurements are subject to confirmation.",
                "Do not promise investment returns, rental income or capital growth.",
                "Use real photographs of the property and disclose material conditions."
            ]
        },
        {
            id: "luxury",
            name: "Luxury",
            icon: "♛",
            tagline: "Craft, restraint and quiet excellence.",
            category: "luxury product",
            tone: "Understated, precise, refined",
            palette: { bg1: "#0b0b0d", bg2: "#2a2314", accent: "#e7bd65", ink: "#fffaf0", muted: "#d8c8a6" },
            benefits: [
                "craft you can feel",
                "quiet excellence",
                "a detail-first finish",
                "an object made to be kept",
                "elegance without noise",
                "the pleasure of something well made"
            ],
            audiences: [
                "collectors who value craft",
                "people buying a considered gift",
                "clients who prefer understatement",
                "lovers of enduring design"
            ],
            styles: ["Cinematic luxury film", "Detail and texture spotlight", "Minimal editorial composition"],
            presenters: ["Elegant brand presenter", "Artisan-led craft demonstration"],
            music: ["Elegant cinematic instrumental", "Sparse piano and strings"],
            hooks: ["True luxury rarely raises its voice.", "Made slowly. Kept for years."],
            proofs: ["Materials chosen for how they age, not just how they look.", "Finished by hand, checked by eye."],
            ctas: ["Discover the piece", "Book a private viewing", "Enquire now", "Explore the collection"],
            hashtags: ["#Luxury", "#Craftsmanship", "#TimelessDesign", "#MadeToLast", "#QuietLuxury"],
            keywords: ["luxury", "premium", "exclusive", "handmade", "craft", "gold", "leather", "limited", "bespoke", "heritage"],
            compliance: [
                "Do not invent heritage, scarcity, awards or material origins.",
                "Show the real material, size and finish; disclose lead times and bespoke terms.",
                "Avoid implying that price alone proves quality."
            ]
        },
        {
            id: "business",
            name: "Business",
            icon: "◆",
            tagline: "Clarity, service and growth that holds.",
            category: "business service",
            tone: "Direct, credible, practical",
            palette: { bg1: "#0a1020", bg2: "#182a4a", accent: "#7fa9e8", ink: "#f2f6ff", muted: "#b8c8e4" },
            benefits: [
                "clarity for your next move",
                "tools that save real time",
                "growth without the guesswork",
                "service your customers remember",
                "operations that run smoother",
                "decisions backed by evidence"
            ],
            audiences: [
                "small business owners",
                "growing teams",
                "professional service firms",
                "operators who need reliable systems"
            ],
            styles: ["Credible corporate spot", "Problem-and-solution explainer", "Clean service spotlight"],
            presenters: ["Business consultant presenter", "Client-story style narration"],
            music: ["Confident corporate bed", "Clean minimal business track"],
            hooks: ["Growth is easier when the basics work.", "Better decisions start with clearer information."],
            proofs: ["Built around the way your business actually runs.", "Practical support, explained plainly."],
            ctas: ["Book a consultation", "Request a proposal", "Talk to our team", "Start today"],
            hashtags: ["#BusinessGrowth", "#SmallBusiness", "#BetterBusiness", "#BusinessTools", "#ProfessionalServices"],
            keywords: ["business", "service", "consulting", "agency", "team", "office", "finance", "sales", "software", "company"],
            compliance: [
                "Do not guarantee revenue, savings, rankings or growth; results vary.",
                "State fees, contract terms and what is included before a customer commits.",
                "Use only client results you can substantiate and have permission to publish."
            ]
        },
        {
            id: "entertainment",
            name: "Entertainment",
            icon: "♪",
            tagline: "Energy, story and a night worth remembering.",
            category: "entertainment experience",
            tone: "Energetic, bold, playful",
            palette: { bg1: "#160a1e", bg2: "#3a1050", accent: "#d77bff", ink: "#fdf2ff", muted: "#d9bce8" },
            benefits: [
                "a night you will remember",
                "a story worth sharing",
                "energy from the first minute",
                "a line-up built to move you",
                "an experience made for friends",
                "talent that fills the room"
            ],
            audiences: [
                "friends planning a night out",
                "fans of live music and events",
                "families looking for a show",
                "people celebrating something special"
            ],
            styles: ["High-energy event trailer", "Backstage documentary teaser", "Bold poster-led promo"],
            presenters: ["Event host presenter", "Artist or performer introduction"],
            music: ["High-energy event track", "Bold cinematic trailer bed"],
            hooks: ["Some nights deserve a countdown.", "The room is waiting."],
            proofs: ["Real talent, real atmosphere, one night only.", "Bring the people who make it a memory."],
            ctas: ["Get tickets", "Book your seat", "See the line-up", "Reserve your place"],
            hashtags: ["#LiveEvent", "#TicketsAvailable", "#NightOut", "#Entertainment", "#MustSee"],
            keywords: ["event", "concert", "show", "music", "film", "festival", "ticket", "performance", "artist", "party"],
            compliance: [
                "State the real date, venue, age rating and ticket terms.",
                "Do not create false scarcity or claim tickets are almost gone unless true.",
                "Use licensed music and imagery, and credit performers accurately."
            ]
        },
        {
            id: "travel",
            name: "Travel",
            icon: "✈",
            tagline: "Journeys that reset and stay with you.",
            category: "travel experience",
            tone: "Open, warm, adventurous",
            palette: { bg1: "#06161a", bg2: "#0d3b46", accent: "#6fd8c4", ink: "#effffb", muted: "#b3ded8" },
            benefits: [
                "a break that resets you",
                "places worth the journey",
                "comfort from door to door",
                "a trip planned around you",
                "views you will talk about",
                "travel made simple"
            ],
            audiences: [
                "travellers planning a real break",
                "couples looking for somewhere special",
                "families booking a shared trip",
                "solo travellers exploring somewhere new"
            ],
            styles: ["Cinematic destination film", "Warm travel diary advertisement", "Clean booking spotlight"],
            presenters: ["Travel host presenter", "Traveller point-of-view narration"],
            music: ["Warm cinematic travel bed", "Light acoustic adventure track"],
            hooks: ["You do not need more time. You need a better break.", "Some places change the pace of everything."],
            proofs: ["Real places, planned with care.", "From the first booking to the last view."],
            ctas: ["Plan your trip", "Book now", "Explore destinations", "Request a quote"],
            hashtags: ["#Travel", "#Wanderlust", "#Holiday", "#TravelGoals", "#ExploreMore"],
            keywords: ["travel", "trip", "hotel", "tour", "flight", "holiday", "destination", "resort", "vacation", "journey"],
            compliance: [
                "State that prices, availability and itineraries can change.",
                "Do not guarantee weather, wildlife sightings or specific views.",
                "Include visa, entry and insurance requirements where relevant."
            ]
        },
        {
            id: "education",
            name: "Education",
            icon: "✎",
            tagline: "Skills, support and a clearer path forward.",
            category: "education programme",
            tone: "Encouraging, clear, credible",
            palette: { bg1: "#0d1420", bg2: "#1d3157", accent: "#f0c85a", ink: "#f8f6ee", muted: "#cfd4e0" },
            benefits: [
                "skills you can use",
                "learning that fits your life",
                "a clearer path forward",
                "support from real teachers",
                "progress you can see",
                "knowledge that opens doors"
            ],
            audiences: [
                "students planning their next step",
                "working adults upskilling",
                "parents choosing a school",
                "teams building capability"
            ],
            styles: ["Warm classroom story", "Outcome-led explainer", "Clean course spotlight"],
            presenters: ["Teacher or tutor presenter", "Student journey narration"],
            music: ["Warm optimistic learning bed", "Calm focused study track"],
            hooks: ["Learning works best when it fits your life.", "The next step does not have to be a leap."],
            proofs: ["Taught by people who know the subject and the learner.", "Clear lessons, real practice, visible progress."],
            ctas: ["Enrol today", "See the programme", "Book a call", "Start learning"],
            hashtags: ["#Education", "#LearnSkills", "#StudyWithUs", "#Upskill", "#LearningJourney"],
            keywords: ["course", "school", "education", "class", "student", "learn", "training", "academy", "lesson", "study"],
            compliance: [
                "Do not guarantee grades, admissions, jobs or earnings.",
                "State accreditation, fees and entry requirements accurately.",
                "Protect learner privacy and obtain consent for any student story."
            ]
        },
        {
            id: "healthcare",
            name: "Healthcare",
            icon: "✚",
            tagline: "Care, clarity and support for everyday wellbeing.",
            category: "healthcare service",
            tone: "Calm, careful, respectful",
            palette: { bg1: "#08161a", bg2: "#123642", accent: "#7fd8c9", ink: "#f0fffd", muted: "#b9dcd8" },
            benefits: [
                "care that listens",
                "support for everyday wellbeing",
                "a calmer, clearer routine",
                "guidance you can trust",
                "comfort and convenience",
                "care designed around you"
            ],
            audiences: [
                "people looking for everyday care",
                "families supporting a loved one",
                "patients comparing care options",
                "employers arranging staff wellbeing"
            ],
            styles: ["Calm care-led explainer", "Warm clinic welcome film", "Clear service spotlight"],
            presenters: ["Qualified healthcare presenter", "Patient-support narration"],
            music: ["Calm supportive care bed", "Soft ambient wellbeing track"],
            hooks: ["Care starts with being heard.", "Clear information makes care easier."],
            proofs: ["Qualified people, clear next steps and respect for your time.", "Information presented carefully, without pressure."],
            ctas: ["Book an appointment", "Speak to our team", "Learn more", "Find the right care"],
            hashtags: ["#Healthcare", "#EverydayCare", "#HealthSupport", "#CareWithRespect", "#Wellbeing"],
            keywords: ["health", "clinic", "care", "medical", "doctor", "hospital", "wellness", "patient", "treatment", "pharmacy"],
            compliance: [
                "Make no diagnosis, cure, prevention or guaranteed-outcome claims.",
                "Regulated medical claims need clinical and legal approval before publication.",
                "Include an emergency notice: for urgent help, contact local emergency services.",
                "Protect patient privacy; use consented, de-identified stories only."
            ]
        }
    ];

    const FORMATS = [
        {
            id: "portrait",
            label: "Portrait",
            ratio: "4:5",
            width: 1080,
            height: 1350,
            use: "Instagram feed, Facebook post, print flyer"
        },
        {
            id: "square",
            label: "Square",
            ratio: "1:1",
            width: 1080,
            height: 1080,
            use: "Instagram feed, WhatsApp status, catalogue"
        },
        {
            id: "story",
            label: "Story / Reel",
            ratio: "9:16",
            width: 1080,
            height: 1920,
            use: "TikTok, Reels, Stories, mobile screens"
        },
        {
            id: "landscape",
            label: "Landscape",
            ratio: "16:9",
            width: 1200,
            height: 675,
            use: "Facebook, X, LinkedIn, website banner"
        }
    ];

    const VIDEO_FORMATS = [
        { id: "vertical", label: "Vertical 9:16", width: 720, height: 1280, use: "TikTok, Reels, Stories" },
        { id: "square", label: "Square 1:1", width: 720, height: 720, use: "Instagram feed, Facebook" },
        { id: "horizontal", label: "Horizontal 16:9", width: 1280, height: 720, use: "YouTube, website, presentations" }
    ];

    const VIDEO_ENVIRONMENTS = [
        { id: "studio", label: "Clean studio", description: "Soft light, brand colour and a clean product stage." },
        { id: "sunset", label: "Golden sunset", description: "Warm light, long shadows and a premium glow." },
        { id: "night", label: "Night city", description: "Deep contrast, cool highlights and small light points." },
        { id: "editorial", label: "Editorial set", description: "Neutral set, strong geometry and magazine restraint." },
        { id: "luxury", label: "Luxury atelier", description: "Dark stage, restrained gold light and generous space." }
    ];

    const CAMERA_MOVES = [
        { id: "auto", label: "Auto per scene", description: "Uses the shot direction planned for each scene." },
        { id: "push", label: "Slow push in", description: "Moves closer to the product for emphasis." },
        { id: "pan", label: "Side pan", description: "Slides across the frame to reveal detail." },
        { id: "drift", label: "Vertical drift", description: "A slow rise or fall for a cinematic feel." },
        { id: "pull", label: "Pull back", description: "Starts close and reveals the full frame." },
        { id: "hold", label: "Locked camera", description: "No camera movement; the text and product do the work." }
    ];

    const TEMPLATES = [
        {
            id: "spotlight",
            name: "Spotlight",
            description: "Product in a clean card with a bold headline underneath."
        },
        {
            id: "split",
            name: "Split",
            description: "Product on one side, message on the other. Strong for offers."
        },
        {
            id: "editorial",
            name: "Editorial",
            description: "Full-bleed image with the message over a soft gradient."
        },
        {
            id: "badge",
            name: "Badge",
            description: "Product hero with a price or offer badge and a clear call to action."
        },
        {
            id: "minimal",
            name: "Minimal",
            description: "Quiet, spacious layout for premium and professional brands."
        }
    ];

    const PLANS = [
        {
            id: "free",
            name: "Free Preview",
            price: "No charge",
            status: "ACTIVE IN THIS BUILD",
            features: [
                "Create posters and video ads in your browser",
                "All 12 departments and 5 poster templates",
                "Download PNG posters, copy and campaign files",
                "No account and no API key required"
            ],
            note: "This build is free because no paid service is connected."
        },
        {
            id: "payg",
            name: "Pay per advertisement",
            price: "Price not set",
            status: "NOT ACTIVE",
            features: [
                "Buy one advertisement at a time",
                "Useful for occasional campaigns",
                "Server-side credit accounting required"
            ],
            note: "Blocked by founder decision D-002 and the definition of one AI use (D-001)."
        },
        {
            id: "basic",
            name: "Basic",
            price: "Price not set",
            status: "NOT ACTIVE",
            features: [
                "For a single brand or shop",
                "Monthly advertisement allowance",
                "Standard poster and video exports"
            ],
            note: "No subscription can be sold until pricing and payment provider decisions are recorded."
        },
        {
            id: "professional",
            name: "Professional",
            price: "Price not set",
            status: "NOT ACTIVE",
            features: [
                "For freelancers and growing brands",
                "More variations per campaign",
                "Brand kit storage (requires accounts and storage)"
            ],
            note: "Requires secure accounts, storage and a verified payment provider."
        },
        {
            id: "business",
            name: "Business",
            price: "Price not set",
            status: "NOT ACTIVE",
            features: [
                "Multiple team members",
                "Shared brand assets and review",
                "Priority production queue"
            ],
            note: "Team roles, audit logs and data isolation are not built yet."
        },
        {
            id: "agency",
            name: "Agency",
            price: "Price not set",
            status: "NOT ACTIVE",
            features: [
                "Multiple client workspaces",
                "Bulk campaign production",
                "Client-ready exports and reporting"
            ],
            note: "Client data isolation and billing are not built yet."
        }
    ];

    const CURRENCIES = [
        { code: "NGN", name: "Nigerian naira", locale: "en-NG" },
        { code: "USD", name: "US dollar", locale: "en-US" },
        { code: "GBP", name: "Pound sterling", locale: "en-GB" },
        { code: "EUR", name: "Euro", locale: "de-DE" },
        { code: "KES", name: "Kenyan shilling", locale: "en-KE" },
        { code: "GHS", name: "Ghanaian cedi", locale: "en-GH" },
        { code: "ZAR", name: "South African rand", locale: "en-ZA" },
        { code: "INR", name: "Indian rupee", locale: "en-IN" },
        { code: "BRL", name: "Brazilian real", locale: "pt-BR" },
        { code: "JPY", name: "Japanese yen", locale: "ja-JP" },
        { code: "CAD", name: "Canadian dollar", locale: "en-CA" },
        { code: "AUD", name: "Australian dollar", locale: "en-AU" },
        { code: "AED", name: "UAE dirham", locale: "ar-AE" }
    ];

    const LANGUAGES = [
        { code: "en-US", name: "English (United States)" },
        { code: "en-GB", name: "English (United Kingdom)" },
        { code: "en-NG", name: "English (Nigeria)" },
        { code: "en-ZA", name: "English (South Africa)" },
        { code: "fr-FR", name: "French" },
        { code: "es-ES", name: "Spanish" },
        { code: "pt-BR", name: "Portuguese (Brazil)" },
        { code: "ar-SA", name: "Arabic" },
        { code: "hi-IN", name: "Hindi" },
        { code: "sw-KE", name: "Swahili" },
        { code: "yo-NG", name: "Yoruba" },
        { code: "ig-NG", name: "Igbo" },
        { code: "ha-NG", name: "Hausa" },
        { code: "zh-CN", name: "Chinese (Mandarin)" },
        { code: "de-DE", name: "German" },
        { code: "ja-JP", name: "Japanese" }
    ];

    const CLAIM_PATTERNS = [
        { pattern: /\bguaranteed?\b/i, term: "guaranteed", advice: "Remove the guarantee or state the exact conditions." },
        { pattern: /\b100\s?%/i, term: "100%", advice: "A total claim needs evidence and approval." },
        { pattern: /\bcures?\b|\bcuring\b/i, term: "cure", advice: "Only a licensed medicine may claim to cure." },
        { pattern: /\brisk[- ]free\b/i, term: "risk-free", advice: "Explain the real risk or remove the claim." },
        { pattern: /\binstant results?\b/i, term: "instant results", advice: "State a realistic timeframe instead." },
        { pattern: /\bbest in the world\b|\bworld'?s best\b/i, term: "world's best", advice: "Use verifiable evidence or remove it." },
        { pattern: /\bno\.?\s?1\b|\bnumber one\b/i, term: "number one", advice: "Name the source and date, or remove it." },
        { pattern: /\bmiracle\b/i, term: "miracle", advice: "Avoid miracle language." },
        { pattern: /\bclinically proven\b/i, term: "clinically proven", advice: "Cite the study and approval, or remove it." },
        { pattern: /\bpermanent(ly)?\b/i, term: "permanent", advice: "Be specific about duration and conditions." }
    ];

    function hashString(value) {
        const text = String(value);
        let hash = 2166136261;
        for (let i = 0; i < text.length; i += 1) {
            hash ^= text.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return hash >>> 0;
    }

    function mulberry32(seed) {
        let state = seed >>> 0;
        return function () {
            state += 0x6D2B79F5;
            let t = state;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function pick(list, random) {
        if (!Array.isArray(list) || list.length === 0) return "";
        const index = Math.floor(random() * list.length) % list.length;
        return list[index];
    }

    function unique(list) {
        return Array.from(new Set(list.filter(Boolean)));
    }

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };
            return entities[character];
        });
    }

    function capitalise(value) {
        const text = String(value || "").trim();
        if (!text) return "";
        if (/^[A-Z0-9]{2,}/.test(text)) return text;
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    function ensureStop(value) {
        const text = String(value || "").trim();
        if (!text) return "";
        return /[.!?…]$/.test(text) ? text : text + ".";
    }

    function articleFor(value) {
        const text = String(value || "").trim();
        if (!text) return "a";
        return /^[aeiou]/i.test(text) ? "an" : "a";
    }

    function slugify(value) {
        return String(value || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 60) || "golden-advertisement";
    }

    function formatPrice(value, currencyCode) {
        const text = String(value || "").trim();
        if (!text) return "";
        const compact = text.replace(/\s+/g, "");
        if (!/^[₦$€£¥₹]?[0-9][0-9.,]*$/.test(compact)) return text;
        const numeric = Number(compact.replace(/[₦$€£¥₹,]/g, ""));
        const currency = CURRENCIES.find(function (item) {
            return item.code === currencyCode;
        });
        if (!currency || !Number.isFinite(numeric) || numeric <= 0) return text;
        try {
            return new Intl.NumberFormat(currency.locale, {
                style: "currency",
                currency: currency.code,
                minimumFractionDigits: Number.isInteger(numeric) ? 0 : 2,
                maximumFractionDigits: Number.isInteger(numeric) ? 0 : 2
            }).format(numeric);
        } catch (error) {
            return currency.code + " " + text;
        }
    }

    function departmentById(id) {
        return DEPARTMENTS.find(function (item) {
            return item.id === id;
        }) || DEPARTMENTS[0];
    }

    function formatById(id) {
        return FORMATS.find(function (item) {
            return item.id === id;
        }) || FORMATS[0];
    }

    function templateById(id) {
        return TEMPLATES.find(function (item) {
            return item.id === id;
        }) || TEMPLATES[0];
    }

    function videoFormatById(id) {
        return VIDEO_FORMATS.find(function (item) {
            return item.id === id;
        }) || VIDEO_FORMATS[0];
    }

    function findClaims(text) {
        const source = String(text || "");
        const found = [];
        CLAIM_PATTERNS.forEach(function (rule) {
            if (rule.pattern.test(source)) {
                found.push({ term: rule.term, advice: rule.advice });
            }
        });
        return found;
    }

    global.GOLDEN_STUDIO_DATA = {
        version: VERSION,
        departments: DEPARTMENTS,
        formats: FORMATS,
        videoFormats: VIDEO_FORMATS,
        videoEnvironments: VIDEO_ENVIRONMENTS,
        cameraMoves: CAMERA_MOVES,
        templates: TEMPLATES,
        plans: PLANS,
        currencies: CURRENCIES,
        languages: LANGUAGES,
        utils: {
            hashString: hashString,
            mulberry32: mulberry32,
            pick: pick,
            unique: unique,
            clamp: clamp,
            escapeHTML: escapeHTML,
            capitalise: capitalise,
            ensureStop: ensureStop,
            articleFor: articleFor,
            slugify: slugify,
            formatPrice: formatPrice,
            findClaims: findClaims
        },
        departmentById: departmentById,
        formatById: formatById,
        templateById: templateById,
        videoFormatById: videoFormatById
    };
})(typeof window !== "undefined" ? window : globalThis);
