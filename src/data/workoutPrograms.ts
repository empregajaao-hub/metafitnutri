// Gerador de sessões a partir da biblioteca fechada.
// Nunca devolve exercícios sem vídeo: todos os ids vêm de workoutLibrary.
import {
  getExercise,
  type Goal,
  type LibraryExercise,
  type WorkoutContext,
} from "./workoutLibrary";

export interface ProgramExercise extends LibraryExercise {
  sets: number;
  reps: string;
  rest: number;
  duration: number;
  order: number;
}

export interface WorkoutSession {
  id: string;
  title: string;
  focus: string;
  goal: Goal;
  context: WorkoutContext;
  dayIndex: number;
  week: number;
  exercises: ProgramExercise[];
  estimatedMinutes: number;
}

// Pools por objetivo. Só entram ids que existem na biblioteca com MP4.
const POOLS: Record<Goal, Record<WorkoutContext, string[]>> = {
  lose: {
    home: [
      "polichinelos", "agachamento", "flexao", "burpees", "afundo",
      "agachamento-salto", "abdominal", "elevacao-pelvica", "superman",
    ],
    gym: [
      "esteira", "agachamento-barra", "supino-reto", "puxada-alta", "leg-press",
      "remada-curvada", "abdominal", "polichinelos", "cadeira-extensora",
    ],
  },
  maintain: {
    home: [
      "agachamento", "flexao", "afundo", "elevacao-pelvica", "superman",
      "abdominal", "polichinelos", "agachamento-salto",
    ],
    gym: [
      "agachamento-barra", "supino-reto", "puxada-alta", "levantamento-terra",
      "remada-curvada", "desenvolvimento-ombros", "abdominal", "leg-press",
      "cadeira-extensora",
    ],
  },
  gain: {
    home: [
      "agachamento-salto", "agachamento", "afundo", "flexao", "elevacao-pelvica",
      "burpees", "superman", "abdominal",
    ],
    gym: [
      "agachamento-barra", "levantamento-terra", "supino-reto", "puxada-alta",
      "remada-curvada", "rosca-barra", "triceps-barra", "desenvolvimento-ombros",
      "leg-press",
    ],
  },
};

const RECOVERY: Record<WorkoutContext, string[]> = {
  home: ["superman", "abdominal", "elevacao-pelvica", "agachamento"],
  gym: ["esteira", "superman", "abdominal", "elevacao-pelvica"],
};

const DAY_LABELS = [
  "Recuperação ativa",
  "Sessão A",
  "Sessão B",
  "Sessão C",
  "Sessão D",
  "Sessão E",
  "Corpo completo",
];

const FOCUS: Record<Goal, string> = {
  lose: "Circuito de queima · alta frequência",
  maintain: "Força equilibrada · corpo completo",
  gain: "Força e hipertrofia · progressão de carga",
};

const parseDuration = (reps: string): number => {
  const numbers = reps.match(/\d+/g)?.map(Number) || [];
  if (!numbers.length) return 45;
  const text = reps.toLowerCase();

  // Cardio prescrito em minutos: usa o limite inferior (ex.: 12–15 min → 12 min).
  if (text.includes("minuto")) return (numbers[0] || 10) * 60;
  // Intervalos em segundos: usa o valor indicado.
  if (text.includes("segundo")) return numbers[numbers.length - 1] || 45;

  // Repetições: estima o tempo de execução com tempo sob tensão (~3 s/rep).
  const repsUpper = numbers[numbers.length - 1] || 10;
  return Math.min(90, Math.max(30, Math.round(repsUpper * 3) + 10));
};

export function buildSession(
  goal: Goal,
  context: WorkoutContext,
  dayIndex: number,
  week = 1,
): WorkoutSession {
  const day = ((dayIndex % 7) + 7) % 7;
  const pool = day === 0 ? RECOVERY[context] : POOLS[goal][context];
  const start = (day * 2) % pool.length;
  const count = day === 0 ? pool.length : Math.min(6, pool.length);
  const progression = week >= 3 ? 1 : 0;

  const exercises: ProgramExercise[] = [];
  for (let i = 0; i < count; i += 1) {
    const id = pool[(start + i) % pool.length];
    const exercise = getExercise(id);
    if (!exercise) continue; // defesa: nunca devolver exercício sem vídeo

    const base = exercise.prescription[goal];
    const sets = day === 0 ? Math.max(2, base.sets - 1) : Math.min(5, base.sets + progression);
    const rest = day === 0 ? 30 : Math.max(20, base.rest - (week >= 2 && goal === "lose" ? 5 : 0));

    exercises.push({
      ...exercise,
      sets,
      reps: day === 0 ? `Leve · ${base.reps}` : base.reps,
      rest,
      duration: parseDuration(base.reps),
      order: exercises.length + 1,
    });
  }

  const estimatedMinutes = Math.max(
    8,
    Math.round(
      exercises.reduce((total, item) => total + item.duration * item.sets + item.rest * (item.sets - 1), 0) / 60,
    ),
  );

  return {
    id: `${goal}-${context}-${day}-w${week}`,
    title: DAY_LABELS[day],
    focus: FOCUS[goal],
    goal,
    context,
    dayIndex: day,
    week,
    exercises,
    estimatedMinutes,
  };
}

export function buildWeek(goal: Goal, context: WorkoutContext, week = 1): WorkoutSession[] {
  return Array.from({ length: 7 }, (_, day) => buildSession(goal, context, day, week));
}

export const GOAL_LABELS: Record<Goal, string> = {
  lose: "Perder peso",
  maintain: "Manter forma",
  gain: "Ganhar massa",
};
