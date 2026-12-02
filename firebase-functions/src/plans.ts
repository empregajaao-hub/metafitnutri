export const PLAN_CATALOG = {
  essential: { monthlyPrice: 2500 },
  evolution: { monthlyPrice: 5000 },
  personal_trainer: { monthlyPrice: 15000 },
} as const;

export type PaidPlanId = keyof typeof PLAN_CATALOG;

export function expectedAmount(planId: unknown, months: unknown): number | null {
  if (typeof planId !== "string" || !(planId in PLAN_CATALOG)) return null;
  const duration = Number(months);
  if (!Number.isInteger(duration) || duration < 1 || duration > 12) return null;
  return PLAN_CATALOG[planId as PaidPlanId].monthlyPrice * duration;
}
