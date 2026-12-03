import { useEffect, useState } from "react";
import SubscriptionWall from "@/components/SubscriptionWall";
import { TRIAL_DAYS } from "@/lib/trial";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import MobileBottomNav from "@/components/MobileBottomNav";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import WorkoutPlayer from "@/components/WorkoutPlayer";
import PremiumWorkoutPage from "@/components/PremiumWorkoutPage";
import { useToast } from "@/hooks/use-toast";
import { buildSession, type WorkoutSession } from "@/data/workoutPrograms";
import type { Goal } from "@/data/workoutLibrary";

const Workout = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeSession, setActiveSession] = useState<{
    isOpen: boolean;
    session: WorkoutSession | null;
  }>({ isOpen: false, session: null });

  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userGoal, setUserGoal] = useState<"lose" | "maintain" | "gain" | null>(null);

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      const { data: subscription } = await supabase
        .from("user_subscriptions")
        .select("plan, is_active, trial_start_date, created_at")
        .eq("user_id", user.id)
        .single();

      // Carrega objetivo do utilizador para alinhar treinos
      const { data: profile } = await supabase
        .from("profiles")
        .select("Objetivo")
        .eq("id", user.id)
        .maybeSingle();
      const goal = (profile?.Objetivo as "lose" | "maintain" | "gain" | undefined) || null;
      setUserGoal(goal);

      if (!subscription) {
        setHasAccess(false);
        setIsLoading(false);
        return;
      }

      const paidPlans = ["essential", "evolution", "personal_trainer"];
      if (paidPlans.includes(subscription.plan || "") && subscription.is_active) {
        setHasAccess(true);
        setIsLoading(false);
        return;
      }

      const trialStart = new Date(subscription.trial_start_date || subscription.created_at);
      const now = new Date();
      const daysPassed = Math.floor((now.getTime() - trialStart.getTime()) / (1000 * 60 * 60 * 24));
      const inTrial = daysPassed < TRIAL_DAYS;

      setHasAccess(inTrial);
      setIsLoading(false);
    } catch (error) {
      console.error("Error checking access:", error);
      setHasAccess(false);
      setIsLoading(false);
    }
  };

  // O objetivo do perfil escolhe a pool, a prescrição e o tempo de descanso.
  // Todas as sessões vêm da biblioteca fechada, por isso têm vídeo garantido.
  const startRealisticWorkout = (type: "home" | "gym" | "kegel") => {
    if (type === "kegel") {
      navigate("/kegel");
      return;
    }

    const goal: Goal = userGoal || "maintain";
    const session = buildSession(goal, type, new Date().getDay());

    setActiveSession({ isOpen: true, session });
  };

  const handleWorkoutComplete = (stats: { totalTime: number; exercisesCompleted: number }) => {
    const finishedSession = activeSession.session;
    setActiveSession({ isOpen: false, session: null });
    toast({
      title: "Treino Concluído! 🏆",
      description: `Parabéns! Completaste ${stats.exercisesCompleted} exercícios em ${Math.floor(stats.totalTime / 60)}m ${stats.totalTime % 60}s.`,
    });

    // Regista o treino concluído para estatísticas/streak (falha silenciosa)
    void (async () => {
      try {
        if (!finishedSession) return;
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const minutes = Math.max(1, Math.round(stats.totalTime / 60));
        const caloriesPerMinute = finishedSession.goal === "lose" ? 8 : finishedSession.goal === "gain" ? 6 : 7;
        const { error } = await supabase.from("workout_history").insert({
          user_id: user.id,
          workout_type: finishedSession.context,
          workout_name: finishedSession.title,
          calories_burned: minutes * caloriesPerMinute,
          duration_seconds: stats.totalTime,
          exercises_completed: stats.exercisesCompleted,
        });
        if (error) console.warn("workout_history insert failed:", error.message);
      } catch (e) {
        console.warn("workout_history insert failed:", e);
      }
    })();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">A carregar...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <div className="container mx-auto px-4 py-8">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full mb-6">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <SubscriptionWall feature="Treinos" />
        </div>
        <MobileBottomNav />
      </div>
    );
  }

  if (activeSession.isOpen) {
    return activeSession.session ? (
      <WorkoutPlayer
        session={activeSession.session}
        exercises={activeSession.session.exercises}
        onClose={() => setActiveSession({ isOpen: false, session: null })}
        onComplete={handleWorkoutComplete}
      />
    ) : null;
  }

  return (
    <>
      <PremiumWorkoutPage 
        onStartWorkout={startRealisticWorkout}
        onClose={() => navigate(-1)}
      />
      <MobileBottomNav />
    </>
  );
};

export default Workout;
