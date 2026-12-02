import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, db } from "./admin";
import { messaging } from "./messagingAdmin";

interface DeviceToken {
  uid: string;
  token: string;
  enabled: boolean;
}

async function tokensForUsers(userIds?: string[]): Promise<DeviceToken[]> {
  let query: FirebaseFirestore.Query = db.collection("deviceTokens").where("enabled", "==", true);
  if (userIds?.length) query = query.where("uid", "in", userIds.slice(0, 30));
  const snapshot = await query.limit(500).get();
  return snapshot.docs.map((document) => ({ id: document.id, ...document.data() } as unknown as DeviceToken & { id: string }));
}

async function sendAndCleanup(tokens: DeviceToken[], title: string, body: string, url: string) {
  if (!tokens.length) return { sent: 0, failed: 0 };
  const response = await messaging.sendEachForMulticast({
    tokens: tokens.map((item) => item.token),
    notification: { title, body },
    data: { url },
  });

  const invalidIds: string[] = [];
  response.responses.forEach((result, index) => {
    const code = result.error?.code;
    if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") {
      const item = tokens[index] as DeviceToken & { id?: string };
      if (item.id) invalidIds.push(item.id);
    }
  });
  await Promise.all(invalidIds.map((id) => db.collection("deviceTokens").doc(id).delete()));
  return { sent: response.successCount, failed: response.failureCount };
}

export const sendAdminNotification = onCall(async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "authentication_required");
  const token = await adminAuth.getUser(request.auth.uid);
  if (token.customClaims?.admin !== true) throw new HttpsError("permission-denied", "admin_required");

  const { title, message, audience = "all", url = "/" } = request.data || {};
  if (typeof title !== "string" || !title.trim() || title.length > 120 ||
      typeof message !== "string" || !message.trim() || message.length > 1000 ||
      typeof audience !== "string" || typeof url !== "string" || !url.startsWith("/")) {
    throw new HttpsError("invalid-argument", "invalid_notification");
  }

  let userIds: string[] | undefined;
  if (audience.startsWith("user:")) {
    userIds = [audience.slice(5)];
  } else if (audience !== "all") {
    const plan = audience === "premium" ? null : audience;
    const subscriptions = plan
      ? await db.collection("subscriptions").where("plan", "==", plan).where("isActive", "==", true).get()
      : await db.collection("subscriptions").where("plan", "!=", "free").where("isActive", "==", true).get();
    userIds = subscriptions.docs.map((document) => document.id).slice(0, 30);
  }

  const tokens = await tokensForUsers(userIds);
  const result = await sendAndCleanup(tokens, title.trim(), message.trim(), url);
  const notification = await db.collection("notifications").add({
    title: title.trim(),
    message: message.trim(),
    audience,
    url,
    sentBy: request.auth.uid,
    readBy: [],
    createdAt: FieldValue.serverTimestamp(),
  });

  return { ...result, notificationId: notification.id };
});

export const markNotificationRead = onCall(async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "authentication_required");
  const { notificationId } = request.data || {};
  if (typeof notificationId !== "string" || !notificationId) {
    throw new HttpsError("invalid-argument", "notification_id_required");
  }

  const reference = db.collection("notifications").doc(notificationId);
  const snapshot = await reference.get();
  if (!snapshot.exists) throw new HttpsError("not-found", "notification_not_found");

  const notification = snapshot.data()!;
  if (notification.audience !== "all") {
    if (notification.audience === `user:${request.auth.uid}`) {
      // Direct audience is valid.
    } else {
      const subscription = await db.collection("subscriptions").doc(request.auth.uid).get();
      const plan = subscription.data()?.plan;
      const matchesPlan = notification.audience === plan;
      const matchesPremium = notification.audience === "premium" && plan && plan !== "free";
      if (!matchesPlan && !matchesPremium) throw new HttpsError("permission-denied", "invalid_audience");
    }
  }

  await reference.update({ readBy: FieldValue.arrayUnion(request.auth.uid) });
  return { ok: true };
});

export const sendScheduledNotifications = onSchedule({
  schedule: "every 5 minutes",
  timeZone: "Africa/Luanda",
  maxInstances: 1,
}, async () => {
  const now = new Date();
  const time = new Intl.DateTimeFormat("pt-AO", {
    timeZone: "Africa/Luanda",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  const deliveryId = `scheduled:${time}`;
  const delivery = db.collection("notificationDeliveries").doc(deliveryId);
  const snapshot = await delivery.get();
  if (snapshot.exists) return;

  const preferences = await db.collection("notificationPreferences").limit(200).get();
  let sent = 0;
  let failed = 0;

  for (const preference of preferences.docs) {
    const data = preference.data();
    const schedules: Array<{ enabled: boolean; times: string[]; title: string; body: string }> = [
      { enabled: data.waterReminders === true, times: ["08:00", "11:00", "14:00", "17:00", "20:00"], title: "Hora de Hidratar!", body: "Bebe água agora e mantém o teu corpo saudável." },
      { enabled: data.mealReminders === true, times: ["07:30", "12:30", "15:30", "19:00"], title: "Hora da Refeição", body: "Lembra-te da tua próxima refeição e do teu objetivo." },
      { enabled: data.motivation === true, times: ["08:00"], title: "Motivação Diária", body: "A consistência vence a perfeição. Continua hoje!" },
    ];

    for (const schedule of schedules) {
      if (!schedule.enabled || !schedule.times.includes(time)) continue;
      const tokens = await tokensForUsers([preference.id]);
      const result = await sendAndCleanup(tokens, schedule.title, schedule.body, "/");
      sent += result.sent;
      failed += result.failed;
    }
  }

  await delivery.set({ time, sent, failed, createdAt: FieldValue.serverTimestamp() });
});
