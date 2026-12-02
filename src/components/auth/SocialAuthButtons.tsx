import { Apple, Chrome, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFirebaseAuth } from "@/contexts/FirebaseAuthContext";

export const SocialAuthButtons = () => {
  const { loading, error, signInWithGoogle, signInWithApple } = useFirebaseAuth();

  return (
    <div className="space-y-3" aria-live="polite">
      <div className="grid gap-3 sm:grid-cols-2">
        <Button type="button" variant="outline" className="min-h-12 gap-2" disabled={loading} onClick={signInWithGoogle}>
          {loading ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Chrome className="h-5 w-5" />}
          Continuar com Google
        </Button>
        <Button type="button" variant="outline" className="min-h-12 gap-2" disabled={loading} onClick={signInWithApple}>
          {loading ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Apple className="h-5 w-5" />}
          Continuar com Apple
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
};
