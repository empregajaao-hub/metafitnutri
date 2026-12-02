import { db } from "./admin";

export async function hasActiveEntitlement(uid: string): Promise<boolean> {
  const snapshot = await db.collection("subscriptions").doc(uid).get();
  if (!snapshot.exists) return false;

  const subscription = snapshot.data();
  if (!subscription) return false;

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
