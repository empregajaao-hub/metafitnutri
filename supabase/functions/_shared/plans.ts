export const PLAN_CATALOG = {
  essential: { monthlyPrice: 2500 },
  evolution: { monthlyPrice: 5000 },
  personal_trainer: { monthlyPrice: 15000 },
} as const;

export type PaidPlanId = keyof typeof PLAN_CATALOG;

export function getPaidPlan(planId: unknown) {
  return typeof planId === "string" && planId in PLAN_CATALOG
    ? PLAN_CATALOG[planId as PaidPlanId]
    : null;
}

export function getExpectedAmount(planId: unknown, months: unknown): number | null {
  const plan = getPaidPlan(planId);
  const duration = Number(months);

  if (!plan || !Number.isInteger(duration) || duration < 1 || duration > 12) {
    return null;
  }

  return plan.monthlyPrice * duration;
}
