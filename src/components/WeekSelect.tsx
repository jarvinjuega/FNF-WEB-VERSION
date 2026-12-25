import { useState } from 'react';
import { ArrowLeft, Flame, Film, Play, Settings, Volume2, VolumeX } from 'lucide-react';
import { WEEKS, getSongConfig } from '../game/songs';
import type { LoadProgress, WeekId } from '../game/types';

interface WeekSelectProps {
  muted: boolean;
  isLoading: boolean;
  loadProgress: LoadProgress;
  loadError: string | null;
  onStartWeek: (weekId: WeekId) => void;
  onBack: () => void;
  onOpenOptions: () => void;
  onToggleMute: () => void;
}

export function WeekSelect({
  muted,
  isLoading,
  loadProgress,
  loadError,
  onStartWeek,
  onBack,
  onOpenOptions,
  onToggleMute,
}: WeekSelectProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const week = WEEKS[0];
  const pct =
    loadProgress.total > 0 ? Math.round((loadProgress.loaded / loadProgress.total) * 100) : 0;

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-5 md:p-9 pointer-events-none">
      <div
        className="fixed inset-0 pointer-events-none -z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(9, 8, 20, 0.92) 0%, rgba(9, 8, 20, 0.68) 54%, rgba(9, 8, 20, 0.16) 86%)',
        }}
      />

      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-3 pointer-events-auto">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver al menú principal"
          className="comic-btn flex h-11 items-center gap-2 rounded-xl bg-[#1e1b36] px-4 text-sm font-bold text-white hover:bg-[#2a254d] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-sky-400" />
          Volver
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenOptions}
            aria-label="Abrir opciones"
            className="comic-btn flex h-11 items-center gap-2 rounded-xl bg-[#1e1b36] px-4 text-sm font-bold text-white hover:bg-[#2a254d] cursor-pointer"
          >
            <Settings className="h-4 w-4 text-[#facc15]" />
            <span className="hidden sm:inline">Opciones</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="comic-btn flex h-11 w-11 items-center justify-center rounded-xl bg-[#1e1b36] text-white hover:bg-[#2a254d] cursor-pointer"
          >
            {muted ? <VolumeX className="h-5 w-5 text-rose-400" /> : <Volume2 className="h-5 w-5 text-sky-400" />}
          </button>
        </div>
      </div>

      {/* Main Weekend 1 Card */}
      <div className="my-auto flex w-full max-w-xl flex-col gap-4 pointer-events-auto">
        <div>
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#fb923c] ink-outline-sm">
            <Flame className="h-4 w-4" />
            Story Mode · Weeks
          </p>
          <h1 className="font-display text-3xl sm:text-5xl tracking-wide text-white ink-outline-lg">
            SELECCIONA SEMANA
          </h1>
        </div>

        <div
          data-week-card={week.id}
          className="comic-card flex flex-col gap-4 rounded-3xl bg-[#15122b]/95 p-5"
          style={{ borderColor: week.accentColor }}
        >
          <div className="flex items-center gap-4">
            <div
              className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border-[3px] border-[#090814]"
              style={{
                background: `linear-gradient(135deg, ${week.secondaryColor}, ${week.accentColor})`,
              }}
            >
              {imgFailed ? (
                <div className="flex h-full w-full items-center justify-center font-display text-lg text-white">
                  W1
                </div>
              ) : (
                <img
                  src={week.previewImageUrl}
                  alt={week.title}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div>
              <h2
                className="font-display text-3xl tracking-wide ink-outline-sm"
                style={{ color: week.accentColor }}
              >
                {week.title}
              </h2>
              <p className="text-sm font-semibold text-slate-200">{week.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 rounded-2xl border-2 border-[#090814] bg-[#0d0b1a] p-3.5 text-sm font-bold text-slate-200">
            <div className="flex items-center gap-2 text-[#facc15]">
              <Film className="h-4 w-4 shrink-0" />
              <span>1. Video: Darnell Cutscene</span>
            </div>
            <div className="flex items-center gap-2 text-[#4ade80]">
              <Play className="h-3.5 w-3.5 shrink-0 fill-[#4ade80]" />
              <span>2. Pico Intro → {getSongConfig('darnell').title}</span>
            </div>
            <div className="flex items-center gap-2 text-sky-300">
              <Play className="h-3.5 w-3.5 shrink-0 fill-sky-300" />
              <span>3. {getSongConfig('2hot').title}</span>
            </div>
            <div className="flex items-center gap-2 text-[#facc15]">
              <Film className="h-4 w-4 shrink-0" />
              <span>4. Video: 2Hot Cutscene</span>
            </div>
            <div className="flex items-center gap-2 text-[#fb923c]">
              <Flame className="h-4 w-4 shrink-0" />
              <span>5. {getSongConfig('blazin').title} (Pelea cuerpo a cuerpo)</span>
            </div>
          </div>

          <button
            type="button"
            data-start-week="weekend-1"
            disabled={isLoading}
            onClick={() => onStartWeek(week.id)}
            className="comic-btn flex items-center justify-center gap-3 rounded-2xl bg-[#fb923c] px-8 py-4 font-display text-2xl tracking-wide text-[#090814] hover:bg-[#fdba74] disabled:opacity-75 cursor-pointer"
          >
            <Play className="h-7 w-7 fill-[#090814]" />
            {isLoading ? 'CARGANDO...' : `JUGAR ${week.title}`}
          </button>
        </div>

        {isLoading && (
          <div className="w-full max-w-sm">
            <div className="mb-1 flex justify-between text-xs font-bold text-slate-200 ink-outline-sm">
              <span>{loadProgress.label}</span>
              <span className="font-mono-num">{pct}%</span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full border-2 border-[#090814] bg-[#131126]">
              <div
                className="h-full bg-[#fb923c] transition-transform duration-150 origin-left"
                style={{ transform: `scaleX(${Math.max(0.05, pct / 100)})` }}
              />
            </div>
          </div>
        )}

        {loadError && (
          <p role="alert" className="rounded-xl border-2 border-rose-500 bg-rose-950/90 px-4 py-2 text-sm font-semibold text-rose-100">
            {loadError}
          </p>
        )}
      </div>

      <div className="text-sm font-semibold text-slate-200/95 ink-outline-sm">
        Enter iniciar <strong>Weekend 1</strong> · Esc volver al menú
      </div>
    </div>
  );
}
