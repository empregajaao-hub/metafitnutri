import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play, RotateCcw, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";

interface RealisticWorkoutEngineProps {
  exerciseId: string;
  animationUrl: string;
  fallbackAnimation?: React.ReactNode;
  coachCues?: string[];
  onComplete?: () => void;
  paused?: boolean;
  onPauseToggle?: () => void;
}

const RealisticWorkoutEngine: React.FC<RealisticWorkoutEngineProps> = ({
  exerciseId,
  animationUrl,
  fallbackAnimation,
  coachCues = [],
  onComplete,
  paused = false,
  onPauseToggle,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [mirrored, setMirrored] = useState(false);
  const [currentCueIndex, setCurrentCueIndex] = useState(0);
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();
  const playing = isPlaying && !paused && !reduceMotion;
  // GIF/imagem não são reproduzíveis em <video> — usamos a demonstração estática.
  const isVideo = /\.(mp4|webm)$/i.test(animationUrl);

  useEffect(() => {
    setHasError(false);
    setCurrentCueIndex(0);
  }, [exerciseId, animationUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || hasError || !isVideo) return;
    video.playbackRate = playbackRate;
    if (playing) {
      video.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setHasError(true);
      });
    } else {
      video.pause();
    }
  }, [playing, playbackRate, animationUrl, hasError, isVideo]);

  useEffect(() => {
    if (!playing || coachCues.length < 2) return;
    const interval = window.setInterval(() => {
      setCurrentCueIndex((previous) => (previous + 1) % coachCues.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [playing, coachCues]);

  const togglePlay = () => {
    if (onPauseToggle) onPauseToggle();
    else setIsPlaying((previous) => !previous);
  };

  const handleRestart = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    setIsPlaying(true);
    if (paused && onPauseToggle) onPauseToggle();
  };

  const coachOverlay = coachCues.length > 0 && playing && (
    <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 px-4" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentCueIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="rounded-xl border border-white/10 bg-black/65 p-3 backdrop-blur-md"
        >
          <p className="text-center text-sm font-medium text-white md:text-base">
            {coachCues[currentCueIndex]}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );

  if (hasError || !isVideo) {
    return (
      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-neutral-900 shadow-xl">
        {fallbackAnimation}
        {coachOverlay}
      </div>
    );
  }

  return (
    <div className="group relative mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-primary/20 bg-black shadow-xl">
      <div className="relative flex aspect-video items-center justify-center bg-neutral-950">
        <video
          key={animationUrl}
          ref={videoRef}
          src={animationUrl}
          loop={!onComplete}
          muted
          playsInline
          autoPlay={playing}
          preload="metadata"
          aria-label={`Demonstração do exercício ${exerciseId}`}
          className={`h-full w-full object-contain transition-transform duration-500 ${mirrored ? "-scale-x-100" : "scale-x-100"}`}
          onEnded={onComplete}
          onError={() => setHasError(true)}
        />

        {coachOverlay}

        <div className="absolute right-4 top-4 flex gap-2">
          {mirrored && <Badge variant="secondary" className="border-none bg-black/55 text-white">Espelhado</Badge>}
        </div>

        {!playing && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/85 shadow-lg">
              <Play className="h-8 w-8 fill-white text-white" />
            </div>
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-4 opacity-100 transition-opacity duration-300 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <Button size="icon" variant="ghost" aria-label={playing ? "Pausar demonstração" : "Reproduzir demonstração"} className="text-white hover:bg-white/20" onClick={togglePlay}>
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            <Button size="icon" variant="ghost" aria-label="Reiniciar demonstração" className="text-white hover:bg-white/20" onClick={handleRestart}>
              <RotateCcw className="h-5 w-5" />
            </Button>
            <Button size="icon" variant="ghost" aria-label={mirrored ? "Restaurar orientação" : "Espelhar animação"} aria-pressed={mirrored} className="text-white hover:bg-white/20" onClick={() => setMirrored((previous) => !previous)}>
              <Layers className="h-5 w-5" />
            </Button>
          </div>

          <label className="flex min-w-[150px] items-center gap-3 text-xs font-bold text-white">
            <span className="whitespace-nowrap">{playbackRate}x</span>
            <Slider
              aria-label="Velocidade da animação"
              value={[playbackRate]}
              min={0.5}
              max={2}
              step={0.25}
              onValueChange={(value) => setPlaybackRate(value[0] ?? 1)}
              className="w-24"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default RealisticWorkoutEngine;
