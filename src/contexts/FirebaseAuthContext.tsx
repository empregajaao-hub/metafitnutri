import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseAuth, firestore } from "@/integrations/firebase/client";
import {
  completeRedirectSignIn,
  firebaseAuthErrorMessage,
  logoutFromFirebase,
  signInWithApple,
  signInWithGoogle,
} from "@/integrations/firebase/auth";

interface FirebaseAuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue | null>(null);

export const FirebaseAuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (nextUser) => {
      setUser(nextUser);
      setLoading(false);

      if (nextUser) {
        try {
          await setDoc(doc(firestore, "profiles", nextUser.uid), {
            email: nextUser.email,
            displayName: nextUser.displayName,
            photoUrl: nextUser.photoURL,
            updatedAt: serverTimestamp(),
            createdAt: nextUser.metadata.creationTime
              ? new Date(nextUser.metadata.creationTime)
              : serverTimestamp(),
          }, { merge: true });
        } catch (profileError) {
          console.error("Unable to synchronize Firebase profile", profileError);
        }
      }
    });

    completeRedirectSignIn().catch((redirectError) => {
      setError(firebaseAuthErrorMessage(redirectError));
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const runSignIn = useCallback(async (provider: "google" | "apple") => {
    setError(null);
    setLoading(true);
    try {
      if (provider === "google") await signInWithGoogle();
      else await signInWithApple();
    } catch (signInError) {
      setError(firebaseAuthErrorMessage(signInError));
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await logoutFromFirebase();
  }, []);

  const value = useMemo<FirebaseAuthContextValue>(() => ({
    user,
    loading,
    error,
    signInWithGoogle: () => runSignIn("google"),
    signInWithApple: () => runSignIn("apple"),
    logout,
    clearError: () => setError(null),
  }), [user, loading, error, runSignIn, logout]);

  return <FirebaseAuthContext.Provider value={value}>{children}</FirebaseAuthContext.Provider>;
};

export const useFirebaseAuth = () => {
  const context = useContext(FirebaseAuthContext);
  if (!context) throw new Error("useFirebaseAuth must be used inside FirebaseAuthProvider");
  return context;
};
