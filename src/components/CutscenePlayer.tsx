import { useEffect, useRef, useState } from 'react';
import { FastForward, Loader2, Play, Volume2, VolumeX } from 'lucide-react';
import type { CutsceneState } from '../game/types';

interface CutscenePlayerProps {
  cutscene: CutsceneState;
  muted: boolean;
  onToggleMute: () => void;
  onFinish: () => void;
}

export function CutscenePlayer({
  cutscene,
  muted,
  onToggleMute,
  onFinish,
}: CutscenePlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [needsTap, setNeedsTap] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const finishedRef = useRef(false);
  const mountedAtRef = useRef(performance.now());
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const finishOnce = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const v = videoRef.current;
    if (v) {
      v.pause();
    }
    onFinishRef.current();
  };

  useEffect(() => {
    finishedRef.current = false;
    mountedAtRef.current = performance.now();
    setVideoError(false);
    setNeedsTap(false);
    setBuffering(true);
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.muted = muted;
    const playPromise = v.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback: try muted autoplay so the cutscene plays immediately without hanging
        v.muted = true;
        v.play().catch(() => {
          setBuffering(false);
          setNeedsTap(true);
        });
      });
    }
    return () => {
      finishedRef.current = true;
      v.pause();
    };
  }, [cutscene.videoUrl]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
  }, [muted]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        // Guard against the key press that just launched the week/song skipping the cutscene immediately
        if (performance.now() - mountedAtRef.current < 450) return;
        finishOnce();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  return (
    <div
      data-testid="cutscene-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black"
    >
      <video
        ref={videoRef}
        src={cutscene.videoUrl}
        playsInline
        preload="auto"
        muted={muted}
        onCanPlay={() => setBuffering(false)}
        onPlaying={() => setBuffering(false)}
        onWaiting={() => setBuffering(true)}
        onEnded={() => {
          // Guard against spurious ended events on instant mount
          const v = videoRef.current;
          if (v && v.duration > 0 && v.currentTime + 0.5 < v.duration) return;
          finishOnce();
        }}
        onError={() => {
          setBuffering(false);
          setVideoError(true);
        }}
        className="h-full w-full object-contain bg-black"
      />

      {buffering && !needsTap && !videoError && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
          <div className="flex items-center gap-3 rounded-2xl border-[3px] border-[#facc15] bg-black/80 px-5 py-3 text-white">
            <Loader2 className="h-5 w-5 animate-spin text-[#facc15]" />
            <span className="font-display text-lg tracking-wide">CARGANDO VIDEO...</span>
          </div>
        </div>
      )}

      {/* Top metadata badge */}
      <div className="pointer-events-none fixed left-6 top-6 flex flex-col gap-0.5">
        <span className="font-display text-2xl tracking-wide text-[#facc15] ink-outline-sm">
          {cutscene.title}
        </span>
        <span className="text-xs font-bold text-slate-200 ink-outline-sm">
          {cutscene.subtitle}
        </span>
      </div>

      {/* Top-right controls */}
      <div className="fixed right-6 top-6 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          className="comic-btn flex h-11 w-11 items-center justify-center rounded-xl bg-[#1e1b36]/90 text-white hover:bg-[#2a254d] cursor-pointer"
        >
          {muted ? <VolumeX className="h-5 w-5 text-rose-400" /> : <Volume2 className="h-5 w-5 text-sky-400" />}
        </button>
        <button
          type="button"
          data-skip-cutscene="true"
          onClick={finishOnce}
          className="comic-btn flex h-11 items-center gap-2 rounded-xl bg-[#facc15] px-5 font-display text-base tracking-wide text-[#090814] hover:bg-[#fde047] cursor-pointer"
        >
          <FastForward className="h-4 w-4 fill-[#090814]" />
          SALTAR
        </button>
      </div>

      {(needsTap || videoError) && (
        <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-black/75 p-6 text-center">
          <p className="font-display text-2xl text-white ink-outline-sm">
            {videoError ? 'No se pudo reproducir el video' : cutscene.title}
          </p>
          <button
            type="button"
            onClick={() => {
              if (videoError) {
                finishOnce();
              } else {
                setNeedsTap(false);
                setBuffering(true);
                void videoRef.current?.play();
              }
            }}
            className="comic-btn flex items-center gap-2.5 rounded-2xl bg-[#3ef047] px-8 py-4 font-display text-xl text-[#090814] cursor-pointer"
          >
            <Play className="h-6 w-6 fill-[#090814]" />
            {videoError ? 'CONTINUAR' : 'REPRODUCIR'}
          </button>
        </div>
      )}

      <div className="pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 text-xs font-bold text-slate-200/90 ink-outline-sm">
        Enter / Esc / clic en SALTAR para continuar
      </div>
    </div>
  );
}
