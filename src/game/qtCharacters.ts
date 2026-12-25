import {
  AnimateAtlasRenderer,
  parseAnimateAtlas,
  parseJsonWithBom,
  type RawBtaAnimationJson,
  type RawSpritemapJson,
} from './animateAtlas';

/**
 * Exact Adobe Animate TextureAtlas asset bundles for:
 * - Obliterated Erect (KB + QT duo, KB Erect intro, BF special anims, QT Erect dance)
 * - Blissful (Pico Mix) (QT v2, QT Erect dance, Pico Blissful, Nene)
 */

export const KB_DUO_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_6122ad0d.json',
  map: '/assets/aistudio/spritemap1_93b553c3.json',
  png: '/assets/aistudio/spritemap1_b2653740.png',
} as const;

export const KB_ERECT_INTRO_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_c66d9907.json',
  map: '/assets/aistudio/spritemap1_765f3413.json',
  png: '/assets/aistudio/spritemap1_e865574c.png',
} as const;

export const BF_OBLITERATED_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_d5b07103.json',
  map: '/assets/aistudio/spritemap1_54cf8b66.json',
  png: '/assets/aistudio/spritemap1_8328accc.png',
} as const;

export const QT_V2_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_c58f9c8a.json',
  map: '/assets/aistudio/spritemap1_a831ced8.json',
  png: '/assets/aistudio/spritemap1_54f58ce1.png',
} as const;

export const QT_DANCE_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_727c4962.json',
  map: '/assets/aistudio/spritemap1_2f1e13e4.json',
  png: '/assets/aistudio/spritemap1_c09d07f4.png',
} as const;

export const PICO_BLISSFUL_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_7356f1e1.json',
  map: '/assets/aistudio/spritemap1_2f2d89ff.json',
  png: '/assets/aistudio/spritemap1_4a768830.png',
} as const;

export const NENE_BLISSFUL_ATLAS_URLS = {
  anim: '/assets/aistudio/Animation_7f600628.json',
  map: '/assets/aistudio/spritemap1_b3ad0c44.json',
  png: '/assets/aistudio/spritemap1_7ccd6cd9.png',
} as const;

export interface QtCharacterAtlasBundle {
  kbDuo: AnimateAtlasRenderer | null;
  kbIntro: AnimateAtlasRenderer | null;
  bfSpecial: AnimateAtlasRenderer | null;
  qtV2: AnimateAtlasRenderer | null;
  qtDance: AnimateAtlasRenderer | null;
  picoBlissful: AnimateAtlasRenderer | null;
  neneBlissful: AnimateAtlasRenderer | null;
}

export type KbDuoAnimName = 'idle' | 'singLEFT' | 'singDOWN' | 'singUP' | 'singRIGHT';

export type BfQtSpecialAnimName =
  | 'obliterated intro'
  | 'pre dance'
  | 'dance'
  | 'dodge'
  | 'dodge back'
  | 'hurt'
  | 'hurt back';

export type QtV2AnimName =
  | 'idle'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT'
  | 'hi cutie'
  | 'pre dance'
  | 'dance'
  | 'hey'
  | 'ew'
  | 'left angry';

export type PicoBlissfulAnimName =
  | 'blissful intro'
  | 'pre dance'
  | 'dance'
  | 'burp blissful'
  | 'cough'
  | 'easter egg';

export type NeneBlissfulAnimName = 'huh' | 'love';

const KB_LABEL_MAP: Record<KbDuoAnimName, string> = {
  idle: 'idle',
  singLEFT: 'left',
  singDOWN: 'down',
  singUP: 'up',
  singRIGHT: 'right',
};

const QT_V2_LABEL_MAP: Record<QtV2AnimName, string> = {
  idle: 'idle',
  singLEFT: 'left',
  singDOWN: 'down',
  singUP: 'up',
  singRIGHT: 'right',
  'hi cutie': 'hi cutie',
  'pre dance': 'pre dance',
  dance: 'dance',
  hey: 'hey',
  ew: 'ew',
  'left angry': 'left angry',
};

export function createEmptyQtCharacterBundle(): QtCharacterAtlasBundle {
  return {
    kbDuo: null,
    kbIntro: null,
    bfSpecial: null,
    qtV2: null,
    qtDance: null,
    picoBlissful: null,
    neneBlissful: null,
  };
}

export function disposeQtCharacterBundle(bundle: QtCharacterAtlasBundle): void {
  bundle.kbDuo?.dispose();
  bundle.kbIntro?.dispose();
  bundle.bfSpecial?.dispose();
  bundle.qtV2?.dispose();
  bundle.qtDance?.dispose();
  bundle.picoBlissful?.dispose();
  bundle.neneBlissful?.dispose();
  bundle.kbDuo = null;
  bundle.kbIntro = null;
  bundle.bfSpecial = null;
  bundle.qtV2 = null;
  bundle.qtDance = null;
  bundle.picoBlissful = null;
  bundle.neneBlissful = null;
}

export async function loadSingleAnimateAtlas(
  urls: { anim: string; map: string; png: string },
  loadImage: (url: string) => Promise<HTMLImageElement>
): Promise<AnimateAtlasRenderer> {
  const [anim, map, img] = await Promise.all([
    fetch(urls.anim)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`404 ${urls.anim}`))))
      .then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
    fetch(urls.map)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`404 ${urls.map}`))))
      .then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
    loadImage(urls.png),
  ]);
  return new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img);
}

/**
 * Draws the real KB + QT duo Adobe Animate atlas (`Animation_6122ad0d.json`).
 * QT's feet sit at y ≈ 239; KB hovers seamlessly behind her up to y ≈ -646.
 */
export function drawKbDuoAtlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  anchorX: number,
  groundY: number,
  baseScale: number,
  anim: KbDuoAnimName,
  animTimeSec: number,
  loop = false
): void {
  const label = KB_LABEL_MAP[anim] ?? 'idle';
  const s = baseScale * 0.66;
  const originX = anchorX;
  const originY = groundY - 239 * s;
  renderer.drawLabelAtOrigin(ctx, label, animTimeSec, loop, originX, originY, s, 1);
}

/**
 * Draws the real KB Erect opening cutscene intro atlas (`Animation_c66d9907.json`, `ob intro`).
 */
export function drawKbIntroAtlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  anchorX: number,
  groundY: number,
  baseScale: number,
  animTimeSec: number
): void {
  const s = baseScale * 0.88;
  const originX = anchorX - 534 * s;
  const originY = groundY - 707 * s;
  renderer.drawLabelAtOrigin(ctx, 'ob intro', animTimeSec, false, originX, originY, s, 1);
}

/**
 * Draws the real BF Obliterated special atlas (`Animation_d5b07103.json`:
 * `obliterated intro`, `pre dance`, `dance`, `dodge`, `dodge back`, `hurt`, `hurt back`).
 */
export function drawBfQtSpecialAtlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  anchorX: number,
  groundY: number,
  baseScale: number,
  anim: BfQtSpecialAnimName,
  animTimeSec: number,
  loop = false
): void {
  const s = baseScale * 0.92;
  const originX = anchorX - 210 * s;
  const originY = groundY - 415 * s;
  renderer.drawLabelAtOrigin(ctx, anim, animTimeSec, loop, originX, originY, s, 1);
}

/**
 * Draws QT v2 (`Animation_c58f9c8a.json`) for Blissful (Pico Mix).
 * Supports singing directions + `hi cutie`, `pre dance`, `dance`, `hey`, `ew`, `left angry`.
 */
export function drawQtV2Atlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  anchorX: number,
  groundY: number,
  baseScale: number,
  anim: QtV2AnimName,
  animTimeSec: number,
  loop = false
): void {
  const label = QT_V2_LABEL_MAP[anim] ?? 'idle';
  const s = baseScale * 0.86;
  const originX = anchorX + 158 * s;
  const originY = groundY - 211 * s;
  renderer.drawLabelAtOrigin(ctx, label, animTimeSec, loop, originX, originY, s, 1);
}

/**
 * Draws the full 1254-frame QT Erect Dance sequence (`Animation_727c4962.json`).
 * Cycles smoothly across `mha`, `hug`, `nerudance`, `duck`, `FinalDance1`, `FinalDance2`, `hey`, `idle`.
 */
export function drawQtDanceAtlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  anchorX: number,
  groundY: number,
  baseScale: number,
  animTimeSec: number,
  alpha = 1
): void {
  const fps = renderer.atlas.framerate || 24;
  const dur = Math.max(1, renderer.atlas.rootDuration);
  const frameIdx = Math.floor(animTimeSec * fps) % dur;
  const s = baseScale * 0.84;
  const originX = anchorX - 65 * s;
  const originY = groundY - 332 * s;
  renderer.drawRootFrameAtOrigin(ctx, frameIdx, originX, originY, s, alpha);
}

/**
 * Draws Pico Blissful special animations (`Animation_7356f1e1.json`:
 * `blissful intro`, `pre dance`, `dance`, `burp blissful`, `cough`, `easter egg`).
 */
export function drawPicoBlissfulAtlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  anchorX: number,
  groundY: number,
  baseScale: number,
  anim: PicoBlissfulAnimName,
  animTimeSec: number,
  loop = false
): void {
  const s = baseScale * 0.92;
  const originX = anchorX - 430 * s;
  const originY = groundY - 288 * s;
  renderer.drawLabelAtOrigin(ctx, anim, animTimeSec, loop, originX, originY, s, 1);
}

/**
 * Draws Nene spectator animations (`Animation_7f600628.json`: `huh`, `love`)
 * inside the Blissful sunset stage.
 * Uses smooth per-label foot & center anchoring because `huh` transitions from
 * (centerX=621, footY=603) to (centerX=677, footY=561) where `love` loops.
 */
export function drawNeneBlissfulAtlas(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer,
  anchorX: number,
  groundY: number,
  baseScale: number,
  anim: NeneBlissfulAnimName,
  animTimeSec: number,
  loop = false
): void {
  const s = baseScale * 0.64;
  const fps = renderer.atlas.framerate || 24;
  let centerX = 677;
  let footY = 561;
  if (anim === 'huh') {
    const label = renderer.getLabel('huh');
    const dur = Math.max(1, label?.duration ?? 58);
    const frame = loop
      ? ((animTimeSec * fps) % dur + dur) % dur
      : Math.max(0, Math.min(dur - 1, animTimeSec * fps));
    const t = frame / Math.max(1, dur - 1);
    centerX = 621.5 + (677 - 621.5) * t;
    footY = 603 + (561 - 603) * t;
  }
  const originX = anchorX - centerX * s;
  const originY = groundY - footY * s;
  renderer.drawLabelAtOrigin(ctx, anim, animTimeSec, loop, originX, originY, s, 1);
}
