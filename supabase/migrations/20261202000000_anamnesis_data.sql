-- Persist the full anamnesis used by plans, workouts and nutrition.
alter table public.profiles
  add column if not exists anamnesis_data jsonb,
  add column if not exists peso_meta numeric;

comment on column public.profiles.anamnesis_data is
  'Respostas completas da anamnese: saúde, lesões, restrições, rotina e contexto de treino.';
