import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play, RotateCcw, FlipHorizontal2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PremiumExerciseVideoProps {
  src: string;
  poster: string;
  label: string;
  paused?: boolean;
  onPauseToggle?: () => void;
  onComplete?: () => void;
  compact?: boolean;
}

/** Player de demonstração: vídeo real com poster. Sem stickman, sem estado vazio. */
const PremiumExerciseVideo = ({
  src,
  poster,
  label,
  paused = false,
  onPauseToggle,
  onComplete,
  compact = false,
}: PremiumExerciseVideoProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [mirrored, setMirrored] = useState(false);
  const reduceMotion = useReducedMotion();
  const active = playing && !paused && !reduceMotion;

  useEffect(() => {
    setFailed(false);
    setPlaying(true);
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;
    video.playbackRate = speed;
    if (active) {
      video.play().catch(() => setFailed(true));
    } else {
      video.pause();
    }
  }, [active, speed, failed, src]);

  const toggle = () => {
    if (onPauseToggle) onPauseToggle();
    setPlaying((value) => !value);
  };

  const restart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setPlaying(true);
  };

  if (failed || !src) {
    return (
      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-neutral-950">
        <img src={poster} alt={label} className="h-full w-full object-contain" />
        <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-white/80">
          Demonstração estática
        </span>
      </div>
    );
  }

  return (
    <div className="group relative mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_24px_70px_-30px_rgba(0,0,0,0.9)]">
      <div className="relative aspect-video bg-neutral-950">
        <video
          key={src}
          ref={videoRef}
          src={src}
          poster={poster}
          loop={!onComplete}
          muted
          playsInline
          autoPlay={active}
          preload="metadata"
          aria-label={`Demonstração: ${label}`}
          className={`h-full w-full object-contain transition-transform duration-500 ${mirrored ? "-scale-x-100" : ""}`}
          onError={() => setFailed(true)}
          onEnded={onComplete}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
        <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/10 bg-black/55 px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-white/85 backdrop-blur">
          Técnica · {label}
        </div>
        {!active && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/90 shadow-lg shadow-amber-500/30">
              <Play className="h-7 w-7 fill-black text-black" />
            </div>
          </div>
        )}
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#11131a] px-4 py-3">
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              aria-label={active ? "Pausar demonstração" : "Reproduzir demonstração"}
              className="h-9 w-9 text-white hover:bg-white/10"
              onClick={toggle}
            >
              {active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Reiniciar demonstração"
              className="h-9 w-9 text-white hover:bg-white/10"
              onClick={restart}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label={mirrored ? "Restaurar orientação" : "Espelhar demonstração"}
              aria-pressed={mirrored}
              className={`h-9 w-9 hover:bg-white/10 ${mirrored ? "text-amber-400" : "text-white"}`}
              onClick={() => setMirrored((value) => !value)}
            >
              <FlipHorizontal2 className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-1.5">
            {[0.5, 1, 1.5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setSpeed(value)}
                aria-pressed={speed === value}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-black transition-colors ${
                  speed === value
                    ? "bg-amber-400 text-black"
                    : "bg-white/5 text-white/60 hover:bg-white/10"
                }`}
              >
                {value}x
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PremiumExerciseVideo;
