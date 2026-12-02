// Compatibilidade para componentes antigos que procuram animações por nome.
// A fonte única é workoutLibrary: todos os assets aqui são MP4/WebP reais.
import {
  findExerciseByName,
  workoutLibrary,
  type Goal,
  type LibraryExercise,
} from "./workoutLibrary";

export type ExerciseAssetKind = "video";

export interface ExerciseAsset {
  id: string;
  url: string;
  kind: ExerciseAssetKind;
  poster: string;
  aliases: string[];
  goals: Array<"lose" | "maintain" | "gain">;
}

const toAsset = (exercise: LibraryExercise): ExerciseAsset => ({
  id: exercise.id,
  url: exercise.video,
  kind: "video",
  poster: exercise.poster,
  aliases: [exercise.name, ...exercise.aliases],
  goals: (Object.keys(exercise.priority) as Goal[]).filter(
    (goal) => exercise.priority[goal] > 0,
  ),
});

export const exerciseAssets: ExerciseAsset[] = workoutLibrary.map(toAsset);

export function findExerciseAsset(name: string): ExerciseAsset | undefined {
  const exercise = findExerciseByName(name);
  return exercise ? toAsset(exercise) : undefined;
}

export function goalPriority(exerciseName: string, goal: Goal | null | undefined): number {
  if (!goal) return 0;
  const exercise = findExerciseByName(exerciseName);
  return exercise ? exercise.priority[goal] : 0;
}
