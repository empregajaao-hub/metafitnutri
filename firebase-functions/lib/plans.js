"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLAN_CATALOG = void 0;
exports.expectedAmount = expectedAmount;
exports.PLAN_CATALOG = {
    essential: { monthlyPrice: 2500 },
    evolution: { monthlyPrice: 5000 },
    personal_trainer: { monthlyPrice: 15000 },
};
function expectedAmount(planId, months) {
    if (typeof planId !== "string" || !(planId in exports.PLAN_CATALOG))
        return null;
    const duration = Number(months);
    if (!Number.isInteger(duration) || duration < 1 || duration > 12)
        return null;
    return exports.PLAN_CATALOG[planId].monthlyPrice * duration;
}
//# sourceMappingURL=plans.js.map