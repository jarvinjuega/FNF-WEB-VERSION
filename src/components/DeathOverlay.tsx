import { Home, RotateCcw } from 'lucide-react';
import type { DeathSubPhase } from '../game/types';

interface DeathOverlayProps {
  subPhase: DeathSubPhase;
  score: number;
  misses: number;
  onRetry: () => void;
  onTitle: () => void;
}

/**
 * Ultra-minimal overlay sitting over the pitch-black canvas so Boyfriend's
 * real XML animations (`BF dies` -> `BF Dead Loop` -> `BF Dead confirm`) take center stage.
 */
export function DeathOverlay({
  subPhase,
  score,
  misses,
  onRetry,
  onTitle,
}: DeathOverlayProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Fin del juego"
      className="fixed inset-0 z-30 pointer-events-none flex flex-col items-center justify-between p-6 md:p-10"
    >
      {/* Top quiet header */}
      <div className="text-center">
        <p className="font-display text-3xl sm:text-5xl tracking-wider text-rose-500 ink-outline-lg">
          {subPhase === 'confirm' ? '¡OTRA VEZ!' : 'GAME OVER'}
        </p>
        <p className="mt-1 text-sm font-bold text-slate-300 font-mono-num">
          Puntuación {score.toLocaleString('es-ES')} · Fallos {misses}
        </p>
      </div>

      {/* Bottom actions appear cleanly once `BF Dead Loop` starts */}
      <div className="flex flex-col items-center gap-3 pointer-events-auto">
        {subPhase === 'loop' && (
          <>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                data-start="true"
                onClick={onRetry}
                className="comic-btn flex items-center gap-2 rounded-2xl bg-[#38bdf8] px-8 py-3.5 font-display text-xl text-[#090814] hover:bg-[#7dd3fc] cursor-pointer"
              >
                <RotateCcw className="h-5 w-5" />
                REINTENTAR
              </button>
              <button
                type="button"
                onClick={onTitle}
                className="comic-btn flex items-center gap-2 rounded-2xl bg-[#1e1b36] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#2c274f] cursor-pointer"
              >
                <Home className="h-4 w-4" />
                Menú principal
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-400">
              Pulsa Enter o Espacio para confirmar y reintentar · Esc para salir al menú
            </p>
          </>
        )}
      </div>
    </div>
  );
}
