import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { TRIAL_DAYS } from "@/lib/trial";

export const useSubscriptionGuard = () => {
  const [isExpired, setIsExpired] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [subscription, setSubscription] = useState<any>(null);

  const checkStatus = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsLoggedIn(false);
        setIsLoading(false);
        return;
      }
      setIsLoggedIn(true);

      const now = new Date();

      const { data: sub } = await supabase
        .from("user_subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!sub) {
        // Contas antigas (anteriores ao trigger handle_new_user) podem não ter
        // linha de subscrição. Criar agora o trial gratuito em vez de bloquear
        // o utilizador num redirect infinito para /subscription.
        const { data: created, error: createError } = await supabase
          .from("user_subscriptions")
          .insert({
            user_id: user.id,
            plan: "free",
            is_active: true,
            trial_start_date: now.toISOString(),
          })
          .select()
          .maybeSingle();

        if (createError || !created) {
          // Sem permissão para inserir (ou corrido em paralelo): não bloquear.
          console.error("Não foi possível criar subscrição inicial:", createError);
          setIsExpired(false);
          setIsLoading(false);
          return;
        }

        setSubscription(created);
        setIsExpired(false);
        setIsLoading(false);
        return;
      }

      setSubscription(sub);
      
      // Lógica de Trial (TRIAL_DAYS dias)
      const trialStart = new Date(sub.trial_start_date || sub.created_at || now.toISOString());
      const trialEnd = new Date(trialStart);
      trialEnd.setDate(trialEnd.getDate() + TRIAL_DAYS);
      const isTrialActive = now <= trialEnd;

      // Lógica de Plano Pago
      const hasActivePaid = sub.is_active && 
                           sub.plan !== "free" && 
                           !!sub.end_date && 
                           new Date(sub.end_date) > now;

      // Está expirado se não tiver trial ativo nem plano pago ativo
      setIsExpired(!hasActivePaid && !isTrialActive);
    } catch (error) {
      console.error("Error in useSubscriptionGuard:", error);
      setIsExpired(false); // Em caso de erro, permitimos o acesso para não bloquear utilizadores por falhas técnicas
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();

    let channel: ReturnType<typeof supabase.channel> | null = null;
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      channel = supabase
        .channel(`subscription-guard-${user.id}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "user_subscriptions", filter: `user_id=eq.${user.id}` },
          () => checkStatus(),
        )
        .subscribe();
    });

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [checkStatus]);

  return { isExpired, isLoading, isLoggedIn, subscription, refreshStatus: checkStatus };
};
