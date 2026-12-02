"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasActiveEntitlement = hasActiveEntitlement;
const admin_1 = require("./admin");
async function hasActiveEntitlement(uid) {
    const snapshot = await admin_1.db.collection("subscriptions").doc(uid).get();
    if (!snapshot.exists)
        return false;
    const subscription = snapshot.data();
    if (!subscription)
        return false;
    const now = Date.now();
    const trialStart = subscription.trialStartDate?.toMillis?.();
    const trialActive = typeof trialStart === "number" && now < trialStart + 7 * 24 * 60 * 60 * 1000;
    const endDate = subscription.endDate?.toMillis?.();
    const paidActive = subscription.isActive === true
        && subscription.plan !== "free"
        && typeof endDate === "number"
        && endDate > now;
    return trialActive || paidActive;
}
//# sourceMappingURL=entitlements.js.map