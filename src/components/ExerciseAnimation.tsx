import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { findExerciseAsset } from "@/data/exerciseAssets";

interface ExerciseAnimationProps {
  exerciseName: string;
  size?: "sm" | "md" | "lg";
  paused?: boolean;
  /** URL explícita (ex.: exercises.json). Quando ausente, usa o mapa central. */
  animationUrl?: string;
  poster?: string;
}

const isVideoUrl = (url: string) => /\.(mp4|webm)$/i.test(url);

const ExerciseAnimation = ({
  exerciseName,
  size = "md",
  paused = false,
  animationUrl,
  poster,
}: ExerciseAnimationProps) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = React.useState(false);
  const reduceMotion = useReducedMotion();
  const asset = findExerciseAsset(exerciseName);
  const url = animationUrl || asset?.url || "";
  const fallbackPoster = poster || asset?.poster || "";
  const video = !hasError && isVideoUrl(url);
  // Nunca mostramos stickman: sem vídeo válido, usamos apenas a imagem estática.
  const image = !video && (fallbackPoster || (!isVideoUrl(url) && url));

  React.useEffect(() => {
    setHasError(false);
  }, [url]);

  React.useEffect(() => {
    const el = videoRef.current;
    if (!el || !video) return;
    if (paused || reduceMotion) el.pause();
    else el.play().catch(() => setHasError(true));
  }, [video, paused, reduceMotion, url]);

  const sizeClasses = {
    sm: "h-16 w-16",
    md: "h-24 w-24",
    lg: "aspect-video w-full",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`${sizeClasses[size]} relative flex items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-neutral-950 shadow-xl`}
    >
      {video ? (
        <video
          key={url}
          ref={videoRef}
          src={url}
          poster={fallbackPoster || undefined}
          loop
          muted
          playsInline
          autoPlay={!paused && !reduceMotion}
          preload="metadata"
          aria-label={`Demonstração de ${exerciseName}`}
          className="h-full w-full object-contain"
          onError={() => setHasError(true)}
        />
      ) : image ? (
        <img
          src={image}
          alt={`Posição de ${exerciseName}`}
          className="h-full w-full object-contain bg-white"
          loading="lazy"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-primary/15 to-background p-3 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {exerciseName}
          </span>
          <span className="text-[9px] text-muted-foreground">Sem demonstração disponível</span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
      <div className="absolute left-3 top-3 rounded-lg bg-black/55 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
        Guia de movimento
      </div>
      {video && !paused && !reduceMotion && (
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2 py-1 text-white backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
          <span className="text-[8px] font-bold uppercase tracking-widest">Demonstração</span>
        </div>
      )}
    </motion.div>
  );
};

export default ExerciseAnimation;
