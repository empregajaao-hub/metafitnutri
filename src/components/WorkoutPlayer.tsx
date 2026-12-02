import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Pause, Play, SkipForward, Info, Timer, Flame, Layers3 } from "lucide-react";
import PremiumExerciseVideo from "./PremiumExerciseVideo";
import PersonalTrainerMode from "./PersonalTrainerMode";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ProgramExercise, WorkoutSession } from "@/data/workoutPrograms";
import { GOAL_LABELS } from "@/data/workoutPrograms";

interface WorkoutPlayerProps {
  exercises: ProgramExercise[];
  session?: WorkoutSession;
  onComplete: (stats: { totalTime: number; exercisesCompleted: number }) => void;
  onClose: () => void;
}

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const WorkoutPlayer: React.FC<WorkoutPlayerProps> = ({ exercises, session, onComplete, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(exercises[0]?.duration || 30);
  const [isResting, setIsResting] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showTechnique, setShowTechnique] = useState(false);
  const reduceMotion = useReducedMotion();

  const current = exercises[currentIndex];
  const next = exercises[currentIndex + 1];
  const restDuration = current?.rest || 45;
  const total = exercises.length || 1;

  useEffect(() => {
    if (isPaused) return;
    const interval = window.setInterval(() => {
      setTotalTime((value) => value + 1);
      setTimeLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPaused]);

  useEffect(() => {
    if (timeLeft > 0 || isPaused) return;
    if (!isResting) {
      if (currentIndex < exercises.length - 1) {
        setIsResting(true);
        setTimeLeft(restDuration);
      } else {
        onComplete({ totalTime, exercisesCompleted: exercises.length });
      }
    } else {
      const following = currentIndex + 1;
      setIsResting(false);
      setCurrentIndex(following);
      setTimeLeft(exercises[following]?.duration || 30);
    }
  }, [timeLeft, isPaused, isResting, currentIndex, exercises, restDuration, totalTime, onComplete]);

  if (!current) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08090d] text-white">
        <Button onClick={onClose} variant="outline" className="rounded-xl">Voltar</Button>
      </div>
    );
  }

  const progress = ((currentIndex + (isResting ? 0.5 : 0)) / total) * 100;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#08090d] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.09),transparent_55%)]" />
      <div className="pointer-events-none fixed inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:48px_48px]" />

      <PersonalTrainerMode exerciseName={current.name} isActive={!isPaused && !isResting} />

      <div className="relative mx-auto flex min-h-full w-full max-w-5xl flex-col px-4 pb-8 pt-[max(1rem,env(safe-area-inset-top))]">
        {/* Topo */}
        <header className="mb-5 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Fechar treino"
            onClick={onClose}
            className="h-10 w-10 rounded-full border border-white/10 bg-white/5 text-white hover:bg-white/10"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>

          <div className="min-w-0 text-center">
            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-amber-400/80">
              {session ? `${GOAL_LABELS[session.goal]} · ${session.context === "gym" ? "Ginásio" : "Casa"}` : "Treino premium"}
            </p>
            <h1 className="truncate text-lg font-black tracking-tight sm:text-xl">
              {isResting ? "Zona de recuperação" : current.name}
            </h1>
            <p className="text-[11px] text-white/45">
              {isResting ? "Prepara o próximo exercício" : `Exercício ${currentIndex + 1} de ${total}`}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2">
            <Timer className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono text-xs font-bold tabular-nums">{formatTime(totalTime)}</span>
          </div>
        </header>

        {/* Progresso segmentado */}
        <div className="mb-6 flex gap-1.5" aria-label={`Progresso: ${Math.round(progress)}%`}>
          {exercises.map((item, index) => (
            <div
              key={item.id}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                index < currentIndex ? "bg-amber-400" : index === currentIndex ? "bg-amber-400/60" : "bg-white/10"
              }`}
            />
          ))}
        </div>

        <motion.div
          key={`${current.id}-${isResting ? "rest" : "work"}`}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22 }}
        >
            {isResting ? (
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#141720] to-[#0d0f15] p-8 text-center shadow-2xl">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
                <p className="text-[10px] font-black uppercase tracking-[0.35em] text-amber-400">Descanso</p>
                <div className="my-6 flex items-center justify-center">
                  <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-4 border-white/5">
                    <div
                      className="absolute inset-1 rounded-full border-4 border-amber-400/80 transition-[clip-path] duration-1000"
                      style={{ clipPath: `inset(${100 - (timeLeft / Math.max(1, restDuration)) * 100}% 0 0 0)` }}
                    />
                    <span className="relative text-6xl font-black tabular-nums">{timeLeft}</span>
                  </div>
                </div>
                <p className="text-sm text-white/50">A seguir</p>
                <p className="mt-1 text-xl font-black">{next?.name || "Fim do treino"}</p>
                {next && (
                  <div className="mx-auto mt-5 h-28 w-44 overflow-hidden rounded-2xl border border-white/10 bg-black">
                    <img src={next.poster} alt={next.name} className="h-full w-full object-contain" />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <PremiumExerciseVideo
                  src={current.video}
                  poster={current.poster}
                  label={current.name}
                  paused={isPaused}
                />

                {/* Ficha técnica */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Chip icon={<Layers3 className="h-3.5 w-3.5" />} label={`${current.sets} ${current.sets === 1 ? "série" : "séries"}`} />
                  <Chip icon={<Flame className="h-3.5 w-3.5" />} label={current.reps} />
                  <Chip label={`${current.rest}s de pausa`} />
                  {current.equipment && <Chip label={current.equipment} />}
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {current.muscles.map((muscle) => (
                    <span
                      key={muscle}
                      className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300"
                    >
                      {muscle}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowTechnique((value) => !value)}
                  aria-expanded={showTechnique}
                  className="mx-auto flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-white/70 transition-colors hover:bg-white/10"
                >
                  <Info className="h-3.5 w-3.5 text-amber-400" />
                  {showTechnique ? "Ocultar técnica" : "Ver técnica e segurança"}
                </button>

                <AnimatePresence>
                  {showTechnique && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-sm leading-relaxed text-white/70">
                        <p className="mb-2 font-black text-white">Como executar</p>
                        <p>{current.instructions}</p>
                        <p className="mt-3 rounded-xl border-l-2 border-amber-400 bg-amber-400/5 px-3 py-2 text-white/80">
                          <strong className="text-amber-300">Dica: </strong>{current.tips}
                        </p>
                        {current.caution && (
                          <p className="mt-2 text-xs text-rose-300/90">Atenção: {current.caution}</p>
                        )}
                        <div className="mt-4 flex flex-wrap gap-2">
                          {current.cues.map((cue) => (
                            <span key={cue} className="rounded-lg bg-white/5 px-2.5 py-1 text-[10px] font-bold text-white/60">
                              {cue}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
        </motion.div>

        {/* Comandos */}
        <div className="sticky bottom-0 mt-8 flex items-center gap-3 border-t border-white/10 bg-[#08090d]/95 py-4 backdrop-blur">
          <Button
            onClick={() => setIsPaused((value) => !value)}
            className="h-14 flex-1 rounded-2xl bg-amber-400 text-base font-black uppercase tracking-widest text-black shadow-lg shadow-amber-500/20 transition-transform active:scale-[0.98] hover:bg-amber-300"
            aria-pressed={isPaused}
          >
            {isPaused ? <Play className="mr-2 h-5 w-5 fill-black" /> : <Pause className="mr-2 h-5 w-5" />}
            {isPaused ? "Retomar" : "Pausar"}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (currentIndex < exercises.length - 1) {
                const following = currentIndex + 1;
                setCurrentIndex(following);
                setTimeLeft(exercises[following]?.duration || 30);
                setIsResting(false);
              } else {
                onComplete({ totalTime, exercisesCompleted: currentIndex + 1 });
              }
            }}
            className="h-14 w-14 rounded-2xl border-white/15 bg-white/5 text-white hover:bg-white/10"
            aria-label="Saltar exercício"
          >
            <SkipForward className="h-5 w-5" />
          </Button>
        </div>

        {/* Próximo */}
        {next && !isResting && (
          <div className="mt-4 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-black">
              <img src={next.poster} alt={next.name} className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-white/35">A seguir</p>
              <p className="truncate font-bold">{next.name}</p>
              <p className="text-[11px] text-white/40">{next.reps}</p>
            </div>
            <ChevronRight className="h-5 w-5 text-white/25" />
          </div>
        )}
      </div>
    </div>
  );
};

const Chip = ({ icon, label }: { icon?: React.ReactNode; label: string }) => (
  <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-bold text-white/75">
    {icon}
    {label}
  </span>
);

export default WorkoutPlayer;
