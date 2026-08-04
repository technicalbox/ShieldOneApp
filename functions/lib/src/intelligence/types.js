"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitReportSchema = exports.SCAM_TYPES = void 0;
const zod_1 = require("zod");
exports.SCAM_TYPES = [
    "phishing",
    "impersonation",
    "advance_fee",
    "fake_job",
    "lottery",
    "tech_support",
    "romance",
    "investment",
    "courier",
    "custom_duty",
    "kyc",
    "other",
];
exports.submitReportSchema = zod_1.z.object({
    scam_type: zod_1.z.enum(exports.SCAM_TYPES),
    title: zod_1.z.string().min(5).max(100),
    description: zod_1.z.string().min(20).max(2000),
    evidence_urls: zod_1.z.array(zod_1.z.string().url()).optional(),
    phone_numbers: zod_1.z.array(zod_1.z.string()).optional(),
    email_addresses: zod_1.z.array(zod_1.z.string().email()).optional(),
    bank_accounts: zod_1.z.array(zod_1.z.string()).optional(),
    upi_ids: zod_1.z.array(zod_1.z.string()).optional(),
    urls: zod_1.z.array(zod_1.z.string().url()).optional(),
    region: zod_1.z.string().optional(),
    language: zod_1.z.string().default("en"),
    linked_scan_id: zod_1.z.string().uuid().optional(),
});
//# sourceMappingURL=types.js.map