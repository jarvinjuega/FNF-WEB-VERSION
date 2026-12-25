import { useEffect, useRef, useState } from 'react';
import {
  AnimateAtlasRenderer,
  type RawBtaAnimationJson,
  type RawSpritemapJson,
  parseAnimateAtlas,
  parseJsonWithBom,
} from '../game/animateAtlas';
import { type SimpleSubTexture, parseSimpleSparrowMap } from '../game/freeplayAssets';
import {
  RESULTS_BF_ATLASES,
  RESULTS_BF_GREAT_GF_ATLAS,
  RESULTS_BF_HEARTS_ATLAS,
  RESULTS_CLEAR_LEFT_PNG_URL,
  RESULTS_CLEAR_LEFT_XML_URL,
  RESULTS_CLEAR_RIGHT_PNG_URL,
  RESULTS_CLEAR_RIGHT_XML_URL,
  RESULTS_CLEAR_TEXT_URL,
  RESULTS_PICO_ATLASES,
  RESULTS_SCORE_DIGITS_PNG_URL,
  RESULTS_SCORE_DIGITS_XML_URL,
  RESULTS_TALLIE_NUM_PNG_URL,
  RESULTS_TALLIE_NUM_XML_URL,
  type ResultsAtlasDef,
  type ResultsRankKey,
} from '../game/resultsAssets';

interface LoadedSheet {
  img: HTMLImageElement;
  frames: SimpleSubTexture[];
}

const sheetCache = new Map<string, LoadedSheet>();
const sheetPromises = new Map<string, Promise<LoadedSheet | null>>();

export function loadSparrowSheet(xmlUrl: string, pngUrl: string): Promise<LoadedSheet | null> {
  const key = `${xmlUrl}|${pngUrl}`;
  if (sheetCache.has(key)) return Promise.resolve(sheetCache.get(key)!);
  if (sheetPromises.has(key)) return sheetPromises.get(key)!;

  const p = Promise.all([
    fetch(xmlUrl).then((r) => (r.ok ? r.text() : Promise.reject(new Error('xml 404')))),
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('png fail'));
      img.src = pngUrl;
    }),
  ])
    .then(([xml, img]) => {
      const loaded: LoadedSheet = { img, frames: parseSimpleSparrowMap(xml) };
      sheetCache.set(key, loaded);
      return loaded;
    })
    .catch(() => {
      sheetPromises.delete(key);
      return null;
    });

  sheetPromises.set(key, p);
  return p;
}

function drawFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  f: SimpleSubTexture,
  dx: number,
  dy: number,
  scale: number
): void {
  const fw = f.frameWidth || (f.rotated ? f.height : f.width);
  const fh = f.frameHeight || (f.rotated ? f.width : f.height);
  const offX = -f.frameX;
  const offY = -f.frameY;

  ctx.save();
  ctx.translate(dx, dy);
  ctx.scale(scale, scale);
  if (f.rotated) {
    ctx.translate(offX, offY + f.width);
    ctx.rotate(-Math.PI / 2);
    ctx.drawImage(img, f.x, f.y, f.width, f.height, 0, 0, f.width, f.height);
  } else {
    ctx.drawImage(img, f.x, f.y, f.width, f.height, offX, offY, f.width, f.height);
  }
  ctx.restore();
  void fw;
  void fh;
}

export function ResultsAnimatedSprite({
  xmlUrl,
  pngUrl,
  fps = 24,
  loop = false,
  loopFromFrame = 0,
  prefix,
  className = '',
  alt = '',
}: {
  xmlUrl: string;
  pngUrl: string;
  fps?: number;
  loop?: boolean;
  loopFromFrame?: number;
  prefix?: string;
  className?: string;
  alt?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sheet, setSheet] = useState<LoadedSheet | null>(
    sheetCache.get(`${xmlUrl}|${pngUrl}`) ?? null
  );

  useEffect(() => {
    let active = true;
    void loadSparrowSheet(xmlUrl, pngUrl).then((s) => {
      if (active && s) setSheet(s);
    });
    return () => {
      active = false;
    };
  }, [xmlUrl, pngUrl]);

  useEffect(() => {
    if (!sheet || !canvasRef.current) return;
    const frames = prefix
      ? sheet.frames.filter((f) => f.name.startsWith(prefix))
      : sheet.frames;
    if (frames.length === 0) return;

    const maxW = Math.max(...frames.map((f) => f.frameWidth || (f.rotated ? f.height : f.width)), 1);
    const maxH = Math.max(...frames.map((f) => f.frameHeight || (f.rotated ? f.width : f.height)), 1);
    const canvas = canvasRef.current;
    canvas.width = maxW;
    canvas.height = maxH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let start = performance.now();
    let stopped = false;

    const render = (now: number) => {
      if (stopped) return;
      const elapsedSec = (now - start) / 1000;
      const rawIdx = Math.floor(elapsedSec * fps);
      let idx: number;
      if (loop) {
        if (rawIdx < frames.length) {
          idx = rawIdx;
        } else {
          const loopStart = Math.min(loopFromFrame, frames.length - 1);
          const span = Math.max(1, frames.length - loopStart);
          idx = loopStart + ((rawIdx - loopStart) % span);
        }
      } else {
        idx = Math.min(frames.length - 1, rawIdx);
      }

      ctx.clearRect(0, 0, maxW, maxH);
      drawFrameToCanvas(ctx, sheet.img, frames[idx], 0, 0, 1);

      if (loop || idx < frames.length - 1) {
        raf = requestAnimationFrame(render);
      }
    };

    raf = requestAnimationFrame(render);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
    };
  }, [sheet, fps, loop, loopFromFrame, prefix]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={alt || undefined}
      aria-hidden={!alt}
      className={className}
    />
  );
}

const DIGIT_WORD_MAP: Record<string, string> = {
  '0': 'ZERO DIGITAL',
  '1': 'ONE DIGITAL',
  '2': 'TWO DIGITAL',
  '3': 'THREE DIGITAL',
  '4': 'FOUR DIGITAL',
  '5': 'FIVE DIGITAL',
  '6': 'SIX DIGITAL',
  '7': 'SEVEN DIGITAL',
  '8': 'EIGHT DIGITAL',
  '9': 'NINE DIGITAL',
};

export function DigitalScoreStrip({
  score,
  maxDigits = 7,
  className = '',
}: {
  score: number;
  maxDigits?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sheet, setSheet] = useState<LoadedSheet | null>(
    sheetCache.get(`${RESULTS_SCORE_DIGITS_XML_URL}|${RESULTS_SCORE_DIGITS_PNG_URL}`) ?? null
  );

  useEffect(() => {
    let active = true;
    void loadSparrowSheet(RESULTS_SCORE_DIGITS_XML_URL, RESULTS_SCORE_DIGITS_PNG_URL).then((s) => {
      if (active && s) setSheet(s);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!sheet || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clamped = Math.max(0, Math.floor(score));
    const str = String(clamped).padStart(maxDigits, ' ').slice(-maxDigits);
    const slotW = 54;
    const slotH = 74;
    canvas.width = maxDigits * slotW;
    canvas.height = slotH;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const prefix = ch === ' ' ? 'DISABLED' : DIGIT_WORD_MAP[ch] ?? 'DISABLED';
      const frames = sheet.frames.filter((f) => f.name.startsWith(prefix));
      const f = frames[frames.length - 1];
      if (!f) continue;
      const fw = f.frameWidth || f.width;
      const fh = f.frameHeight || f.height;
      const scale = Math.min((slotW - 4) / Math.max(1, fw), (slotH - 4) / Math.max(1, fh));
      const dx = i * slotW + (slotW - fw * scale) * 0.5;
      const dy = (slotH - fh * scale) * 0.5;
      drawFrameToCanvas(ctx, sheet.img, f, dx, dy, scale);
    }
  }, [sheet, score, maxDigits]);

  if (!sheet) {
    return (
      <div className={`font-mono-num text-4xl font-extrabold tracking-widest text-white ${className}`}>
        {Math.max(0, Math.floor(score)).toLocaleString('es-ES')}
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-label={`Puntuación ${score}`}
      className={className}
    />
  );
}

export function TallieNumberCanvas({
  value,
  color,
  className = '',
}: {
  value: number;
  color: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sheet, setSheet] = useState<LoadedSheet | null>(
    sheetCache.get(`${RESULTS_TALLIE_NUM_XML_URL}|${RESULTS_TALLIE_NUM_PNG_URL}`) ?? null
  );

  useEffect(() => {
    let active = true;
    void loadSparrowSheet(RESULTS_TALLIE_NUM_XML_URL, RESULTS_TALLIE_NUM_PNG_URL).then((s) => {
      if (active && s) setSheet(s);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!sheet || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const str = String(Math.max(0, Math.floor(value)));
    const slotW = 30;
    const slotH = 44;
    canvas.width = Math.max(1, str.length) * slotW;
    canvas.height = slotH;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw digits into an offscreen canvas then tint with crisp color
    const off = document.createElement('canvas');
    off.width = canvas.width;
    off.height = canvas.height;
    const octx = off.getContext('2d');
    if (!octx) return;

    for (let i = 0; i < str.length; i++) {
      const d = str[i];
      const f = sheet.frames.find((fr) => fr.name.startsWith(`${d} small`));
      if (!f) continue;
      const fw = f.frameWidth || f.width;
      const fh = f.frameHeight || f.height;
      const scale = Math.min((slotW - 2) / Math.max(1, fw), (slotH - 4) / Math.max(1, fh));
      drawFrameToCanvas(octx, sheet.img, f, i * slotW + (slotW - fw * scale) * 0.5, (slotH - fh * scale) * 0.5, scale);
    }

    octx.globalCompositeOperation = 'source-in';
    octx.fillStyle = color;
    octx.fillRect(0, 0, off.width, off.height);

    ctx.drawImage(off, 0, 0);
  }, [sheet, value, color]);

  if (!sheet) {
    return (
      <span className={`font-mono-num font-black ${className}`} style={{ color }}>
        {value}
      </span>
    );
  }

  return <canvas ref={canvasRef} aria-label={String(value)} className={className} />;
}

export function ClearPercentSprite({
  percent,
  className = '',
}: {
  percent: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sheets, setSheets] = useState<{ left: LoadedSheet; right: LoadedSheet } | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([
      loadSparrowSheet(RESULTS_CLEAR_LEFT_XML_URL, RESULTS_CLEAR_LEFT_PNG_URL),
      loadSparrowSheet(RESULTS_CLEAR_RIGHT_XML_URL, RESULTS_CLEAR_RIGHT_PNG_URL),
    ]).then(([left, right]) => {
      if (active && left && right) setSheets({ left, right });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!sheets || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const val = Math.max(0, Math.min(100, Math.round(percent)));
    const str = String(val);
    const slotW = 58;
    const slotH = 88;
    canvas.width = str.length * slotW;
    canvas.height = slotH;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < str.length; i++) {
      const d = str[i];
      const useSheet = i === str.length - 1 ? sheets.right : sheets.left;
      const f = useSheet.frames.find((fr) => fr.name.startsWith(`number ${d} `));
      if (!f) continue;
      const fw = f.frameWidth || f.width;
      const fh = f.frameHeight || f.height;
      const scale = Math.min((slotW - 2) / Math.max(1, fw), (slotH - 4) / Math.max(1, fh));
      drawFrameToCanvas(
        ctx,
        useSheet.img,
        f,
        i * slotW + (slotW - fw * scale) * 0.5,
        (slotH - fh * scale) * 0.5,
        scale
      );
    }
  }, [sheets, percent]);

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <img
        src={RESULTS_CLEAR_TEXT_URL}
        alt="Clear"
        draggable={false}
        className="h-11 w-auto object-contain"
      />
      {sheets ? (
        <canvas ref={canvasRef} aria-label={`${Math.round(percent)}%`} className="h-14 w-auto" />
      ) : (
        <span className="font-display text-4xl text-[#facc15] ink-outline-sm">
          {Math.round(percent)}%
        </span>
      )}
    </div>
  );
}

const resultsAtlasCache = new Map<string, AnimateAtlasRenderer>();
const resultsAtlasPromises = new Map<string, Promise<AnimateAtlasRenderer | null>>();

function loadResultsAtlas(def: ResultsAtlasDef): Promise<AnimateAtlasRenderer | null> {
  const key = def.animUrl;
  if (resultsAtlasCache.has(key)) return Promise.resolve(resultsAtlasCache.get(key)!);
  if (resultsAtlasPromises.has(key)) return resultsAtlasPromises.get(key)!;

  const p = Promise.all([
    fetch(def.animUrl)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('anim 404'))))
      .then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
    fetch(def.mapUrl)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('map 404'))))
      .then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('png fail'));
      img.src = def.pngUrl;
    }),
  ])
    .then(([anim, map, img]) => {
      const renderer = new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img);
      resultsAtlasCache.set(key, renderer);
      return renderer;
    })
    .catch(() => {
      resultsAtlasPromises.delete(key);
      return null;
    });

  resultsAtlasPromises.set(key, p);
  return p;
}

export function ResultsCharacterCanvas({
  isPico,
  rankKey,
  className = '',
}: {
  isPico: boolean;
  rankKey: ResultsRankKey;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loaded, setLoaded] = useState<{
    main: AnimateAtlasRenderer;
    extra: AnimateAtlasRenderer | null;
    def: ResultsAtlasDef;
    extraDef: ResultsAtlasDef | null;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const def = isPico ? RESULTS_PICO_ATLASES[rankKey] : RESULTS_BF_ATLASES[rankKey];
    const extraDef =
      !isPico && rankKey === 'PERFECT'
        ? RESULTS_BF_HEARTS_ATLAS
        : !isPico && rankKey === 'GREAT'
        ? RESULTS_BF_GREAT_GF_ATLAS
        : null;

    setLoaded(null);
    void Promise.all([
      loadResultsAtlas(def),
      extraDef ? loadResultsAtlas(extraDef) : Promise.resolve(null),
    ]).then(([main, extra]) => {
      if (active && main) {
        setLoaded({ main, extra, def, extraDef });
      }
    });

    return () => {
      active = false;
    };
  }, [isPico, rankKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loaded) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { main, extra, def, extraDef } = loaded;
    const b = main.measureRootBounds(def.boundsFrame);
    const bw = Math.max(80, b.maxX - b.minX);
    const bh = Math.max(80, b.maxY - b.minY);
    const bcx = (b.minX + b.maxX) * 0.5;
    const bcy = (b.minY + b.maxY) * 0.5;

    let raf = 0;
    const start = performance.now();
    let cancelled = false;

    const frame = (now: number) => {
      if (cancelled) return;
      const elapsedSec = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = 720;
      const ch = 680;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const scale = Math.min((cw * 0.94) / bw, (ch * 0.94) / bh, 2.15);
      const originX = cw * 0.52 - bcx * scale;
      const originY = ch * 0.56 - bcy * scale;

      const fps = main.atlas.framerate || 24;
      const intro = def.introLabel ? main.getLabel(def.introLabel) : null;
      const loopLbl = def.loopLabel ? main.getLabel(def.loopLabel) : null;

      if (extra && extraDef) {
        const exScale = scale * (rankKey === 'PERFECT' ? 0.72 : 0.92);
        const exLabel = extraDef.loopLabel ? extra.getLabel(extraDef.loopLabel) : null;
        if (exLabel) {
          extra.drawLabelAtOrigin(
            ctx,
            exLabel.name,
            elapsedSec,
            true,
            originX + (rankKey === 'GREAT' ? 110 * scale : 0),
            originY + (rankKey === 'PERFECT' ? -130 * scale : 20 * scale),
            exScale,
            1
          );
        }
      }

      if (intro && loopLbl) {
        const introSec = intro.duration / fps;
        if (elapsedSec < introSec) {
          main.drawLabelAtOrigin(ctx, intro.name, elapsedSec, false, originX, originY, scale, 1);
        } else {
          main.drawLabelAtOrigin(
            ctx,
            loopLbl.name,
            elapsedSec - introSec,
            true,
            originX,
            originY,
            scale,
            1
          );
        }
      } else {
        const totalFrames = main.atlas.rootDuration || 1;
        const fIdx = Math.floor(elapsedSec * fps) % totalFrames;
        main.drawRootFrameAtOrigin(ctx, fIdx, originX, originY, scale, 1);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [loaded, rankKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={isPico ? `Animación de resultado de Pico ${rankKey}` : `Animación de resultado de Boyfriend ${rankKey}`}
      className={`h-full w-full drop-shadow-[0_12px_0_rgba(9,8,20,0.45)] ${className}`}
    />
  );
}
