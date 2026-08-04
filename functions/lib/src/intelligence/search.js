"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeEntity = normalizeEntity;
exports.extractEntities = extractEntities;
/**
 * Normalizes an entity value for database storage and lookups.
 * E.g. strips whitespace, lowers case, removes country codes from phones if possible.
 */
function normalizeEntity(type, value) {
    let normalized = value.trim().toLowerCase();
    switch (type) {
        case "phone":
            // Remove all non-numeric chars except leading +
            normalized = normalized.replace(/(?!^\+)[^\d]/g, "");
            break;
        case "url":
            try {
                const url = new URL(normalized.startsWith("http") ? normalized : `https://${normalized}`);
                // Remove trailing slashes and www.
                normalized = url.hostname.replace(/^www\./, "") + url.pathname.replace(/\/$/, "");
            }
            catch (e) {
                // Fallback if parsing fails
                normalized = normalized.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
            }
            break;
        case "domain":
            normalized = normalized.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
            break;
        case "email":
            normalized = normalized.replace(/^mailto:/, "");
            break;
        case "upi":
            // UPI IDs are generally case insensitive, already lowercased
            break;
        case "bank_account":
            // Remove spaces and dashes
            normalized = normalized.replace(/[\s-]/g, "");
            break;
        case "qr":
            break;
    }
    return normalized;
}
/**
 * Extracts entities from raw text.
 */
function extractEntities(text) {
    const entities = [];
    // Phone regex: matches basic international formats
    const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
    const phones = text.match(phoneRegex);
    if (phones) {
        phones.forEach(p => entities.push({ type: "phone", value: p }));
    }
    // URL regex
    const urlRegex = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g;
    const urls = text.match(urlRegex);
    if (urls) {
        urls.forEach(u => entities.push({ type: "url", value: u }));
    }
    // Email regex
    const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
    const emails = text.match(emailRegex);
    if (emails) {
        emails.forEach(e => entities.push({ type: "email", value: e }));
    }
    // UPI Regex (simplified)
    const upiRegex = /[a-zA-Z0-9_.-]+@[a-zA-Z]{3,}/g;
    const upis = text.match(upiRegex);
    if (upis) {
        upis.forEach(u => {
            // Don't double count emails as UPIs
            if (!(emails === null || emails === void 0 ? void 0 : emails.includes(u))) {
                entities.push({ type: "upi", value: u });
            }
        });
    }
    return entities;
}
//# sourceMappingURL=search.js.map