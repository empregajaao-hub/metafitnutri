/* Firebase Cloud Messaging worker. Public Web config only; never add Admin credentials. */
importScripts("https://www.gstatic.com/firebasejs/12.6.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.6.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB_36pB8jXUr_UBr5cOdSA-2HGu4h03wqM",
  authDomain: "metafit-nutri.firebaseapp.com",
  projectId: "metafit-nutri",
  storageBucket: "metafit-nutri.firebasestorage.app",
  messagingSenderId: "604694331717",
  appId: "1:604694331717:web:e95011d2821d4c31773e2c",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notification = payload.notification || payload.data || {};
  const title = notification.title || "METAFIT Nutri";
  const target = payload.data?.url || "/";

  self.registration.showNotification(title, {
    body: notification.body || notification.message || "Tens uma nova notificação.",
    icon: "/logo.png",
    badge: "/logo.png",
    data: { url: target },
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin);
  if (target.origin !== self.location.origin) return;

  event.waitUntil((async () => {
    const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clients) {
      if (client.url === target.href && "focus" in client) return client.focus();
    }
    return self.clients.openWindow ? self.clients.openWindow(target.href) : undefined;
  })());
});
