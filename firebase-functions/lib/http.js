"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setCors = setCors;
exports.requireUser = requireUser;
exports.checkDistributedRateLimit = checkDistributedRateLimit;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const admin_1 = require("./admin");
const allowedOrigins = new Set([
    "https://metafitnutri.vercel.app",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
]);
function setCors(req, res) {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
    }
    res.setHeader("Access-Control-Allow-Headers", "authorization, content-type, x-client-info");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    if (req.method === "OPTIONS") {
        res.status(204).end();
        return true;
    }
    return false;
}
async function requireUser(req, res) {
    const header = req.get("authorization") || req.get("Authorization");
    if (!header?.startsWith("Bearer ")) {
        res.status(401).json({ error: "authentication_required" });
        return null;
    }
    try {
        return await admin_1.adminAuth.verifyIdToken(header.slice("Bearer ".length).trim());
    }
    catch {
        res.status(401).json({ error: "invalid_session" });
        return null;
    }
}
async function checkDistributedRateLimit(uid, action, limit, windowMs = 60_000) {
    const now = Date.now();
    const windowId = Math.floor(now / windowMs);
    const key = (0, node_crypto_1.createHash)("sha256").update(`${uid}:${action}:${windowId}`).digest("hex");
    const reference = admin_1.db.collection("rateLimits").doc(key);
    return admin_1.db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(reference);
        const data = snapshot.data();
        if (data && data.resetAt.toMillis() > now && data.count >= limit)
            return false;
        transaction.set(reference, {
            count: data && data.resetAt.toMillis() > now ? data.count + 1 : 1,
            resetAt: firestore_1.Timestamp.fromMillis((windowId + 1) * windowMs),
            expiresAt: firestore_1.Timestamp.fromMillis(now + 24 * 60 * 60 * 1000),
        });
        return true;
    });
}
//# sourceMappingURL=http.js.map