import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import {
  AnimateAtlasRenderer,
  type RawBtaAnimationJson,
  type RawSpritemapJson,
  parseAnimateAtlas,
  parseJsonWithBom,
} from '../game/animateAtlas';
import { getSongsForPlayableChar } from '../game/songs';
import type { PlayableCharFilter } from '../game/types';

interface CharacterSelectProps {
  currentChar: PlayableCharFilter;
  onSelectChar: (char: PlayableCharFilter) => void;
  onClose: () => void;
}

const BF_CHILL_ANIM_URL = '/assets/aistudio/Animation_5305b5ac.json';
const BF_CHILL_MAP_URL = '/assets/aistudio/spritemap1_843461e0.json';
const BF_CHILL_PNG_URL = '/assets/aistudio/spritemap1_7a9a596b.png';

const PICO_CHILL_ANIM_URL = '/assets/aistudio/Animation_1c74d5c8.json';
const PICO_CHILL_MAP_URL = '/assets/aistudio/spritemap1_3ac35ecc.json';
const PICO_CHILL_PNG_URL = '/assets/aistudio/spritemap1_d51dc16f.png';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });
}

async function loadChillAtlas(
  animUrl: string,
  mapUrl: string,
  pngUrl: string
): Promise<AnimateAtlasRenderer> {
  const [animText, mapText, img] = await Promise.all([
    fetch(animUrl).then((r) => r.text()),
    fetch(mapUrl).then((r) => r.text()),
    loadImage(pngUrl),
  ]);
  const animJson = parseJsonWithBom<RawBtaAnimationJson>(animText);
  const mapJson = parseJsonWithBom<RawSpritemapJson>(mapText);
  const atlas = parseAnimateAtlas(animJson, mapJson);
  return new AnimateAtlasRenderer(atlas, img);
}

const CHAR_META: Record<
  PlayableCharFilter,
  {
    name: string;
    tag: string;
    accent: string;
    bgGlow: string;
    desc: string;
  }
> = {
  bf: {
    name: 'BOYFRIEND',
    tag: 'BF CHILL',
    accent: '#38bdf8',
    bgGlow: 'rgba(56, 189, 248, 0.34)',
    desc: 'Blammed Erect · DadBattle Erect · 2Hot (BF Mix)',
  },
  pico: {
    name: 'PICO',
    tag: 'PICO CHILL',
    accent: '#4ade80',
    bgGlow: 'rgba(74, 222, 128, 0.34)',
    desc: 'Weekend 1 · Lit Up · Darnell · 2Hot · Stress · M.I.L.F · Blazin\'',
  },
};

export function CharacterSelect({
  currentChar,
  onSelectChar,
  onClose,
}: CharacterSelectProps) {
  const [focused, setFocused] = useState<PlayableCharFilter>(currentChar);
  const [confirming, setConfirming] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bfRef = useRef<AnimateAtlasRenderer | null>(null);
  const picoRef = useRef<AnimateAtlasRenderer | null>(null);
  const focusedRef = useRef<PlayableCharFilter>(currentChar);
  const confirmingRef = useRef(false);
  const animStateRef = useRef({
    bf: { label: 'slidein' as string, time: 0, loop: false },
    pico: { label: 'slidein' as string, time: 0, loop: false },
  });
  const confirmTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    focusedRef.current = focused;
    if (!confirmingRef.current) {
      if (focused === 'bf') {
        animStateRef.current.bf = { label: 'idle', time: 0, loop: true };
        animStateRef.current.pico = { label: 'deselect', time: 0, loop: false };
      } else {
        animStateRef.current.pico = { label: 'idle', time: 0, loop: true };
        animStateRef.current.bf = { label: 'deselect', time: 0, loop: false };
      }
    }
  }, [focused]);

  const confirmSelection = (target: PlayableCharFilter) => {
    if (confirmingRef.current) return;
    confirmingRef.current = true;
    setFocused(target);
    focusedRef.current = target;
    setConfirming(true);
    animStateRef.current[target] = { label: 'select', time: 0, loop: false };
    const other: PlayableCharFilter = target === 'bf' ? 'pico' : 'bf';
    animStateRef.current[other] = { label: 'slideout', time: 0, loop: false };
    confirmTimeoutRef.current = window.setTimeout(() => {
      onSelectChar(target);
    }, 560);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (confirmingRef.current) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        e.stopPropagation();
        setFocused('bf');
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        e.stopPropagation();
        setFocused('pico');
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        confirmSelection(focusedRef.current);
      } else if (e.code === 'Escape' || e.code === 'Tab') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadChillAtlas(BF_CHILL_ANIM_URL, BF_CHILL_MAP_URL, BF_CHILL_PNG_URL),
      loadChillAtlas(PICO_CHILL_ANIM_URL, PICO_CHILL_MAP_URL, PICO_CHILL_PNG_URL),
    ])
      .then(([bf, pico]) => {
        if (cancelled) {
          bf.dispose();
          pico.dispose();
          return;
        }
        bfRef.current = bf;
        picoRef.current = pico;
        setLoaded(true);
        animStateRef.current = {
          bf: {
            label: focusedRef.current === 'bf' ? 'slidein' : 'deselect',
            time: 0,
            loop: false,
          },
          pico: {
            label: focusedRef.current === 'pico' ? 'slidein' : 'deselect',
            time: 0,
            loop: false,
          },
        };
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Error cargando personajes.');
        }
      });

    return () => {
      cancelled = true;
      if (confirmTimeoutRef.current !== null) {
        window.clearTimeout(confirmTimeoutRef.current);
      }
      bfRef.current?.dispose();
      picoRef.current?.dispose();
      bfRef.current = null;
      picoRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();

    const drawChar = (
      renderer: AnimateAtlasRenderer | null,
      key: PlayableCharFilter,
      cx: number,
      footY: number,
      baseScale: number,
      dt: number
    ) => {
      const state = animStateRef.current[key];
      state.time += dt;
      if (state.label === 'slidein' && renderer) {
        const lbl = renderer.getLabel('slidein');
        const dur = lbl ? lbl.duration / (renderer.atlas.framerate || 24) : 0.35;
        if (state.time >= dur) {
          state.label = focusedRef.current === key ? 'idle' : 'deselect';
          state.time = 0;
          state.loop = focusedRef.current === key;
        }
      }
      if (!renderer) return;
      const isActive = focusedRef.current === key;
      const bounds = renderer.idleBounds;
      const bCx = (bounds.minX + bounds.maxX) * 0.5;
      const bFootY = bounds.maxY;
      const bH = Math.max(120, bounds.maxY - bounds.minY);
      const scale = (baseScale / bH) * (isActive ? 1.08 : 0.9);

      // Spotlight disc under feet
      ctx.save();
      const grad = ctx.createRadialGradient(
        cx,
        footY - 6,
        12,
        cx,
        footY - 6,
        isActive ? baseScale * 0.56 : baseScale * 0.38
      );
      grad.addColorStop(0, isActive ? CHAR_META[key].bgGlow : 'rgba(148, 163, 184, 0.14)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, footY, baseScale * 0.55, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isActive ? CHAR_META[key].accent : 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = isActive ? 4 : 2;
      ctx.beginPath();
      ctx.ellipse(cx, footY, baseScale * (isActive ? 0.34 : 0.27), 16, 0, 0, Math.PI * 2);
      ctx.stroke();

      const alpha = isActive || confirmingRef.current ? 1 : 0.52;
      renderer.drawLabelAtOrigin(
        ctx,
        state.label,
        state.time,
        state.loop,
        cx - bCx * scale,
        footY - bFootY * scale,
        scale,
        alpha
      );
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, rect.width || window.innerWidth);
      const h = Math.max(240, rect.height || window.innerHeight);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Background dark purple/indigo stage with diagonal yellow accent stripe
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#120b28');
      bg.addColorStop(0.55, '#1e1342');
      bg.addColorStop(1, '#0d0920');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = focusedRef.current === 'pico' ? '#4ade80' : '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(w * 0.35, 0);
      ctx.lineTo(w * 0.65, 0);
      ctx.lineTo(w * 0.42, h);
      ctx.lineTo(w * 0.12, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const floorY = h * 0.71;
      const targetCharH = Math.max(200, Math.min(360, h * 0.44));
      const leftX = w * 0.30;
      const rightX = w * 0.70;

      // Draw unfocused first so active renders cleanly on top
      if (focusedRef.current === 'bf') {
        drawChar(picoRef.current, 'pico', rightX, floorY, targetCharH, dt);
        drawChar(bfRef.current, 'bf', leftX, floorY, targetCharH, dt);
      } else {
        drawChar(bfRef.current, 'bf', leftX, floorY, targetCharH, dt);
        drawChar(picoRef.current, 'pico', rightX, floorY, targetCharH, dt);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const bfCount = getSongsForPlayableChar('bf').length;
  const picoCount = getSongsForPlayableChar('pico').length;
  const activeMeta = CHAR_META[focused];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Selector de personaje"
      data-testid="char-select"
      className="fixed inset-0 z-30 flex flex-col justify-between overflow-hidden bg-[#120b28] text-white"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full pointer-events-none" />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between border-b-[4px] border-[#090814] bg-[#090814]/90 px-5 py-3">
        <button
          type="button"
          onClick={onClose}
          className="comic-btn flex h-10 items-center gap-2 rounded-xl bg-[#1e1b36] px-4 text-sm font-bold text-white hover:bg-[#2d2752] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-[#facc15]" />
          Volver
        </button>

        <h1 className="font-display text-2xl sm:text-3xl tracking-wider text-[#facc15] ink-outline-sm">
          ELIGE TU PERSONAJE
        </h1>

        <span className="hidden sm:inline-block rounded-lg border-2 border-[#facc15]/60 bg-[#1e1b36] px-3 py-1 font-mono-num text-xs font-extrabold text-[#facc15]">
          TAB / ESC
        </span>
      </div>

      {/* Clickable Left / Right Hit Zones */}
      <div className="relative z-10 grid flex-1 grid-cols-2">
        <button
          type="button"
          data-char-option="bf"
          aria-pressed={focused === 'bf'}
          onClick={() => {
            if (focused === 'bf') confirmSelection('bf');
            else setFocused('bf');
          }}
          className="flex h-full cursor-pointer flex-col items-center justify-end pb-6 focus:outline-none"
        >
          <div
            className={`comic-card rounded-2xl px-6 py-2.5 transition-transform ${
              focused === 'bf'
                ? 'scale-105 border-[#38bdf8] bg-[#0b1f33]/95'
                : 'border-[#090814] bg-[#131126]/75 opacity-75 hover:opacity-100'
            }`}
          >
            <div className="font-display text-2xl text-[#38bdf8] ink-outline-sm">BOYFRIEND</div>
            <div className="font-mono-num text-xs font-extrabold text-slate-200">
              {bfCount} canciones
            </div>
          </div>
        </button>

        <button
          type="button"
          data-char-option="pico"
          aria-pressed={focused === 'pico'}
          onClick={() => {
            if (focused === 'pico') confirmSelection('pico');
            else setFocused('pico');
          }}
          className="flex h-full cursor-pointer flex-col items-center justify-end pb-6 focus:outline-none"
        >
          <div
            className={`comic-card rounded-2xl px-6 py-2.5 transition-transform ${
              focused === 'pico'
                ? 'scale-105 border-[#4ade80] bg-[#0b2919]/95'
                : 'border-[#090814] bg-[#131126]/75 opacity-75 hover:opacity-100'
            }`}
          >
            <div className="font-display text-2xl text-[#4ade80] ink-outline-sm">PICO</div>
            <div className="font-mono-num text-xs font-extrabold text-slate-200">
              {picoCount} canciones
            </div>
          </div>
        </button>
      </div>

      {/* Bottom Info & Confirm Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t-[4px] border-[#090814] bg-[#090814]/92 px-6 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="font-display text-xl tracking-wide ink-outline-sm"
              style={{ color: activeMeta.accent }}
            >
              {activeMeta.name}
            </span>
            <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-black tracking-widest text-slate-200">
              {activeMeta.tag}
            </span>
          </div>
          <p className="truncate text-xs font-semibold text-slate-300">{activeMeta.desc}</p>
          {!loaded && !loadError && (
            <p className="text-[11px] font-bold text-[#facc15]">Cargando sprites animados...</p>
          )}
          {loadError && (
            <p className="text-[11px] font-bold text-rose-400">{loadError}</p>
          )}
        </div>

        <button
          type="button"
          data-char-confirm="true"
          disabled={confirming}
          onClick={() => confirmSelection(focused)}
          className="comic-btn flex items-center gap-2 rounded-2xl px-8 py-3 font-display text-xl tracking-wide text-[#090814] disabled:opacity-75 cursor-pointer"
          style={{ backgroundColor: activeMeta.accent }}
        >
          <Check className="h-6 w-6 stroke-[3]" />
          {confirming ? 'SELECCIONADO' : `ELEGIR ${activeMeta.name}`}
        </button>
      </div>
    </div>
  );
}
