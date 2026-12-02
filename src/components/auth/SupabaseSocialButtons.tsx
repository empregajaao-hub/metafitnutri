import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type Provider = "google" | "apple";

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 4 1.5l2.7-2.7C16.9 3 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4 9.6-9.8 0-.7-.1-1.3-.2-2H12z" />
    <path fill="#34A853" d="M3.6 7.3 7 9.8c.9-2.6 3-3.8 5-3.8 1.9 0 3.2.8 4 1.5l2.7-2.7C16.9 3 14.6 2 12 2 8.2 2 4.9 4.2 3.6 7.3z" />
    <path fill="#FBBC05" d="M12 22c2.6 0 4.8-.9 6.4-2.3l-3-2.5c-.8.6-2 1-3.4 1-2.4 0-4.4-1.6-5.1-3.8l-3.3 2.5C4.9 19.7 8.1 22 12 22z" />
    <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.3-.2-2H12v3.9h5.5c-.3 1.2-1.1 2.2-2.1 2.8l3 2.5c1.8-1.6 3.2-4 3.2-7.2z" />
  </svg>
);

export const SupabaseSocialButtons = () => {
  const [loading, setLoading] = useState<Provider | null>(null);
  const { toast } = useToast();

  const signIn = async (provider: Provider) => {
    setLoading(provider);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/`,
        queryParams: provider === "google" ? { prompt: "select_account" } : undefined,
      },
    });

    if (error) {
      toast({
        title: `Não foi possível entrar com ${provider === "google" ? "Google" : "Apple"}`,
        description: error.message.includes("provider")
          ? "Este método ainda não está ativado no projeto."
          : error.message,
        variant: "destructive",
      });
      setLoading(null);
    }
    // Em sucesso o utilizador é redirecionado para o provedor.
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-border/60" />
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">ou continuar com</span>
        <div className="h-px flex-1 bg-border/60" />
      </div>
      <div className="grid grid-cols-1 gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-12 gap-3 bg-white text-slate-900 hover:bg-slate-50"
          disabled={loading !== null}
          onClick={() => signIn("google")}
        >
          <GoogleIcon />
          {loading === "google" ? "A abrir Google..." : "Continuar com Google"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-12 gap-3"
          disabled={loading !== null}
          onClick={() => signIn("apple")}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
            <path d="M17.05 12.54c-.03-2.9 2.37-4.3 2.48-4.37-1.35-1.98-3.46-2.25-4.2-2.28-1.79-.18-3.5 1.05-4.4 1.05-.91 0-2.32-1.03-3.81-1-1.96.03-3.77 1.14-4.78 2.9-2.04 3.54-.52 8.78 1.46 11.65.97 1.4 2.13 2.97 3.65 2.91 1.47-.06 2.02-.94 3.8-.94s2.27.94 3.82.91c1.58-.03 2.58-1.42 3.55-2.83 1.11-1.62 1.56-3.19 1.59-3.27-.04-.01-3.05-1.17-3.08-4.63zM14.14 4.1c.81-.98 1.36-2.34 1.21-3.7-1.17.05-2.58.78-3.42 1.76-.75.87-1.4 2.25-1.23 3.58 1.3.1 2.63-.66 3.44-1.64z" />
          </svg>
          {loading === "apple" ? "A abrir Apple..." : "Continuar com Apple"}
        </Button>
      </div>
    </div>
  );
};
