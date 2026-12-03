-- Workout history: registra treinos concluídos (casa/ginásio) para
-- estatísticas, streak e gamificação na página de Treinos.
-- O frontend lê completed_at + calories_burned e grava ao concluir um treino.

CREATE TABLE IF NOT EXISTS public.workout_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workout_type TEXT NOT NULL DEFAULT 'home',
  workout_name TEXT,
  calories_burned INTEGER NOT NULL DEFAULT 0,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  exercises_completed INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.workout_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own workout history" ON public.workout_history;
CREATE POLICY "Users can view own workout history"
  ON public.workout_history FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own workout history" ON public.workout_history;
CREATE POLICY "Users can insert own workout history"
  ON public.workout_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS workout_history_user_completed_idx
  ON public.workout_history (user_id, completed_at DESC);
