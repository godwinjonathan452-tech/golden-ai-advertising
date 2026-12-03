/*
 * GOLDEN AI ADVERTISING STUDIO — integration descriptor.
 *
 * Read-only. No network, authentication, credits or payment call is made.
 * A future GOLDEN DIGITAL host can inspect this object to decide what to
 * embed, without the standalone application claiming a connection that
 * does not exist.
 */
(function (global) {
    "use strict";

    const descriptor = {
        product: "GOLDEN AI ADVERTISING STUDIO",
        version: "1.2.1",
        mode: "standalone-local",
        storage: "localStorage",
        auth: { status: "not-connected" },
        credits: { status: "not-connected", freeUses: "not-active" },
        payments: {
            status: "not-connected",
            currencies: ["NGN", "USD", "GBP", "EUR"]
        },
        ai: {
            text: "not-connected",
            image: "not-connected",
            video: "not-connected",
            voice: "not-connected"
        },
        marketplace: { status: "draft-only" },
        goldenDigital: {
            status: "separate-repository",
            merge: "not-approved"
        }
    };

    Object.freeze(descriptor.auth);
    Object.freeze(descriptor.credits);
    Object.freeze(descriptor.payments);
    Object.freeze(descriptor.ai);
    Object.freeze(descriptor.marketplace);
    Object.freeze(descriptor.goldenDigital);
    Object.freeze(descriptor);

    global.GOLDEN_ADVERTISING_INTEGRATION = descriptor;
})(typeof window !== "undefined" ? window : globalThis);
