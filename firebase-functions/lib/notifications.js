"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendScheduledNotifications = exports.markNotificationRead = exports.sendAdminNotification = void 0;
const https_1 = require("firebase-functions/v2/https");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const firestore_1 = require("firebase-admin/firestore");
const admin_1 = require("./admin");
const messagingAdmin_1 = require("./messagingAdmin");
async function tokensForUsers(userIds) {
    let query = admin_1.db.collection("deviceTokens").where("enabled", "==", true);
    if (userIds?.length)
        query = query.where("uid", "in", userIds.slice(0, 30));
    const snapshot = await query.limit(500).get();
    return snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
}
async function sendAndCleanup(tokens, title, body, url) {
    if (!tokens.length)
        return { sent: 0, failed: 0 };
    const response = await messagingAdmin_1.messaging.sendEachForMulticast({
        tokens: tokens.map((item) => item.token),
        notification: { title, body },
        data: { url },
    });
    const invalidIds = [];
    response.responses.forEach((result, index) => {
        const code = result.error?.code;
        if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") {
            const item = tokens[index];
            if (item.id)
                invalidIds.push(item.id);
        }
    });
    await Promise.all(invalidIds.map((id) => admin_1.db.collection("deviceTokens").doc(id).delete()));
    return { sent: response.successCount, failed: response.failureCount };
}
exports.sendAdminNotification = (0, https_1.onCall)(async (request) => {
    if (!request.auth)
        throw new https_1.HttpsError("unauthenticated", "authentication_required");
    const token = await admin_1.adminAuth.getUser(request.auth.uid);
    if (token.customClaims?.admin !== true)
        throw new https_1.HttpsError("permission-denied", "admin_required");
    const { title, message, audience = "all", url = "/" } = request.data || {};
    if (typeof title !== "string" || !title.trim() || title.length > 120 ||
        typeof message !== "string" || !message.trim() || message.length > 1000 ||
        typeof audience !== "string" || typeof url !== "string" || !url.startsWith("/")) {
        throw new https_1.HttpsError("invalid-argument", "invalid_notification");
    }
    let userIds;
    if (audience.startsWith("user:")) {
        userIds = [audience.slice(5)];
    }
    else if (audience !== "all") {
        const plan = audience === "premium" ? null : audience;
        const subscriptions = plan
            ? await admin_1.db.collection("subscriptions").where("plan", "==", plan).where("isActive", "==", true).get()
            : await admin_1.db.collection("subscriptions").where("plan", "!=", "free").where("isActive", "==", true).get();
        userIds = subscriptions.docs.map((document) => document.id).slice(0, 30);
    }
    const tokens = await tokensForUsers(userIds);
    const result = await sendAndCleanup(tokens, title.trim(), message.trim(), url);
    const notification = await admin_1.db.collection("notifications").add({
        title: title.trim(),
        message: message.trim(),
        audience,
        url,
        sentBy: request.auth.uid,
        readBy: [],
        createdAt: firestore_1.FieldValue.serverTimestamp(),
    });
    return { ...result, notificationId: notification.id };
});
exports.markNotificationRead = (0, https_1.onCall)(async (request) => {
    if (!request.auth)
        throw new https_1.HttpsError("unauthenticated", "authentication_required");
    const { notificationId } = request.data || {};
    if (typeof notificationId !== "string" || !notificationId) {
        throw new https_1.HttpsError("invalid-argument", "notification_id_required");
    }
    const reference = admin_1.db.collection("notifications").doc(notificationId);
    const snapshot = await reference.get();
    if (!snapshot.exists)
        throw new https_1.HttpsError("not-found", "notification_not_found");
    const notification = snapshot.data();
    if (notification.audience !== "all") {
        if (notification.audience === `user:${request.auth.uid}`) {
            // Direct audience is valid.
        }
        else {
            const subscription = await admin_1.db.collection("subscriptions").doc(request.auth.uid).get();
            const plan = subscription.data()?.plan;
            const matchesPlan = notification.audience === plan;
            const matchesPremium = notification.audience === "premium" && plan && plan !== "free";
            if (!matchesPlan && !matchesPremium)
                throw new https_1.HttpsError("permission-denied", "invalid_audience");
        }
    }
    await reference.update({ readBy: firestore_1.FieldValue.arrayUnion(request.auth.uid) });
    return { ok: true };
});
exports.sendScheduledNotifications = (0, scheduler_1.onSchedule)({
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
    const delivery = admin_1.db.collection("notificationDeliveries").doc(deliveryId);
    const snapshot = await delivery.get();
    if (snapshot.exists)
        return;
    const preferences = await admin_1.db.collection("notificationPreferences").limit(200).get();
    let sent = 0;
    let failed = 0;
    for (const preference of preferences.docs) {
        const data = preference.data();
        const schedules = [
            { enabled: data.waterReminders === true, times: ["08:00", "11:00", "14:00", "17:00", "20:00"], title: "Hora de Hidratar!", body: "Bebe água agora e mantém o teu corpo saudável." },
            { enabled: data.mealReminders === true, times: ["07:30", "12:30", "15:30", "19:00"], title: "Hora da Refeição", body: "Lembra-te da tua próxima refeição e do teu objetivo." },
            { enabled: data.motivation === true, times: ["08:00"], title: "Motivação Diária", body: "A consistência vence a perfeição. Continua hoje!" },
        ];
        for (const schedule of schedules) {
            if (!schedule.enabled || !schedule.times.includes(time))
                continue;
            const tokens = await tokensForUsers([preference.id]);
            const result = await sendAndCleanup(tokens, schedule.title, schedule.body, "/");
            sent += result.sent;
            failed += result.failed;
        }
    }
    await delivery.set({ time, sent, failed, createdAt: firestore_1.FieldValue.serverTimestamp() });
});
//# sourceMappingURL=notifications.js.map