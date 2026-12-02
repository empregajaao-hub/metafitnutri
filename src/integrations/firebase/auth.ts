import { Capacitor } from "@capacitor/core";
import {
  GoogleAuthProvider,
  OAuthProvider,
  browserLocalPersistence,
  getRedirectResult,
  setPersistence,
  signInWithPopup,
  signOut,
  type UserCredential,
} from "firebase/auth";
import { firebaseAuth } from "./client";

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const appleProvider = new OAuthProvider("apple.com");
appleProvider.addScope("email");
appleProvider.addScope("name");

type SocialProvider = "google" | "apple";

const signIn = async (provider: SocialProvider): Promise<UserCredential | null> => {
  await setPersistence(firebaseAuth, browserLocalPersistence);

  if (Capacitor.isNativePlatform()) {
    const { FirebaseAuthentication } = await import("@capacitor-firebase/authentication");
    if (provider === "google") await FirebaseAuthentication.signInWithGoogle();
    else await FirebaseAuthentication.signInWithApple();
    return null;
  }

  return signInWithPopup(firebaseAuth, provider === "google" ? googleProvider : appleProvider);
};

export const signInWithGoogle = () => signIn("google");
export const signInWithApple = () => signIn("apple");
export const completeRedirectSignIn = () => getRedirectResult(firebaseAuth);
export const logoutFromFirebase = async () => {
  if (Capacitor.isNativePlatform()) {
    const { FirebaseAuthentication } = await import("@capacitor-firebase/authentication");
    await FirebaseAuthentication.signOut();
  }
  await signOut(firebaseAuth);
};

export const firebaseAuthErrorMessage = (error: unknown) => {
  const code = typeof error === "object" && error && "code" in error
    ? String(error.code)
    : "";

  const messages: Record<string, string> = {
    "auth/popup-closed-by-user": "A janela de autenticação foi fechada antes de concluir.",
    "auth/popup-blocked": "O navegador bloqueou a janela de autenticação. Permita pop-ups e tente novamente.",
    "auth/cancelled-popup-request": "Pedido de autenticação cancelado.",
    "auth/network-request-failed": "Falha de ligação. Verifica a internet e tenta novamente.",
    "auth/account-exists-with-different-credential": "Já existe uma conta com este email. Entra primeiro com o método original para associar o novo provedor.",
    "auth/unauthorized-domain": "Este domínio ainda não foi autorizado no Firebase Authentication.",
    "auth/operation-not-allowed": "Este método de login ainda não foi ativado no Firebase.",
  };

  return messages[code] || "Não foi possível concluir a autenticação. Tenta novamente.";
};
