import { useState } from 'react';
import { MousePointer2, RotateCcw, X } from 'lucide-react';
import { AUDIO_TRACK_LABELS } from '../game/audioEngine';
import { getSongConfig } from '../game/songs';
import type { AudioTrackId, CursorSkin, GameSettings } from '../game/types';

interface OptionsModalProps {
  settings: GameSettings;
  onUpdate: (patch: Partial<GameSettings>) => void;
  onTrackVolumeChange: (id: AudioTrackId, val: number) => void;
  onReset: () => void;
  onClose: () => void;
}

const CURSOR_SKINS: Array<{ id: CursorSkin; label: string; preview: string }> = [
  { id: 'fnf', label: 'FNF Clásico', preview: '/assets/aistudio/cursor-default_5d740a87.png' },
  { id: 'kevin', label: 'Kevin', preview: '/assets/aistudio/kevin_c41f7e0e.png' },
  { id: 'michael', label: 'Michael', preview: '/assets/aistudio/michael_b83502d5.png' },
];

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, description, checked, disabled, onToggle }: ToggleRowProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={checked}
      onClick={onToggle}
      className={`flex items-center justify-between gap-3 rounded-xl border-2 border-[#090814] px-3.5 py-2.5 text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
        checked ? 'bg-[#1d354f]' : 'bg-[#110f22] hover:bg-[#191630]'
      }`}
    >
      <div className="min-w-0">
        <div className="text-sm font-bold text-white leading-tight">{label}</div>
        <div className="text-[11px] font-medium text-slate-300 leading-snug">{description}</div>
      </div>
      <span
        className={`shrink-0 rounded-lg border-2 border-[#090814] px-2.5 py-1 text-[11px] font-extrabold tracking-wide ${
          checked ? 'bg-[#3ef047] text-[#090814]' : 'bg-[#2a254d] text-slate-200'
        }`}
      >
        {checked ? 'SÍ' : 'NO'}
      </span>
    </button>
  );
}

export function OptionsModal({
  settings,
  onUpdate,
  onTrackVolumeChange,
  onReset,
  onClose,
}: OptionsModalProps) {
  const [failedPreviews, setFailedPreviews] = useState<Record<string, boolean>>({});
  const is2p = settings.gameMode === '2p';
  const activeSong = getSongConfig(settings.songId);
  const trackIds = activeSong.trackIds;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="options-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#090814]/82 p-4"
    >
      <div className="comic-card flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#18162c] text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b-[3px] border-[#090814] bg-[#131126] px-5 py-3.5">
          <h2
            id="options-title"
            className="font-display text-2xl tracking-wide text-[#38bdf8] ink-outline-sm"
          >
            OPCIONES
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar opciones"
            className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-[#2a254d] text-white hover:bg-[#383166] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Sliders: Speed & Offset */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 rounded-xl border-2 border-[#090814] bg-[#110f22] p-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-100">Velocidad de notas</span>
                <span className="font-mono-num text-[#facc15]">
                  {settings.scrollSpeedMultiplier.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.75}
                max={1.75}
                step={0.05}
                value={settings.scrollSpeedMultiplier}
                onChange={(e) => onUpdate({ scrollSpeedMultiplier: Number(e.target.value) })}
                className="fnf-slider w-full"
              />
            </label>

            <label className="flex flex-col gap-1.5 rounded-xl border-2 border-[#090814] bg-[#110f22] p-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-100">Offset de audio</span>
                <span className="font-mono-num text-[#38bdf8]">
                  {settings.noteOffsetMs >= 0 ? `+${settings.noteOffsetMs}` : settings.noteOffsetMs} ms
                </span>
              </div>
              <input
                type="range"
                min={-150}
                max={150}
                step={5}
                value={settings.noteOffsetMs}
                onChange={(e) => onUpdate({ noteOffsetMs: Number(e.target.value) })}
                className="fnf-slider w-full"
              />
            </label>
          </section>

          {/* Toggle Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <ToggleRow
              label="Ghost Tapping"
              description="Pulsar sin nota no quita vida"
              checked={settings.ghostTapping}
              onToggle={() => onUpdate({ ghostTapping: !settings.ghostTapping })}
            />
            <ToggleRow
              label="Iconos cara a cara"
              description="Invierte el icono del jugador hacia el rival"
              checked={settings.flipIcons}
              onToggle={() => onUpdate({ flipIcons: !settings.flipIcons })}
            />
            <ToggleRow
              label="Zoom y bop de cámara"
              description="Movimiento rítmico con cada beat"
              checked={settings.cameraZoomEnabled}
              onToggle={() => onUpdate({ cameraZoomEnabled: !settings.cameraZoomEnabled })}
            />
            <ToggleRow
              label="Luces intensas"
              description="Destellos de ventanas y reintento"
              checked={settings.flashingLights}
              onToggle={() => onUpdate({ flashingLights: !settings.flashingLights })}
            />
            <ToggleRow
              label="Sonidos de acierto"
              description="Tick sutil al golpear cada nota"
              checked={settings.hitsounds}
              onToggle={() => onUpdate({ hitsounds: !settings.hitsounds })}
            />
            <ToggleRow
              label="Carril centrado"
              description={is2p ? 'Solo en modo 1 jugador' : 'Coloca tus flechas al centro'}
              checked={!is2p && settings.middleScroll}
              disabled={is2p}
              onToggle={() => onUpdate({ middleScroll: !settings.middleScroll })}
            />
            <ToggleRow
              label="Sin fallo (Práctica)"
              description={is2p ? 'No aplica en duelo 2P' : 'Evita la pantalla de muerte'}
              checked={!is2p && settings.noFail}
              disabled={is2p}
              onToggle={() => onUpdate({ noFail: !settings.noFail })}
            />
            <ToggleRow
              label="Botplay (Auto)"
              description={is2p ? 'Solo en modo 1 jugador' : `${activeSong.playerLabel} canta automáticamente`}
              checked={!is2p && settings.botplay}
              disabled={is2p}
              onToggle={() => onUpdate({ botplay: !settings.botplay })}
            />
          </section>

          {/* Cursor style picker (wires default, Kevin & Michael PNGs) */}
          <section className="rounded-xl border-2 border-[#090814] bg-[#110f22] p-3.5">
            <p className="mb-2.5 text-xs font-extrabold tracking-wide text-slate-200">
              Cursor del ratón
            </p>
            <div className="grid grid-cols-3 gap-2">
              {CURSOR_SKINS.map((skin) => {
                const active = settings.cursorSkin === skin.id;
                return (
                  <button
                    key={skin.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdate({ cursorSkin: skin.id })}
                    className={`flex items-center justify-center gap-2 rounded-xl border-2 border-[#090814] px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      active ? 'bg-[#38bdf8] text-[#090814]' : 'bg-[#191630] text-slate-200 hover:bg-[#231f42]'
                    }`}
                  >
                    {failedPreviews[skin.id] ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded border border-[#090814] bg-white/90 text-[#090814]">
                        <MousePointer2 className="h-3.5 w-3.5" />
                      </span>
                    ) : (
                      <img
                        src={skin.preview}
                        alt={skin.label}
                        onError={() =>
                          setFailedPreviews((prev) =>
                            prev[skin.id] ? prev : { ...prev, [skin.id]: true }
                          )
                        }
                        className="h-5 w-5 object-contain bg-white/90 rounded p-0.5 border border-[#090814]"
                      />
                    )}
                    <span className="truncate">{skin.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* OGG Track Mixer */}
          <section className="rounded-xl border-2 border-[#090814] bg-[#110f22] p-3.5">
            <p className="mb-3 text-xs font-extrabold tracking-wide text-slate-200">
              Mezcla de pistas OGG ({activeSong.title})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t-[3px] border-[#090814] bg-[#131126] px-5 py-3">
          <button
            type="button"
            onClick={onReset}
            className="comic-btn cursor-eraser flex items-center gap-2 rounded-xl bg-[#2a254d] px-4 py-2 text-xs font-bold text-slate-100 hover:bg-[#383166] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restablecer
          </button>
          <button
            type="button"
            onClick={onClose}
            className="comic-btn rounded-xl bg-[#3ef047] px-6 py-2 font-display text-sm text-[#090814] cursor-pointer"
          >
            LISTO
          </button>
        </div>
      </div>
    </div>
  );
}
