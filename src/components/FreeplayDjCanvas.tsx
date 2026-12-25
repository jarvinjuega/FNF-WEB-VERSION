import { useEffect, useRef, useState } from 'react';
import {
  AnimateAtlasRenderer,
  type RawBtaAnimationJson,
  type RawSpritemapJson,
  parseAnimateAtlas,
  parseJsonWithBom,
} from '../game/animateAtlas';
import { FREEPLAY_DJ_BF_ASSETS, FREEPLAY_DJ_PICO_ASSETS } from '../game/freeplayAssets';
import type { PlayableCharFilter } from '../game/types';

// Measured from both DJ Freeplay atlases:
// DJ BF Idle: minX=-643, minY=-56, maxX=-247, maxY=387 (396x444) -> centerX=-445, bottomY=387
// DJ Pico Idle: minX=-643, minY=-90, maxX=-247, maxY=387 (396x477) -> centerX=-445, bottomY=387
const DJ_CENTER_X = -445;
const DJ_BOTTOM_Y = 387;

export type DjActionState = 'intro' | 'idle' | 'confirm' | 'charSelect';

interface FreeplayDjCanvasProps {
  playableChar: PlayableCharFilter;
  action: DjActionState;
  onActionDone?: (finishedAction: DjActionState) => void;
}

const rendererCache: Partial<Record<PlayableCharFilter, AnimateAtlasRenderer>> = {};
const loadPromises: Partial<Record<PlayableCharFilter, Promise<AnimateAtlasRenderer | null>>> = {};

function loadDjAtlas(char: PlayableCharFilter): Promise<AnimateAtlasRenderer | null> {
  if (rendererCache[char]) return Promise.resolve(rendererCache[char]!);
  if (loadPromises[char]) return loadPromises[char]!;

  const cfg = char === 'pico' ? FREEPLAY_DJ_PICO_ASSETS : FREEPLAY_DJ_BF_ASSETS;
  const p = Promise.all([
    fetch(cfg.animUrl)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('DJ anim 404'))))
      .then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
    fetch(cfg.mapUrl)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('DJ map 404'))))
      .then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('DJ PNG failed'));
      img.src = cfg.pngUrl;
    }),
  ])
    .then(([anim, map, img]) => {
      const r = new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img);
      rendererCache[char] = r;
      return r;
    })
    .catch(() => {
      delete loadPromises[char];
      return null;
    });

  loadPromises[char] = p;
  return p;
}

export function FreeplayDjCanvas({ playableChar, action, onActionDone }: FreeplayDjCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [readyChar, setReadyChar] = useState<PlayableCharFilter | null>(
    rendererCache[playableChar] ? playableChar : null
  );
  const actionRef = useRef<DjActionState>(action);
  const animTimeRef = useRef(0);
  const doneFiredRef = useRef(false);
  const onDoneRef = useRef(onActionDone);
  onDoneRef.current = onActionDone;

  useEffect(() => {
    actionRef.current = action;
    animTimeRef.current = 0;
    doneFiredRef.current = false;
  }, [action, playableChar]);

  useEffect(() => {
    let active = true;
    void loadDjAtlas(playableChar).then((r) => {
      if (active && r) setReadyChar(playableChar);
    });
    return () => {
      active = false;
    };
  }, [playableChar]);

  useEffect(() => {
    const canvas = canvasRef.current;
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
      animTimeRef.current += dt;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = 480;
      const ch = 480;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const renderer = rendererCache[playableChar];
      if (renderer) {
        const act = actionRef.current;
        const labelName =
          act === 'intro'
            ? 'Intro'
            : act === 'confirm'
            ? 'Confirm'
            : act === 'charSelect'
            ? 'To Character Select'
            : 'Idle';
        const isLoop = act === 'idle';
        const label = renderer.getLabel(labelName);
        const fps = renderer.atlas.framerate || 24;

        const scale = playableChar === 'pico' ? 0.86 : 0.90;
        const originX = cw * 0.5 - DJ_CENTER_X * scale;
        const originY = ch - 18 - DJ_BOTTOM_Y * scale;

        renderer.drawLabelAtOrigin(
          ctx,
          labelName,
          animTimeRef.current,
          isLoop,
          originX,
          originY,
          scale,
          1
        );

        if (!isLoop && label && !doneFiredRef.current) {
          const durSec = label.duration / fps;
          if (animTimeRef.current >= durSec) {
            const finished = act;
            doneFiredRef.current = true;
            if (finished === 'intro') {
              actionRef.current = 'idle';
              animTimeRef.current = 0;
              doneFiredRef.current = false;
            }
            onDoneRef.current?.(finished);
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [playableChar]);

  return (
    <div className="relative flex h-[300px] w-[300px] md:h-[400px] md:w-[400px] lg:h-[460px] lg:w-[460px] max-h-[58vh] max-w-full items-end justify-center">
      <canvas
        ref={canvasRef}
        aria-label={playableChar === 'pico' ? 'DJ Pico animado' : 'DJ Boyfriend animado'}
        className="h-full w-full drop-shadow-[0_10px_0_rgba(9,8,20,0.55)]"
      />
      {readyChar !== playableChar && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-xl border-[3px] border-[#090814] bg-black/75 px-3 py-1.5 font-display text-sm text-[#facc15]">
            {playableChar === 'pico' ? 'DJ PICO...' : 'DJ BF...'}
          </div>
        </div>
      )}
    </div>
  );
}
