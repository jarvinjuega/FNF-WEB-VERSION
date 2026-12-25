import { useEffect, useRef, useState } from 'react';
import { PackagePlus, Volume2, VolumeX, X } from 'lucide-react';
import type { AnimateAtlasRenderer } from '../game/animateAtlas';
import { type GfAnimLabel, drawGfSprite, loadGfRenderer } from '../game/gfRenderer';
import type { Difficulty, GameMode, LoadProgress, ScrollDirection } from '../game/types';

interface TitleScreenProps {
  gameMode: GameMode;
  difficulty: Difficulty;
  scrollDirection: ScrollDirection;
  bestScore: number;
  muted: boolean;
  isLoading: boolean;
  loadProgress: LoadProgress;
  loadError: string | null;
  onStart: () => void;
  onOpenWeeks: () => void;
  onOpenMods: () => void;
  onGameModeChange: (m: GameMode) => void;
  onDifficultyChange: (d: Difficulty) => void;
  onScrollChange: (s: ScrollDirection) => void;
  onOpenOptions: () => void;
  onToggleMute: () => void;
}

type MenuActionId = 'story' | 'freeplay' | 'credits' | 'options';

const MENU_ITEMS: Array<{ id: MenuActionId; label: string; testId?: string }> = [
  { id: 'story', label: 'STORY MODE', testId: 'weeks' },
  { id: 'freeplay', label: 'FREEPLAY', testId: 'start' },
  { id: 'credits', label: 'CREDITS' },
  { id: 'options', label: 'OPTIONS' },
];

const INTRO_SLIDES: Array<[string, string]> = [
  ['FRIDAY NIGHT', "FUNKIN'"],
  ['PRESENTA', 'REMIX EDITION'],
  ['BOYFRIEND', 'VS PICO'],
  ['WEEKEND 1', 'STRESS PICO MIX'],
];

// Only play the beat-synced intro once per page session so returning from menus goes straight to Main Menu.
let introShownOnce = false;

export function TitleScreen({
  muted,
  loadError,
  onStart,
  onOpenWeeks,
  onOpenMods,
  onOpenOptions,
  onToggleMute,
}: TitleScreenProps) {
  const [showIntro, setShowIntro] = useState(!introShownOnce);
  const [introBeat, setIntroBeat] = useState(0);
  const [flashWhite, setFlashWhite] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(1); // Highlight FREEPLAY by default
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [bop, setBop] = useState(false);
  const gfCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gfRendererRef = useRef<AnimateAtlasRenderer | null>(null);
  const gfLabelRef = useRef<GfAnimLabel>('Idle');
  const gfAnimTimeRef = useRef(0);
  const [gfLoaded, setGfLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void loadGfRenderer()
      .then((r) => {
        if (!active) return;
        gfRendererRef.current = r;
        setGfLoaded(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (showIntro) return;
    const canvas = gfCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();
    let cancelled = false;

    const frame = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      gfAnimTimeRef.current += dt;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = 540;
      const ch = 540;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const renderer = gfRendererRef.current;
      if (renderer) {
        drawGfSprite(ctx, renderer, cw * 0.52, ch - 12, 0.72, gfLabelRef.current, gfAnimTimeRef.current, true);
      }
      rafId = window.requestAnimationFrame(frame);
    };
    rafId = window.requestAnimationFrame(frame);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [showIntro]);

  const finishIntro = () => {
    if (!showIntro) return;
    introShownOnce = true;
    setFlashWhite(true);
    setShowIntro(false);
    window.setTimeout(() => setFlashWhite(false), 380);
  };

  // ~102 BPM beat pulse matching Gettin' Freaky (Main Menu)
  useEffect(() => {
    const id = window.setInterval(() => {
      setBop((prev) => !prev);
      if (showIntro) {
        setIntroBeat((prev) => {
          const next = prev + 1;
          if (next >= INTRO_SLIDES.length * 2) {
            introShownOnce = true;
            setFlashWhite(true);
            setShowIntro(false);
            window.setTimeout(() => setFlashWhite(false), 380);
            return prev;
          }
          return next;
        });
      }
    }, 588); // ~102 BPM
    return () => window.clearInterval(id);
  }, [showIntro]);

  const triggerItem = (id: MenuActionId) => {
    if (id === 'story' || id === 'freeplay') {
      gfLabelRef.current = 'Cheer';
      gfAnimTimeRef.current = 0;
    }
    if (id === 'story') onOpenWeeks();
    else if (id === 'freeplay') onStart();
    else if (id === 'credits') setCreditsOpen(true);
    else if (id === 'options') onOpenOptions();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showIntro) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          finishIntro();
        }
        return;
      }
      if (creditsOpen) {
        if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          setCreditsOpen(false);
        }
        return;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        setSelectedIdx((i) => (i - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        setSelectedIdx((i) => (i + 1) % MENU_ITEMS.length);
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        triggerItem(MENU_ITEMS[selectedIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIntro, creditsOpen, selectedIdx]);

  // FNF Beat-synced Intro Screen
  if (showIntro) {
    const slideIdx = Math.min(INTRO_SLIDES.length - 1, Math.floor(introBeat / 2));
    const showSecondLine = introBeat % 2 === 1;
    const [line1, line2] = INTRO_SLIDES[slideIdx];
    return (
      <button
        type="button"
        onClick={finishIntro}
        data-testid="fnf-intro"
        className="fixed inset-0 z-30 flex cursor-pointer flex-col items-center justify-center bg-black text-white focus:outline-none"
      >
        <div
          className={`flex flex-col items-center gap-3 transition-transform duration-150 ${
            bop ? 'scale-105' : 'scale-100'
          }`}
        >
          <span className="font-display text-5xl sm:text-7xl tracking-wider text-white">
            {line1}
          </span>
          <span
            className={`font-display text-5xl sm:text-7xl tracking-wider text-[#facc15] transition-opacity duration-150 ${
              showSecondLine ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {line2}
          </span>
        </div>
        <span className="absolute bottom-8 font-mono-num text-xs font-bold tracking-widest text-slate-400">
          CLIC O ENTER PARA ENTRAR
        </span>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-20 overflow-hidden select-none"
      style={{
        background: 'linear-gradient(135deg, #fdea5b 0%, #facc15 58%, #f5b700 100%)',
      }}
    >
      {/* White flash reveal when exiting intro */}
      {flashWhite && (
        <div className="pointer-events-none fixed inset-0 z-50 bg-white transition-opacity duration-300" />
      )}

      {/* Hand-drawn orange doodle background strokes matching reference images(36) */}
      <svg
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <g fill="none" stroke="#f59e0b" strokeLinecap="round" strokeWidth="18" opacity="0.34">
          <path d="M-40 120 Q 220 40 420 190 T 860 110" />
          <path d="M-60 440 Q 200 320 480 480 T 1060 390" />
          <path d="M110 -30 L 360 760" strokeWidth="12" />
          <path d="M520 -20 Q 640 240 490 520 T 680 760" strokeWidth="14" />
          <path d="M840 -30 Q 1040 180 960 410 T 1240 760" strokeWidth="16" />
          <circle cx="960" cy="280" r="190" strokeWidth="22" opacity="0.22" />
          <circle cx="190" cy="590" r="110" strokeWidth="16" opacity="0.24" />
        </g>
        <g fill="#f59e0b" opacity="0.18">
          <polygon points="480,140 508,116 508,164" />
          <polygon points="730,540 768,510 768,570" />
          <polygon points="1160,120 1200,90 1200,150" />
          <circle cx="420" cy="310" r="12" />
          <circle cx="690" cy="180" r="10" />
          <circle cx="1110" cy="580" r="14" />
        </g>
      </svg>

      {/* Subtle corner utility controls: Mods + Mute */}
      <div className="fixed top-4 right-5 z-20 flex items-center gap-2.5">
        <button
          type="button"
          data-mods="true"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenMods();
          }}
          aria-label="Abrir gestor de mods"
          title="Añadir Mods"
          className="comic-btn flex h-11 items-center gap-2 rounded-xl bg-[#1e1b36] px-4 text-sm font-bold text-white hover:bg-[#2a254d] cursor-pointer"
        >
          <PackagePlus className="h-4 w-4 text-[#4ade80]" />
          <span className="hidden sm:inline">MODS</span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
          title={muted ? 'Activar sonido [M]' : 'Silenciar [M]'}
          className="comic-btn flex h-11 w-11 items-center justify-center rounded-xl bg-[#1e1b36] text-white hover:bg-[#2a254d] cursor-pointer"
        >
          {muted ? (
            <VolumeX className="h-5 w-5 text-rose-400" />
          ) : (
            <Volume2 className="h-5 w-5 text-sky-400" />
          )}
        </button>
      </div>

      {/* Main Content Grid: Left Stacked Menu Words, Right GF on Speakers */}
      <div className="relative z-10 flex h-full w-full items-center justify-between px-8 md:px-16">
        {/* Left Stacked Menu Words */}
        <nav
          aria-label="Menú principal"
          className="flex flex-col items-start gap-2 md:gap-4"
        >
          {MENU_ITEMS.map((item, idx) => {
            const active = selectedIdx === idx;
            return (
              <button
                key={item.id}
                type="button"
                data-start={item.testId === 'start' ? 'true' : undefined}
                data-weeks={item.testId === 'weeks' ? 'true' : undefined}
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={(e) => {
                  e.currentTarget.blur();
                  triggerItem(item.id);
                }}
                className={`cursor-pointer text-left font-display uppercase tracking-wide transition-all duration-150 focus:outline-none ${
                  active
                    ? 'scale-110 -rotate-2 translate-x-3 text-white'
                    : 'scale-95 text-white/95 hover:text-white'
                }`}
                style={{
                  fontSize: active ? 'clamp(2.8rem, 6.2vw, 5.2rem)' : 'clamp(2.1rem, 4.4vw, 3.6rem)',
                  lineHeight: 1.02,
                  WebkitTextStroke: active ? '6px #090814' : '4.5px #090814',
                  paintOrder: 'stroke fill',
                  filter: active
                    ? 'drop-shadow(0 6px 0 #090814) drop-shadow(0 0 0 #090814)'
                    : 'drop-shadow(0 4px 0 #090814)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Real GF (GF_ass_sets_TA-Export) sitting on Speakers */}
        <div className="pointer-events-none hidden sm:flex flex-1 items-end justify-end self-end pr-2 md:pr-8">
          <div className="relative h-[360px] w-[360px] md:h-[460px] md:w-[460px] lg:h-[520px] lg:w-[520px]">
            <canvas
              ref={gfCanvasRef}
              aria-hidden="true"
              className="h-full w-full drop-shadow-[-6px_0_0_rgba(6,214,255,0.45)]"
            />
            {!gfLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-32 w-32 rounded-full bg-[#090814]/15 animate-pulse" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom-left version text matching reference images(36) */}
      <div className="pointer-events-none fixed bottom-3 left-5 z-20 flex flex-col text-[11px] font-bold text-[#4a3200]/80">
        <span>FNF Remix Web · v2.0</span>
        <span>↑ ↓ Navegar · Enter Elegir · Clic activa música</span>
      </div>

      {loadError && (
        <p
          role="alert"
          className="fixed bottom-5 right-5 z-30 rounded-xl border-2 border-rose-500 bg-rose-950/95 px-4 py-2 text-sm font-semibold text-rose-100"
        >
          {loadError}
        </p>
      )}

      {/* Credits Modal */}
      {creditsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Créditos"
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div className="comic-card w-full max-w-md rounded-3xl bg-[#131126] p-6 text-white">
            <div className="flex items-center justify-between border-b-2 border-[#2a254d] pb-3">
              <h2 className="font-display text-3xl text-[#facc15] ink-outline-sm">CREDITS</h2>
              <button
                type="button"
                onClick={() => setCreditsOpen(false)}
                aria-label="Cerrar créditos"
                className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-[#090814] text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-200">
              <div>
                <div className="font-display text-base text-[#38bdf8]">Friday Night Funkin&apos;</div>
                <p className="text-xs text-slate-300">
                  ninjamuffin99, PhantomArcade, evilsk8r &amp; Kawai Sprite (Funkin&apos; Crew)
                </p>
              </div>
              <div>
                <div className="font-display text-base text-[#4ade80]">Contenido incluido</div>
                <p className="text-xs text-slate-300">
                  Blammed Erect, DadBattle Erect, Weekend 1 (Lit Up, Darnell, 2Hot, Blazin&apos;),
                  M.I.L.F Pico &amp; Stress (Pico Mix) con cinemática de Tankman.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
