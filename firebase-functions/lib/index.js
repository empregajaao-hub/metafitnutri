"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthCheck = exports.markNotificationRead = exports.sendScheduledNotifications = exports.sendAdminNotification = exports.analyzeMeal = void 0;
const v2_1 = require("firebase-functions/v2");
const https_1 = require("firebase-functions/v2/https");
(0, v2_1.setGlobalOptions)({ region: "africa-south1" });
var analyzeMeal_1 = require("./analyzeMeal");
Object.defineProperty(exports, "analyzeMeal", { enumerable: true, get: function () { return analyzeMeal_1.analyzeMeal; } });
var notifications_1 = require("./notifications");
Object.defineProperty(exports, "sendAdminNotification", { enumerable: true, get: function () { return notifications_1.sendAdminNotification; } });
Object.defineProperty(exports, "sendScheduledNotifications", { enumerable: true, get: function () { return notifications_1.sendScheduledNotifications; } });
Object.defineProperty(exports, "markNotificationRead", { enumerable: true, get: function () { return notifications_1.markNotificationRead; } });
exports.healthCheck = (0, https_1.onRequest)((req, res) => {
    res.json({ ok: true, service: "metafit-firebase-functions" });
});
//# sourceMappingURL=index.js.map