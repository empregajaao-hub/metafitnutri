import { setGlobalOptions } from "firebase-functions/v2";
import { onRequest } from "firebase-functions/v2/https";

setGlobalOptions({ region: "africa-south1" });

export { analyzeMeal } from "./analyzeMeal";
export { sendAdminNotification, sendScheduledNotifications, markNotificationRead } from "./notifications";

export const healthCheck = onRequest((req, res) => {
  res.json({ ok: true, service: "metafit-firebase-functions" });
});
