import {
  AnimateAtlasRenderer,
  parseAnimateAtlas,
  parseJsonWithBom,
  type RawBtaAnimationJson,
  type RawBtaElement,
  type RawBtaFrame,
  type RawBtaLayer,
  type RawBtaTimeline,
  type RawSpritemapJson,
} from './animateAtlas';
import { getSparrowDrawRect, parseSparrowXml } from './sparrowParser';
import type { AtlasFrame, SpriteAtlas } from './types';

/**
 * Exact uploaded asset URLs for Spookeez Erect & BF Fake Death easter egg.
 */
export const BF_DARK_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_29c4b381.json',
  map: '/assets/aistudio/spritemap1_c322669a.json',
  png: '/assets/aistudio/spritemap1_93f89501.png',
} as const;

export const GF_DARK_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_eec4a033.json',
  map: '/assets/aistudio/spritemap1_ae674f44.json',
  png: '/assets/aistudio/spritemap1_2c927dac.png',
} as const;

export const SPOOKY_DARK_SPARROW_URLS = {
  xml: '/assets/aistudio/spooky_dark_baf88a0e.xml',
  png: '/assets/aistudio/spooky_dark_f919a8e5.png',
} as const;

export const BF_FAKE_DEATH_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_0df1e862.json',
  map: '/assets/aistudio/spritemap1_d9c11b99.json',
  png: '/assets/aistudio/spritemap1_ea35abf5.png',
} as const;

export type BfDarkAnimName =
  | 'idle'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT'
  | 'missLEFT'
  | 'missDOWN'
  | 'missUP'
  | 'missRIGHT'
  | 'hey'
  | 'scared';

export type GfDarkAnimName = 'idle' | 'cheer' | 'crying' | 'fear';

export type SpookyDarkAnimName =
  | 'idle'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT'
  | 'cheer';

export const SPOOKY_DARK_PREFIXES: Record<SpookyDarkAnimName, string> = {
  idle: 'spooky dance idle',
  singLEFT: 'note sing left',
  singDOWN: 'spooky DOWN note',
  singUP: 'spooky UP NOTE',
  singRIGHT: 'spooky sing right',
  cheer: 'Spookiez YEAH cheer',
};

const SPOOKY_DARK_OFFSETS: Record<SpookyDarkAnimName, { x: number; y: number }> = {
  idle: { x: 0, y: 0 },
  singLEFT: { x: -34, y: -4 },
  singDOWN: { x: -12, y: 6 },
  singUP: { x: -16, y: 6 },
  singRIGHT: { x: 24, y: -2 },
  cheer: { x: -8, y: 4 },
};

const BF_DARK_LABELS: Record<BfDarkAnimName, string> = {
  idle: 'Idle',
  singLEFT: 'Left',
  singDOWN: 'Down',
  singUP: 'Up',
  singRIGHT: 'Right',
  missLEFT: 'Left Miss',
  missDOWN: 'Down Miss',
  missUP: 'Up Miss',
  missRIGHT: 'Right Miss',
  hey: 'Hey',
  scared: 'Scared',
};

const GF_DARK_LABELS: Record<GfDarkAnimName, string> = {
  idle: 'Idle',
  cheer: 'Cheer',
  crying: 'Crying',
  fear: 'Fear',
};

// ---------------------------------------------------------------------------
// Standard Adobe Animate TextureAtlas -> BTA JSON normalizer (for BF Fake Death)
// ---------------------------------------------------------------------------

interface StandardMatrix3D {
  m00?: number;
  m01?: number;
  m10?: number;
  m11?: number;
  m30?: number;
  m31?: number;
}

interface StandardColor {
  alphaMultiplier?: number;
}

interface StandardElement {
  ATLAS_SPRITE_instance?: {
    name: string;
    Matrix3D?: StandardMatrix3D;
    color?: StandardColor;
  };
  SYMBOL_Instance?: {
    SYMBOL_name: string;
    firstFrame?: number;
    loop?: string;
    Matrix3D?: StandardMatrix3D;
    color?: StandardColor;
  };
}

interface StandardFrame {
  index?: number;
  duration?: number;
  name?: string;
  elements?: StandardElement[];
}

interface StandardLayer {
  Layer_name?: string;
  Frames?: StandardFrame[];
}

interface StandardTimeline {
  LAYERS?: StandardLayer[];
}

export interface RawStandardAnimateJson {
  ANIMATION?: {
    name?: string;
    SYMBOL_name?: string;
    TIMELINE?: StandardTimeline;
  };
  SYMBOL_DICTIONARY?: {
    Symbols?: Array<{
      SYMBOL_name: string;
      TIMELINE?: StandardTimeline;
    }>;
  };
  metadata?: {
    framerate?: number;
  };
}

function matrix3dToMx(
  m?: StandardMatrix3D
): [number, number, number, number, number, number] | undefined {
  if (!m) return undefined;
  return [
    m.m00 ?? 1,
    m.m01 ?? 0,
    m.m10 ?? 0,
    m.m11 ?? 1,
    m.m30 ?? 0,
    m.m31 ?? 0,
  ];
}

function mapLoopMode(loop?: string): string {
  if (loop === 'singleframe') return 'SF';
  if (loop === 'playonce') return 'PO';
  return 'LP';
}

function convertStandardTimeline(tl?: StandardTimeline): RawBtaTimeline {
  const layers: RawBtaLayer[] = [];
  for (const l of tl?.LAYERS ?? []) {
    const frames: RawBtaFrame[] = [];
    for (const f of l.Frames ?? []) {
      const elements: RawBtaElement[] = [];
      for (const el of f.elements ?? []) {
        if (el.ATLAS_SPRITE_instance) {
          const asi = el.ATLAS_SPRITE_instance;
          elements.push({
            ASI: {
              N: asi.name,
              MX: matrix3dToMx(asi.Matrix3D),
              C:
                asi.color?.alphaMultiplier !== undefined
                  ? { AM: asi.color.alphaMultiplier }
                  : undefined,
            },
          });
        } else if (el.SYMBOL_Instance) {
          const si = el.SYMBOL_Instance;
          elements.push({
            SI: {
              SN: si.SYMBOL_name,
              FF: si.firstFrame ?? 0,
              LP: mapLoopMode(si.loop),
              MX: matrix3dToMx(si.Matrix3D),
              C:
                si.color?.alphaMultiplier !== undefined
                  ? { AM: si.color.alphaMultiplier }
                  : undefined,
            },
          });
        }
      }
      frames.push({
        I: f.index ?? 0,
        DU: f.duration ?? 1,
        N: f.name,
        E: elements,
      });
    }
    layers.push({ LN: l.Layer_name, FR: frames });
  }
  return { L: layers };
}

/**
 * Converts standard Adobe Animate JSON (`ANIMATION` / `SYMBOL_DICTIONARY` / `metadata`)
 * into the compact BTA schema consumed by `parseAnimateAtlas`.
 */
export function normalizeStandardAnimateJson(
  raw: RawStandardAnimateJson | RawBtaAnimationJson
): RawBtaAnimationJson {
  if ('AN' in raw && raw.AN) return raw as RawBtaAnimationJson;
  const std = raw as RawStandardAnimateJson;
  return {
    AN: {
      N: std.ANIMATION?.name ?? '',
      SN: std.ANIMATION?.SYMBOL_name ?? '',
      TL: convertStandardTimeline(std.ANIMATION?.TIMELINE),
    },
    SD: {
      S: (std.SYMBOL_DICTIONARY?.Symbols ?? []).map((sym) => ({
        SN: sym.SYMBOL_name,
        TL: convertStandardTimeline(sym.TIMELINE),
      })),
    },
    MD: {
      FRT: std.metadata?.framerate ?? 24,
    },
  };
}

// ---------------------------------------------------------------------------
// Asset bundle
// ---------------------------------------------------------------------------

export interface SpookyCharacterBundle {
  bfDark: AnimateAtlasRenderer | null;
  gfDark: AnimateAtlasRenderer | null;
  spookyAtlas: SpriteAtlas | null;
  spookyImg: HTMLImageElement | null;
  bfFakeDeath: AnimateAtlasRenderer | null;
}

export function createEmptySpookyCharacterBundle(): SpookyCharacterBundle {
  return {
    bfDark: null,
    gfDark: null,
    spookyAtlas: null,
    spookyImg: null,
    bfFakeDeath: null,
  };
}

export function disposeSpookyCharacterBundle(bundle: SpookyCharacterBundle): void {
  bundle.bfDark?.dispose();
  bundle.gfDark?.dispose();
  bundle.bfFakeDeath?.dispose();
  bundle.bfDark = null;
  bundle.gfDark = null;
  bundle.spookyAtlas = null;
  bundle.spookyImg = null;
  bundle.bfFakeDeath = null;
}

export async function loadStandardOrBtaAtlas(
  urls: { anim: string; map: string; png: string },
  loadImage: (url: string) => Promise<HTMLImageElement>
): Promise<AnimateAtlasRenderer> {
  const [animRaw, map, img] = await Promise.all([
    fetch(urls.anim)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`404 ${urls.anim}`))))
      .then((t) => parseJsonWithBom<RawStandardAnimateJson | RawBtaAnimationJson>(t)),
    fetch(urls.map)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`404 ${urls.map}`))))
      .then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
    loadImage(urls.png),
  ]);
  const normalized = normalizeStandardAnimateJson(animRaw);
  return new AnimateAtlasRenderer(parseAnimateAtlas(normalized, map), img);
}

export async function loadSpookyDarkSparrow(
  loadImage: (url: string) => Promise<HTMLImageElement>
): Promise<{ atlas: SpriteAtlas; img: HTMLImageElement }> {
  const [xmlText, img] = await Promise.all([
    fetch(SPOOKY_DARK_SPARROW_URLS.xml).then((r) =>
      r.ok ? r.text() : Promise.reject(new Error('404 spooky_dark.xml'))
    ),
    loadImage(SPOOKY_DARK_SPARROW_URLS.png),
  ]);
  return { atlas: parseSparrowXml(xmlText), img };
}

// ---------------------------------------------------------------------------
// Draw helpers
// ---------------------------------------------------------------------------

/**
 * Draws BF Dark (`Animation_29c4b381.json`).
 * Exact measured bounds place feet at y ≈ 214 and center x ≈ 6 across all poses.
 */
export function drawBfDarkAtlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  anchorX: number,
  groundY: number,
  baseScale: number,
  anim: BfDarkAnimName,
  animTimeSec: number,
  loop = false
): void {
  const label = BF_DARK_LABELS[anim] ?? 'Idle';
  const s = baseScale * 0.96;
  const originX = anchorX - 6 * s;
  const originY = groundY - 214 * s;
  renderer.drawLabelAtOrigin(ctx, label, animTimeSec, loop, originX, originY, s, 1);
}

/**
 * Draws GF Dark (`Animation_eec4a033.json`) including her dark stereo speakers.
 * Exact measured bounds place speaker bottom at y ≈ 341 and center x ≈ 202.
 */
export function drawGfDarkAtlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  anchorX: number,
  groundY: number,
  baseScale: number,
  anim: GfDarkAnimName,
  animTimeSec: number,
  loop = true
): void {
  const label = GF_DARK_LABELS[anim] ?? 'Idle';
  const s = baseScale * 0.78;
  const originX = anchorX - 202 * s;
  const originY = groundY - 341 * s;
  renderer.drawLabelAtOrigin(ctx, label, animTimeSec, loop, originX, originY, s, 1);
}

export function getSpookyDarkFrames(
  atlas: SpriteAtlas,
  anim: SpookyDarkAnimName
): AtlasFrame[] {
  const prefix = SPOOKY_DARK_PREFIXES[anim];
  return atlas.animations[prefix] ?? atlas.animations[SPOOKY_DARK_PREFIXES.idle] ?? [];
}

/**
 * Draws Spooky Dark (Skid & Pump) from `spooky_dark_baf88a0e.xml`.
 * Properly unrotates `rotated="true"` Sparrow frames (-90 deg) so every sing pose
 * stays aligned and grounded on the haunted mansion floor.
 */
export function drawSpookyDarkSprite(
  ctx: CanvasRenderingContext2D,
  atlas: SpriteAtlas,
  img: HTMLImageElement,
  anchorX: number,
  groundY: number,
  baseScale: number,
  anim: SpookyDarkAnimName,
  animTimeSec: number,
  loop = false
): void {
  if (!img.complete || img.naturalWidth === 0) return;
  const frames = getSpookyDarkFrames(atlas, anim);
  if (frames.length === 0) return;
  const rawIdx = Math.floor(animTimeSec * 24);
  const frameIdx = loop
    ? ((rawIdx % frames.length) + frames.length) % frames.length
    : Math.max(0, Math.min(frames.length - 1, rawIdx));
  const frame = frames[frameIdx];
  const off = SPOOKY_DARK_OFFSETS[anim] ?? { x: 0, y: 0 };
  const s = baseScale * 0.78;
  const rect = getSparrowDrawRect(frame, anchorX, groundY, s, off.x, off.y);

  ctx.save();
  if (frame.rotated) {
    // Frame is stored rotated 90 deg CW in the PNG; unrotate -90 deg CCW to restore upright orientation.
    const unrotH = frame.width * s;
    ctx.translate(rect.dx, rect.dy + unrotH);
    ctx.rotate(-Math.PI / 2);
    ctx.drawImage(
      img,
      frame.x,
      frame.y,
      frame.width,
      frame.height,
      0,
      0,
      frame.width * s,
      frame.height * s
    );
  } else {
    ctx.drawImage(img, frame.x, frame.y, frame.width, frame.height, rect.dx, rect.dy, rect.dw, rect.dh);
  }
  ctx.restore();
}

/**
 * Draws the BF Fake Death easter-egg animation (`Animation_0df1e862.json`, 152 frames @ 24fps).
 * Measured root bounds across frames 0..151: center x ≈ -250, foot y ≈ 115.
 */
export function drawBfFakeDeathAtlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  centerX: number,
  groundY: number,
  baseScale: number,
  animTimeSec: number
): void {
  const fps = renderer.atlas.framerate || 24;
  const maxFrame = Math.max(0, renderer.atlas.rootDuration - 1);
  const frameIdx = Math.max(0, Math.min(maxFrame, Math.floor(animTimeSec * fps)));
  const s = baseScale * 0.96;
  const originX = centerX + 250 * s;
  const originY = groundY - 115 * s;
  renderer.drawRootFrameAtOrigin(ctx, frameIdx, originX, originY, s, 1);
}
