import { Capacitor } from "@capacitor/core";
import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { deleteToken, getMessaging, getToken, isSupported, onMessage } from "firebase/messaging";
import { firebaseApp, firebaseAuth, firestore } from "./client";

const hashToken = async (token: string) => {
  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

const saveToken = async (token: string, platform: string) => {
  const user = firebaseAuth.currentUser;
  if (!user) throw new Error("Inicia sessão antes de ativar as notificações.");
  const tokenId = await hashToken(token);

  await setDoc(doc(firestore, "deviceTokens", tokenId), {
    uid: user.uid,
    token,
    platform,
    enabled: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });

  return tokenId;
};

export const enableFirebaseNotifications = async () => {
  if (Capacitor.isNativePlatform()) {
    const { FirebaseMessaging } = await import("@capacitor-firebase/messaging");
    const permission = await FirebaseMessaging.requestPermissions();
    if (permission.receive !== "granted") return { enabled: false, reason: "permission_denied" };
    const { token } = await FirebaseMessaging.getToken();
    await saveToken(token, Capacitor.getPlatform());
    return { enabled: true, token };
  }

  if (!(await isSupported())) return { enabled: false, reason: "unsupported_browser" };
  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  if (!vapidKey) return { enabled: false, reason: "missing_vapid_key" };

  const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js", {
    scope: "/firebase-cloud-messaging-push-scope",
  });
  const token = await getToken(getMessaging(firebaseApp), {
    vapidKey,
    serviceWorkerRegistration: registration,
  });
  await saveToken(token, "web");
  return { enabled: true, token };
};

export const disableFirebaseNotifications = async () => {
  if (Capacitor.isNativePlatform()) {
    const { FirebaseMessaging } = await import("@capacitor-firebase/messaging");
    const { token } = await FirebaseMessaging.getToken();
    const tokenId = await hashToken(token);
    await deleteDoc(doc(firestore, "deviceTokens", tokenId));
    return;
  }

  if (!(await isSupported())) return;
  const messaging = getMessaging(firebaseApp);
  const token = await getToken(messaging, { vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY });
  if (token) {
    const tokenId = await hashToken(token);
    await deleteDoc(doc(firestore, "deviceTokens", tokenId));
    await deleteToken(messaging);
  }
};

export const listenToFirebaseMessages = (callback: (payload: unknown) => void) => {
  if (Capacitor.isNativePlatform()) {
    let removeListener: (() => void) | undefined;
    import("@capacitor-firebase/messaging").then(({ FirebaseMessaging }) => {
      FirebaseMessaging.addListener("notificationReceived", callback);
      FirebaseMessaging.addListener("notificationActionPerformed", callback);
      removeListener = () => {
        FirebaseMessaging.removeAllListeners();
      };
    });
    return () => removeListener?.();
  }

  return onMessage(getMessaging(firebaseApp), callback);
};
