import { getSparrowDrawRect, parseSparrowXml } from './sparrowParser';
import type { AtlasFrame, LaneIndex, SpriteAtlas } from './types';

/**
 * Smoke 'Em Out Struggle (Garcello Alley) stage image layers — all unified 2560x1400 canvases.
 */
export const GARCELLO_STAGE_IMAGE_URLS = {
  bg: '/assets/aistudio/garStagebg_2bb30b69.png',
  bgAlt: '/assets/aistudio/garStagebgAlt_1d1be56c.png',
  bgRise: '/assets/aistudio/garStagebgRise_655441e8.png',
  stage: '/assets/aistudio/garStage_d412f60d.png',
  stageAlt: '/assets/aistudio/garStagealt_55f744f8.png',
  stageRise: '/assets/aistudio/garStageRise_4393db28.png',
  smoke: '/assets/aistudio/garStagesmoke_f39321d2.png',
  weekEnding: '/assets/aistudio/weekEnding_2a3f0ad3.png',
} as const;

/**
 * Uploaded Sparrow v2 XML + PNG spritesheets for NERVES (Pico Mix).
 */
export const GARCELLO_CHAR_SPARROW_URLS = {
  garcello: {
    xml: '/assets/aistudio/garcello_assets_9b2aaadd.xml',
    png: '/assets/aistudio/garcello_assets_e9352a5e.png',
  },
  garcelloTired: {
    xml: '/assets/aistudio/garcellotired_assets_e4a613d0.xml',
    png: '/assets/aistudio/garcellotired_assets_1be012d5.png',
  },
  nene: {
    xml: '/assets/aistudio/Nene_c41fe6a3.xml',
    png: '/assets/aistudio/Nene_e2b53339.png',
  },
  picoAssets: {
    xml: '/assets/aistudio/Pico_assets_64758c6c.xml',
    png: '/assets/aistudio/Pico_assets_c74c5aa7.png',
  },
  picoAllInOne: {
    xml: '/assets/aistudio/PICO_all-in-one_assets_613cc0a4.xml',
    png: '/assets/aistudio/PICO_all-in-one_assets_ca29d384.png',
  },
} as const;

export const PHILLY_GLOW_PALETTE = [
  '#31a2fd',
  '#31fd8c',
  '#fb33f5',
  '#fd4531',
  '#fba633',
] as const;

export interface GarcelloSparrowAsset {
  atlas: SpriteAtlas;
  image: HTMLImageElement;
}

export interface GarcelloStageBundle {
  images: Partial<Record<keyof typeof GARCELLO_STAGE_IMAGE_URLS, HTMLImageElement>>;
  garcello: GarcelloSparrowAsset | null;
  garcelloTired: GarcelloSparrowAsset | null;
  nene: GarcelloSparrowAsset | null;
  picoAssets: GarcelloSparrowAsset | null;
  picoAllInOne: GarcelloSparrowAsset | null;
}

export function createEmptyGarcelloBundle(): GarcelloStageBundle {
  return {
    images: {},
    garcello: null,
    garcelloTired: null,
    nene: null,
    picoAssets: null,
    picoAllInOne: null,
  };
}

export function disposeGarcelloBundle(bundle: GarcelloStageBundle): void {
  bundle.garcello = null;
  bundle.garcelloTired = null;
  bundle.nene = null;
  bundle.picoAssets = null;
  bundle.picoAllInOne = null;
}

async function loadSparrow(
  urls: { xml: string; png: string },
  loadImage: (url: string) => Promise<HTMLImageElement>
): Promise<GarcelloSparrowAsset> {
  const [xmlText, image] = await Promise.all([
    fetch(urls.xml).then((res) => {
      if (!res.ok) throw new Error(`Failed to fetch ${urls.xml}`);
      return res.text();
    }),
    loadImage(urls.png),
  ]);
  return {
    atlas: parseSparrowXml(xmlText),
    image,
  };
}

export async function loadGarcelloBundle(
  loadImage: (url: string) => Promise<HTMLImageElement>
): Promise<GarcelloStageBundle> {
  const bundle = createEmptyGarcelloBundle();
  const imgKeys = Object.keys(GARCELLO_STAGE_IMAGE_URLS) as Array<
    keyof typeof GARCELLO_STAGE_IMAGE_URLS
  >;

  await Promise.all([
    ...imgKeys.map((k) =>
      loadImage(GARCELLO_STAGE_IMAGE_URLS[k])
        .then((img) => {
          bundle.images[k] = img;
        })
        .catch(() => undefined)
    ),
    loadSparrow(GARCELLO_CHAR_SPARROW_URLS.garcello, loadImage)
      .then((a) => {
        bundle.garcello = a;
      })
      .catch(() => undefined),
    loadSparrow(GARCELLO_CHAR_SPARROW_URLS.garcelloTired, loadImage)
      .then((a) => {
        bundle.garcelloTired = a;
      })
      .catch(() => undefined),
    loadSparrow(GARCELLO_CHAR_SPARROW_URLS.nene, loadImage)
      .then((a) => {
        bundle.nene = a;
      })
      .catch(() => undefined),
    loadSparrow(GARCELLO_CHAR_SPARROW_URLS.picoAssets, loadImage)
      .then((a) => {
        bundle.picoAssets = a;
      })
      .catch(() => undefined),
    loadSparrow(GARCELLO_CHAR_SPARROW_URLS.picoAllInOne, loadImage)
      .then((a) => {
        bundle.picoAllInOne = a;
      })
      .catch(() => undefined),
  ]);

  return bundle;
}

export interface GarcelloAnimState {
  garcelloVariant: 'normal' | 'tired';
  garcelloLabel: string;
  garcelloTime: number;
  garcelloLoop: boolean;
  garcelloHoldTimer: number;
  neneLabel: 'nene Idle Dance' | 'nene Laughing' | 'nene Cheering';
  neneTime: number;
  neneLoop: boolean;
  neneHoldTimer: number;
  picoSheet: 'pico-assets' | 'pico-all-in-one';
  picoLabel: string;
  picoTime: number;
  picoLoop: boolean;
  picoHoldTimer: number;
  lightsOff: boolean;
  darkAmount: number;
  phillyGlowActive: boolean;
  phillyGlowColorIndex: number;
  phillyGlowPulse: number;
  flashAlpha: number;
  elapsedSec: number;
}

export function createInitialGarcelloAnimState(): GarcelloAnimState {
  return {
    garcelloVariant: 'normal',
    garcelloLabel: 'garcello idle dance',
    garcelloTime: 0,
    garcelloLoop: true,
    garcelloHoldTimer: 0,
    neneLabel: 'nene Idle Dance',
    neneTime: 0,
    neneLoop: true,
    neneHoldTimer: 0,
    picoSheet: 'pico-assets',
    picoLabel: 'Pico Idle Dance',
    picoTime: 0,
    picoLoop: true,
    picoHoldTimer: 0,
    lightsOff: false,
    darkAmount: 0,
    phillyGlowActive: false,
    phillyGlowColorIndex: 1,
    phillyGlowPulse: 0,
    flashAlpha: 0,
    elapsedSec: 0,
  };
}

export function stepGarcelloAnimState(state: GarcelloAnimState, dt: number): void {
  const safeDt = Math.max(0, Math.min(0.1, dt));
  state.elapsedSec += safeDt;

  state.garcelloTime += safeDt;
  if (state.garcelloHoldTimer > 0) {
    state.garcelloHoldTimer = Math.max(0, state.garcelloHoldTimer - safeDt);
    if (state.garcelloHoldTimer === 0) {
      state.garcelloLabel =
        state.garcelloVariant === 'tired' ? 'garcellotired idle dance' : 'garcello idle dance';
      state.garcelloTime = 0;
      state.garcelloLoop = true;
    }
  }

  state.neneTime += safeDt;
  if (state.neneHoldTimer > 0) {
    state.neneHoldTimer = Math.max(0, state.neneHoldTimer - safeDt);
    if (state.neneHoldTimer === 0) {
      state.neneLabel = 'nene Idle Dance';
      state.neneTime = 0;
      state.neneLoop = true;
    }
  }

  state.picoTime += safeDt;
  if (state.picoHoldTimer > 0) {
    state.picoHoldTimer = Math.max(0, state.picoHoldTimer - safeDt);
    if (state.picoHoldTimer === 0) {
      state.picoLabel = 'Pico Idle Dance';
      state.picoTime = 0;
      state.picoLoop = true;
    }
  }

  const targetDark = state.lightsOff ? 1 : 0;
  state.darkAmount += (targetDark - state.darkAmount) * Math.min(1, safeDt * 5.0);
  state.phillyGlowPulse = Math.max(0, state.phillyGlowPulse - safeDt * 1.65);
  state.flashAlpha = Math.max(0, state.flashAlpha - safeDt * 2.2);
}

export function triggerGarcelloSing(
  state: GarcelloAnimState,
  lane: LaneIndex,
  holdSec: number,
  isAlt = false
): void {
  const isTired = state.garcelloVariant === 'tired';
  if (isAlt && isTired) {
    state.garcelloLabel = 'garcellotired cough';
    state.garcelloTime = 0;
    state.garcelloLoop = false;
    state.garcelloHoldTimer = Math.max(0.46, holdSec);
    return;
  }
  const dirs = ['LEFT', 'DOWN', 'UP', 'RIGHT'] as const;
  const prefix = isTired ? 'garcellotired Sing Note ' : 'garcello Sing Note ';
  state.garcelloLabel = `${prefix}${dirs[lane]}`;
  state.garcelloTime = 0;
  state.garcelloLoop = false;
  state.garcelloHoldTimer = Math.max(0.32, holdSec);
}

export function triggerNervesPicoSing(
  state: GarcelloAnimState,
  lane: LaneIndex,
  holdSec: number,
  kind?: string,
  isMiss = false
): void {
  if (kind === 'Hey!') {
    state.picoLabel = state.picoSheet === 'pico-assets' ? 'Pico HEY!! Pose!' : 'Pico HEY!!';
    state.picoTime = 0;
    state.picoLoop = false;
    state.picoHoldTimer = 0.65;
    state.neneLabel = 'nene Cheering';
    state.neneTime = 0;
    state.neneLoop = false;
    state.neneHoldTimer = 0.65;
    return;
  }
  const singLabels = ['Pico NOTE LEFT', 'Pico Down Note', 'pico Up note', 'Pico Note Right'] as const;
  const altLabels = ['Pico Left Alt', 'Pico Down Alt', 'Pico Up Alt', 'Pico Right Alt'] as const;
  const missLabels = [
    'Pico NOTE LEFT miss',
    'Pico Down Note MISS',
    'pico Up note miss',
    'Pico Note Right Miss',
  ] as const;
  const useAlt = state.picoSheet === 'pico-all-in-one' && kind === 'Alt Animation';
  state.picoLabel = isMiss ? missLabels[lane] : useAlt ? altLabels[lane] : singLabels[lane];
  state.picoTime = 0;
  state.picoLoop = false;
  state.picoHoldTimer = Math.max(0.32, holdSec);
}

export function triggerNervesEvent(
  state: GarcelloAnimState,
  eventName: string,
  v1: string,
  v2: string,
  flashingLights: boolean
): { bop?: number; shake?: number } {
  const lower1 = v1.trim().toLowerCase();
  const lower2 = v2.trim().toLowerCase();

  if (eventName === 'Change Character') {
    if (lower1 === 'dad' || lower1 === 'opponent') {
      if (lower2.includes('tired')) {
        state.garcelloVariant = 'tired';
        state.garcelloLabel = 'garcellotired idle dance';
        state.garcelloTime = 0;
      } else if (lower2.includes('garcello')) {
        state.garcelloVariant = 'normal';
        state.garcelloLabel = 'garcello idle dance';
        state.garcelloTime = 0;
      }
    } else if (lower1 === 'bf' || lower1 === 'player') {
      if (lower2.includes('all-in-one') || lower2.includes('all_in_one')) {
        state.picoSheet = 'pico-all-in-one';
      } else if (lower2.includes('pico-assets') || lower2.includes('pico_assets')) {
        state.picoSheet = 'pico-assets';
      }
    }
    return {};
  }

  if (eventName === 'Play Animation') {
    if (lower1 === 'shoot') {
      state.picoSheet = 'pico-assets';
      state.picoLabel = 'pico shoots';
      state.picoTime = 0;
      state.picoLoop = false;
      state.picoHoldTimer = 1.0;
      return { shake: 0.25 };
    }
    if (lower1 === 'cock' || lower1 === 'reload') {
      state.picoSheet = 'pico-all-in-one';
      state.picoLabel = 'Pico Reload';
      state.picoTime = 0;
      state.picoLoop = false;
      state.picoHoldTimer = 0.65;
      return {};
    }
    if (lower1 === 'shit') {
      state.picoSheet = 'pico-all-in-one';
      state.picoLabel = 'shit';
      state.picoTime = 0;
      state.picoLoop = false;
      state.picoHoldTimer = 0.85;
      state.neneLabel = 'nene Laughing';
      state.neneTime = 0;
      state.neneLoop = false;
      state.neneHoldTimer = 0.7;
      return {};
    }
    if (lower1 === 'cough' && state.garcelloVariant === 'tired') {
      state.garcelloLabel = 'garcellotired cough';
      state.garcelloTime = 0;
      state.garcelloLoop = false;
      state.garcelloHoldTimer = 0.6;
      return {};
    }
    return {};
  }

  if (eventName === 'Hey!') {
    state.picoLabel = state.picoSheet === 'pico-assets' ? 'Pico HEY!! Pose!' : 'Pico HEY!!';
    state.picoTime = 0;
    state.picoLoop = false;
    state.picoHoldTimer = 0.65;
    state.neneLabel = 'nene Cheering';
    state.neneTime = 0;
    state.neneLoop = false;
    state.neneHoldTimer = 0.65;
    return {};
  }

  if (eventName === 'Turn Lights' || eventName === 'FlashLight Event') {
    state.lightsOff = lower1 === 'off' || lower1 === 'dark' || lower1 === '0';
    return {};
  }

  if (eventName === 'Flash Camera') {
    if (flashingLights) {
      state.flashAlpha = 0.9;
    }
    return {};
  }

  if (eventName === 'Philly Glow Recreation') {
    if (lower1 === '0') {
      state.phillyGlowActive = false;
      state.phillyGlowPulse = 0;
    } else if (lower1 === '1') {
      state.phillyGlowActive = true;
      state.phillyGlowColorIndex = (state.phillyGlowColorIndex + 1) % PHILLY_GLOW_PALETTE.length;
      state.phillyGlowPulse = 1.0;
      return { bop: 0.08 };
    } else if (lower1 === '2') {
      state.phillyGlowActive = true;
      state.phillyGlowColorIndex = (state.phillyGlowColorIndex + 1) % PHILLY_GLOW_PALETTE.length;
      state.phillyGlowPulse = 1.0;
      return { bop: 0.06 };
    }
    return {};
  }

  if (eventName === 'Add Camera Zoom') {
    return { bop: 0.055 };
  }

  return {};
}

function drawSparrowFrame(
  ctx: CanvasRenderingContext2D,
  asset: GarcelloSparrowAsset | null,
  label: string,
  anchorX: number,
  anchorY: number,
  scale: number,
  timeSec: number,
  loop: boolean,
  alpha = 1
): boolean {
  if (!asset || alpha <= 0.01 || !asset.image.complete || asset.image.naturalWidth === 0) {
    return false;
  }
  const exact: AtlasFrame[] | undefined = asset.atlas.animations[label];
  const frames =
    exact && exact.length > 0 ? exact : Object.values(asset.atlas.animations)[0] ?? [];
  if (frames.length === 0) return false;

  const rawIdx = Math.floor(Math.max(0, timeSec) * 24);
  const idx = loop ? rawIdx % frames.length : Math.min(frames.length - 1, rawIdx);
  const frame = frames[idx];
  const rect = getSparrowDrawRect(frame, anchorX, anchorY, scale);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(
    asset.image,
    frame.x,
    frame.y,
    frame.width,
    frame.height,
    rect.dx,
    rect.dy,
    rect.dw,
    rect.dh
  );
  ctx.restore();
  return true;
}

export interface GarcelloStageLayout {
  groundY: number;
  garcelloX: number;
  picoX: number;
  neneX: number;
  neneY: number;
  charScale: number;
}

export function drawGarcelloStageBackground(
  ctx: CanvasRenderingContext2D,
  opts: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    camFocusX: number;
    bundle: GarcelloStageBundle;
    animState?: GarcelloAnimState;
  }
): GarcelloStageLayout {
  const { width: w, height: h, clockSec, beatBounce, camFocusX, bundle, animState } = opts;
  const imgs = bundle.images;
  const st = animState;

  // All Garcello stage PNGs share a unified 2560x1400 canvas.
  const baseScale = Math.max(w / 1820, h / 1000) * 1.02;
  const drawW = 2560 * baseScale;
  const drawH = 1400 * baseScale;
  const baseX = (w - drawW) * 0.5 - camFocusX * 48;
  const baseY = (h - drawH) * 0.52;

  ctx.fillStyle = '#0c1018';
  ctx.fillRect(0, 0, w, h);

  const bgImg = st?.phillyGlowActive ? imgs.bgAlt ?? imgs.bg : imgs.bg;
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.drawImage(bgImg, baseX + camFocusX * 16, baseY, drawW, drawH);
  }

  // Philly Glow colorful neon sky wash when active
  if (st?.phillyGlowActive) {
    const glowHex = PHILLY_GLOW_PALETTE[st.phillyGlowColorIndex % PHILLY_GLOW_PALETTE.length];
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.24 + st.phillyGlowPulse * 0.36 + beatBounce * 0.08;
    const g = ctx.createRadialGradient(
      w * 0.5,
      h * 0.42,
      w * 0.04,
      w * 0.5,
      h * 0.48,
      w * 0.65
    );
    g.addColorStop(0, glowHex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const fgImg = st?.phillyGlowActive ? imgs.stageAlt ?? imgs.stage : imgs.stage;
  if (fgImg && fgImg.complete && fgImg.naturalWidth > 0) {
    ctx.drawImage(fgImg, baseX, baseY, drawW, drawH);
  }

  // Alley atmosphere dim during Turn Lights off
  if (st && st.darkAmount > 0.01) {
    ctx.fillStyle = `rgba(6, 10, 18, ${(0.56 * st.darkAmount).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  const groundY = h * 0.875;
  const charScale = Math.max(0.48, Math.min(0.95, baseScale * 1.18));
  const neneX = w * 0.5 - camFocusX * 36;
  const neneY = groundY - 38 * baseScale;
  const garcelloX = w * 0.30 - camFocusX * 40;
  const picoX = w * 0.72 - camFocusX * 40;

  // Draw Nene in the center back
  drawSparrowFrame(
    ctx,
    bundle.nene,
    st?.neneLabel ?? 'nene Idle Dance',
    neneX,
    neneY,
    charScale * 0.82,
    st?.neneTime ?? clockSec,
    st?.neneLoop ?? true
  );

  // Subtle floor contact shadows under Garcello & Pico
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(garcelloX, groundY + 4, 95 * charScale, 18 * charScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(picoX, groundY + 4, 88 * charScale, 16 * charScale, 0, 0, Math.PI * 2);
  ctx.fill();

  return {
    groundY,
    garcelloX,
    picoX,
    neneX,
    neneY,
    charScale,
  };
}

export function drawGarcelloStageCharacters(
  ctx: CanvasRenderingContext2D,
  layout: GarcelloStageLayout,
  bundle: GarcelloStageBundle,
  animState: GarcelloAnimState
): void {
  const garAsset =
    animState.garcelloVariant === 'tired' ? bundle.garcelloTired ?? bundle.garcello : bundle.garcello;
  drawSparrowFrame(
    ctx,
    garAsset,
    animState.garcelloLabel,
    layout.garcelloX,
    layout.groundY,
    layout.charScale * 0.84,
    animState.garcelloTime,
    animState.garcelloLoop
  );

  const picoAsset =
    animState.picoSheet === 'pico-all-in-one'
      ? bundle.picoAllInOne ?? bundle.picoAssets
      : bundle.picoAssets ?? bundle.picoAllInOne;
  drawSparrowFrame(
    ctx,
    picoAsset,
    animState.picoLabel,
    layout.picoX,
    layout.groundY,
    layout.charScale * 0.78,
    animState.picoTime,
    animState.picoLoop
  );
}

export function drawGarcelloStageForeground(
  ctx: CanvasRenderingContext2D,
  opts: {
    width: number;
    height: number;
    clockSec: number;
    camFocusX: number;
    bundle: GarcelloStageBundle;
    animState?: GarcelloAnimState;
  }
): void {
  const { width: w, height: h, clockSec, camFocusX, bundle, animState } = opts;
  const imgs = bundle.images;
  const st = animState;

  // Soft drifting smoke drifting across the bottom of the alley
  if (imgs.smoke && imgs.smoke.complete && imgs.smoke.naturalWidth > 0) {
    const sw = w * 1.35;
    const sh = sw * (1400 / 2560);
    const driftX = Math.sin(clockSec * 0.35) * 65 - camFocusX * 62;
    ctx.save();
    ctx.globalAlpha = st?.phillyGlowActive ? 0.45 : 0.32;
    ctx.drawImage(imgs.smoke, (w - sw) * 0.5 + driftX, h - sh * 0.78, sw, sh);
    ctx.restore();
  }

  // Camera white flash on event
  if (st && st.flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.88, st.flashAlpha).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }
}
