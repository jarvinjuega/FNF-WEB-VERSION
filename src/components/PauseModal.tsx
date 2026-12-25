import { Home, Play, RotateCcw, Settings } from 'lucide-react';
import { AUDIO_TRACK_LABELS } from '../game/audioEngine';
import { DIFFICULTY_LABELS, getSongConfig } from '../game/songs';
import type { AudioTrackId, GameSettings, ScrollDirection } from '../game/types';

interface PauseModalProps {
  settings: GameSettings;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
  onOpenOptions: () => void;
  onScrollChange: (s: ScrollDirection) => void;
  onGhostTappingChange: (enabled: boolean) => void;
  onTrackVolumeChange: (id: AudioTrackId, val: number) => void;
}

export function PauseModal({
  settings,
  onResume,
  onRestart,
  onTitle,
  onOpenOptions,
  onScrollChange,
  onGhostTappingChange,
  onTrackVolumeChange,
}: PauseModalProps) {
  const song = getSongConfig(settings.songId);
  const trackIds = song.trackIds;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#090814]/78 p-4"
    >
      <div className="comic-card w-full max-w-md rounded-2xl bg-[#18162c] p-6 text-white">
        <h2
          id="pause-title"
          className="font-display text-center text-4xl tracking-wide ink-outline-sm"
          style={{ color: song.accentColor }}
        >
          PAUSA
        </h2>
        <p className="mt-1 text-center text-xs font-bold text-slate-300">
          {song.title} ·{' '}
          {settings.gameMode === '2p'
            ? `2P · J1 ${song.opponentLabel} (WASD) vs J2 ${song.playerLabel} (←↓↑→)`
            : `1P · ${DIFFICULTY_LABELS[settings.difficulty]}`}
        </p>

        {/* Primary pause actions */}
        <div className="mt-5 flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-[#3ef047] py-3 font-display text-lg text-[#090814] cursor-pointer"
          >
            <Play className="h-5 w-5 fill-[#090814]" />
            Reanudar
          </button>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="comic-btn cursor-cross flex items-center justify-center gap-1.5 rounded-xl bg-[#facc15] py-2.5 text-xs font-bold text-[#090814] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reiniciar
            </button>
            <button
              type="button"
              onClick={onOpenOptions}
              className="comic-btn flex items-center justify-center gap-1.5 rounded-xl bg-[#38bdf8] py-2.5 text-xs font-bold text-[#090814] cursor-pointer"
            >
              <Settings className="h-4 w-4" />
              Opciones
            </button>
            <button
              type="button"
              onClick={onTitle}
              className="comic-btn flex items-center justify-center gap-1.5 rounded-xl bg-[#2a254d] py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Home className="h-4 w-4" />
              Menú
            </button>
          </div>
        </div>

        {/* Live volume mixers */}
        <div className="mt-5 border-t-2 border-[#090814] pt-4">
          <p className="mb-3 text-xs font-bold tracking-wide text-slate-300">
            Mezcla de pistas OGG ({song.title})
          </p>
          <div className="flex flex-col gap-2.5">
            {trackIds.map((id) => (
              <label key={id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-200">{AUDIO_TRACK_LABELS[id]}</span>
                  <span className="font-mono-num text-sky-300">
                    {Math.round(settings.trackVolumes[id] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.trackVolumes[id]}
                  onChange={(e) => onTrackVolumeChange(id, Number(e.target.value))}
                  className="fnf-slider w-full"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Quick gameplay toggles */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t-2 border-[#090814] pt-4">
          <button
            type="button"
            onClick={() =>
              onScrollChange(settings.scrollDirection === 'upscroll' ? 'downscroll' : 'upscroll')
            }
            className="comic-btn flex-1 rounded-xl bg-[#221f3d] py-2 text-xs font-bold text-white cursor-pointer"
          >
            Scroll: {settings.scrollDirection === 'upscroll' ? 'Upscroll' : 'Downscroll'}
          </button>
          <button
            type="button"
            onClick={() => onGhostTappingChange(!settings.ghostTapping)}
            className={`comic-btn flex-1 rounded-xl py-2 text-xs font-bold cursor-pointer ${
              settings.ghostTapping ? 'bg-sky-400 text-[#090814]' : 'bg-[#221f3d] text-slate-200'
            }`}
          >
            Ghost Tap: {settings.ghostTapping ? 'Sí' : 'No'}
          </button>
        </div>
      </div>
    </div>
  );
}
