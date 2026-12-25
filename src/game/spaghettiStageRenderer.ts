import { getSparrowDrawRect, parseSparrowXml } from './sparrowParser';
import type { AtlasFrame, SpriteAtlas } from './types';

/**
 * Newly uploaded Spaghetti food-truck stage image URLs (with proper lighting & finale cards).
 */
export const SPAGHETTI_STAGE_IMAGE_URLS = {
  bg: '/assets/aistudio/bg_c9753594.png',
  floor: '/assets/aistudio/floor_b73cbeed.png',
  backTables: '/assets/aistudio/back-tables_26e6f1e7.png',
  backStools: '/assets/aistudio/back-stools_19fb3b9f.png',
  frontStool: '/assets/aistudio/front-stool_54184211.png',
  truckStuff: '/assets/aistudio/truck-stuff_e574a85c.png',
  truckDoor: '/assets/aistudio/truck-door_409393e6.png',
  truckLight1: '/assets/aistudio/truck-light1_c84ee285.png',
  truckLight2: '/assets/aistudio/truck-light2_fad66c26.png',
  backLightColor: '/assets/aistudio/back-light-color_044c4459.png',
  backLightWhite: '/assets/aistudio/back-light-white_ebebc357.png',
  dustBack: '/assets/aistudio/dustBack_7b5d49ea.png',
  dustMid: '/assets/aistudio/dustMid_25bfae8e.png',
  dustFront: '/assets/aistudio/dustFront_3f0429f0.png',
  end1: '/assets/aistudio/end1_7113322c.png',
  end2: '/assets/aistudio/end2_53f2f60d.png',
} as const;

/**
 * Newly uploaded Sparrow v2 XML + PNG spritesheets for LE SSERAFIM & GF on the Spaghetti stage.
 * NOTE: `sakura` ALREADY contains Boyfriend standing/singing with Sakura — do NOT draw a separate BF sprite!
 */
export const SPAGHETTI_CHAR_SPARROW_URLS = {
  sakura: {
    xml: '/assets/aistudio/sakura_b4e987f1.xml',
    png: '/assets/aistudio/sakura_61837ed5.png',
  },
  sakuraAlone: {
    xml: '/assets/aistudio/sakura_alone_9dfa71c9.xml',
    png: '/assets/aistudio/sakura_alone_71d4ff19.png',
  },
  yunjin: {
    xml: '/assets/aistudio/yunjin_c4e06153.xml',
    png: '/assets/aistudio/yunjin_093fe2ff.png',
  },
  chaewon: {
    xml: '/assets/aistudio/chaewon_aa99f7bc.xml',
    png: '/assets/aistudio/chaewon_7fbec8e5.png',
  },
  eunchae: {
    xml: '/assets/aistudio/eunchae_963c5bfc.xml',
    png: '/assets/aistudio/eunchae_355906e5.png',
  },
  kazuha: {
    xml: '/assets/aistudio/kazuha_99aab794.xml',
    png: '/assets/aistudio/kazuha_09e8e1f3.png',
  },
  gfTruck: {
    xml: '/assets/aistudio/gf_truck_e3709edd.xml',
    png: '/assets/aistudio/gf_truck_615e85b9.png',
  },
} as const;

/**
 * Playable Pico all-in-one Sparrow v2 spritesheet for SPAGHETTI (Pico Mix).
 */
export const PICO_ALL_IN_ONE_URLS = {
  xml: '/assets/aistudio/PICO_all-in-one_assets_9f24b912.xml',
  png: '/assets/aistudio/PICO_all-in-one_assets_dbaaddb5.png',
} as const;

export type SpaghettiMemberId = 'yunjin' | 'kazuha' | 'sakura' | 'chaewon' | 'eunchae';
export type SpaghettiSingerMode = SpaghettiMemberId | 'all' | 'bf' | 'none';

export interface SpaghettiMemberAnim {
  label: string;
  time: number;
  loop: boolean;
  holdTimer: number;
}

export interface SpaghettiSparrowAsset {
  atlas: SpriteAtlas;
  image: HTMLImageElement;
}

export interface SpaghettiAnimState {
  /** Active choreography mode (true only during the real SPAGHETTI song). */
  choreographyActive: boolean;
  curStep: number;
  elapsedSec: number;
  /** Linear fog/dust fade progress: 1 = full fog at start, 0 = cleared after 15s from step 1. */
  fogAlpha: number;
  /** Oscillating dust horizontal offset in px (matches fog.lua reversals every 2s). */
  dustOffsetBack: number;
  dustOffsetMid: number;
  dustOffsetFront: number;
  /** Door prop visibility before Yunjin kicks it open. */
  doorAlpha: number;
  bfVisible: boolean;
  gfVisible: boolean;
  yunjinVisible: boolean;
  kickActive: boolean;
  kickPhase: 'static' | 'kick1' | 'kick2';
  kickTime: number;
  /** Member reveal states from sserafim_appear.lua. */
  kazuhaVisible: boolean;
  chaewonVisible: boolean;
  eunchaeVisible: boolean;
  /** Active singer driven by sserafimSing events. */
  activeSinger: SpaghettiSingerMode;
  /** Per-member current Sparrow animation state. */
  members: Record<SpaghettiMemberId, SpaghettiMemberAnim>;
  /** Toggle for alternating BF a/b singing poses on the combined Sakura+BF sprite. */
  bfAltToggle: boolean;
  /** GF dancing/singing label on top of the overturned truck. */
  gfLabel: string;
  gfTime: number;
  gfRightBeat: boolean;
  /** Dynamic stage lighting & event overlays. */
  darkTarget: number;
  darkAmount: number;
  lightsBoost: number;
  pulseLightAlpha: number;
  coverDarkAlpha: number;
  flashAlpha: number;
  beautifulTarget: SpaghettiMemberId | null;
  blackout: boolean;
  endFade: number;
  /** Finale cards from black_screen.lua (steps 1244 & 1273). */
  showEnd1: boolean;
  showEnd2: boolean;
  /** True during SPAGHETTI (Pico Mix) for Pico-specific Lua rules. */
  isPicoMix: boolean;
  /** Tracks sakura_97031435.lua busy flag (true when sserafimSing/Beautiful-(Pico) targets sakura or all). */
  isSakuraBusy: boolean;
  /** Linear fade-in from black at curStep == 1 over 1s (black_screen_a7af9f34.lua). */
  introFadeAlpha: number;
  /** Playable Pico animation state driven by PICO_all-in-one_assets. */
  picoLabel: string;
  picoTime: number;
  picoLoop: boolean;
  picoHoldTimer: number;
}

function makeMemberState(idleLabel = 'idle'): SpaghettiMemberAnim {
  return { label: idleLabel, time: 0, loop: true, holdTimer: 0 };
}

export function createInitialSpaghettiAnimState(
  choreographyActive = false,
  isPicoMix = false
): SpaghettiAnimState {
  return {
    choreographyActive,
    curStep: 0,
    elapsedSec: 0,
    fogAlpha: choreographyActive ? 1 : 0,
    dustOffsetBack: 0,
    dustOffsetMid: 0,
    dustOffsetFront: 0,
    doorAlpha: 0,
    bfVisible: !choreographyActive,
    gfVisible: !choreographyActive,
    yunjinVisible: !choreographyActive,
    kickActive: choreographyActive,
    kickPhase: 'static',
    kickTime: 0,
    kazuhaVisible: !choreographyActive,
    chaewonVisible: !choreographyActive,
    eunchaeVisible: !choreographyActive,
    activeSinger: 'yunjin',
    members: {
      yunjin: makeMemberState('idle'),
      kazuha: makeMemberState('idle'),
      sakura: makeMemberState('idle'),
      chaewon: makeMemberState('idle'),
      eunchae: makeMemberState('idle'),
    },
    bfAltToggle: false,
    gfLabel: 'dance left',
    gfTime: 0,
    gfRightBeat: false,
    darkTarget: 0,
    darkAmount: 0,
    lightsBoost: 0,
    pulseLightAlpha: 0,
    coverDarkAlpha: 0,
    flashAlpha: 0,
    beautifulTarget: null,
    blackout: false,
    endFade: 0,
    showEnd1: false,
    showEnd2: false,
    isPicoMix,
    isSakuraBusy: false,
    introFadeAlpha: choreographyActive && isPicoMix ? 1 : 0,
    picoLabel: 'Pico Idle Dance',
    picoTime: 0,
    picoLoop: true,
    picoHoldTimer: 0,
  };
}

/** Updates fog/dust oscillation, Lua step gates, member timers, and finale cards. */
export function stepSpaghettiAnimState(
  state: SpaghettiAnimState,
  dt: number,
  songTimeMs: number,
  bpm: number
): void {
  const safeDt = Math.max(0, Math.min(0.1, dt));
  state.elapsedSec += safeDt;

  // Triangle-wave oscillation reversing every 2 seconds (matches fog.lua dust1/dust2 timers)
  const cycle = state.elapsedSec % 4;
  const wave = cycle <= 2 ? cycle / 2 : 1 - (cycle - 2) / 2;
  const shift = (wave - 0.5) * 180;
  state.dustOffsetBack = shift;
  state.dustOffsetFront = shift * 1.15;
  state.dustOffsetMid = -shift;

  // Smooth member anim clocks and return to idle when holdTimer expires
  const memberIds: SpaghettiMemberId[] = ['yunjin', 'kazuha', 'sakura', 'chaewon', 'eunchae'];
  for (const id of memberIds) {
    const m = state.members[id];
    m.time += safeDt;
    if (m.holdTimer > 0) {
      m.holdTimer = Math.max(0, m.holdTimer - safeDt);
      if (m.holdTimer === 0) {
        m.label = 'idle';
        m.time = 0;
        m.loop = true;
      }
    }
  }
  state.gfTime += safeDt;
  state.picoTime += safeDt;
  if (state.picoHoldTimer > 0) {
    state.picoHoldTimer = Math.max(0, state.picoHoldTimer - safeDt);
    if (state.picoHoldTimer === 0) {
      state.picoLabel = 'Pico Idle Dance';
      state.picoTime = 0;
      state.picoLoop = true;
    }
  }

  // Smooth lighting & event fades
  state.darkAmount += (state.darkTarget - state.darkAmount) * Math.min(1, safeDt * 4.5);
  state.pulseLightAlpha = Math.max(0, state.pulseLightAlpha - safeDt * 1.8);
  state.coverDarkAlpha = Math.max(0, state.coverDarkAlpha - safeDt * 1.6);
  state.flashAlpha = Math.max(0, state.flashAlpha - safeDt * 2.4);

  if (!state.choreographyActive) {
    state.fogAlpha = 0;
    state.doorAlpha = 0;
    state.bfVisible = true;
    state.gfVisible = true;
    state.yunjinVisible = true;
    state.kickActive = false;
    state.kazuhaVisible = true;
    state.chaewonVisible = true;
    state.eunchaeVisible = true;
    state.blackout = false;
    state.endFade = 0;
    state.showEnd1 = false;
    state.showEnd2 = false;
    return;
  }

  const stepMs = 60000 / Math.max(1, bpm) / 4;
  const prevStep = state.curStep;
  const curStep = Math.floor(Math.max(0, songTimeMs) / stepMs);
  state.curStep = curStep;

  // fog.lua: fade olive overlay + 3 dust layers linearly from step 1 over 15s
  if (curStep >= 1) {
    const fogElapsedSec = Math.max(0, (songTimeMs - stepMs) / 1000);
    state.fogAlpha = Math.max(0, 1 - fogElapsedSec / 15);
    if (state.isPicoMix) {
      state.introFadeAlpha = Math.max(0, 1 - fogElapsedSec / 1.0);
    }
  } else {
    state.fogAlpha = 1;
    if (state.isPicoMix) {
      state.introFadeAlpha = 1;
    }
  }

  // kick_and_getup.lua
  if (curStep < 8) {
    state.kickActive = true;
    state.kickPhase = 'static';
    state.kickTime = 0;
    state.bfVisible = false;
    state.gfVisible = false;
    state.yunjinVisible = false;
    state.doorAlpha = 0;
  } else if (curStep < 18) {
    state.kickActive = true;
    if (prevStep < 8 || state.kickPhase !== 'kick1') {
      state.kickPhase = 'kick1';
      state.kickTime = Math.max(0, (songTimeMs - 8 * stepMs) / 1000);
    } else {
      state.kickTime += safeDt;
    }
    state.bfVisible = false;
    state.gfVisible = false;
    state.yunjinVisible = false;
    state.doorAlpha = 1;
  } else if (curStep < 38) {
    state.kickActive = true;
    if (prevStep < 18 || state.kickPhase !== 'kick2') {
      state.kickPhase = 'kick2';
      state.kickTime = Math.max(0, (songTimeMs - 18 * stepMs) / 1000);
    } else {
      state.kickTime += safeDt;
    }
    state.bfVisible = true;
    state.gfVisible = true;
    state.yunjinVisible = false;
    state.doorAlpha = 0;
  } else {
    state.bfVisible = true;
    state.gfVisible = true;
    state.yunjinVisible = true;
    state.doorAlpha = 0;
    if (state.kickActive && state.kickPhase === 'kick2' && state.kickTime < 1.2) {
      state.kickTime += safeDt;
    } else {
      state.kickActive = false;
    }
  }

  // sserafim_appear.lua
  state.kazuhaVisible = curStep >= 101;
  state.chaewonVisible = curStep >= 167;
  state.eunchaeVisible = curStep >= 227;

  // black_screen.lua exact blackout windows & finale cards
  state.blackout =
    (curStep >= 463 && curStep < 465) || (curStep >= 476 && curStep < 479);

  if (state.isPicoMix) {
    // black_screen_a7af9f34.lua: fade smoothly to black at curStep == 1249 over 2.5s
    state.showEnd1 = false;
    state.showEnd2 = false;
    if (curStep >= 1249) {
      const endElapsed = (songTimeMs - 1249 * stepMs) / 1000;
      state.endFade = Math.min(1, Math.max(state.endFade, endElapsed / 2.5));
    }
  } else {
    state.showEnd1 = curStep >= 1244;
    state.showEnd2 = curStep >= 1273;
    if (curStep >= 1244) {
      const endElapsed = (songTimeMs - 1244 * stepMs) / 1000;
      state.endFade = Math.min(1, Math.max(state.endFade, endElapsed * 0.55));
    }
  }
}

export interface SpaghettiStageBundle {
  images: Partial<Record<keyof typeof SPAGHETTI_STAGE_IMAGE_URLS, HTMLImageElement>>;
  sakura: SpaghettiSparrowAsset | null;
  sakuraAlone: SpaghettiSparrowAsset | null;
  yunjin: SpaghettiSparrowAsset | null;
  chaewon: SpaghettiSparrowAsset | null;
  eunchae: SpaghettiSparrowAsset | null;
  kazuha: SpaghettiSparrowAsset | null;
  gfTruck: SpaghettiSparrowAsset | null;
  picoAllInOne: SpaghettiSparrowAsset | null;
}

export function createEmptySpaghettiBundle(): SpaghettiStageBundle {
  return {
    images: {},
    sakura: null,
    sakuraAlone: null,
    yunjin: null,
    chaewon: null,
    eunchae: null,
    kazuha: null,
    gfTruck: null,
    picoAllInOne: null,
  };
}

export function disposeSpaghettiBundle(bundle: SpaghettiStageBundle): void {
  bundle.sakura = null;
  bundle.sakuraAlone = null;
  bundle.yunjin = null;
  bundle.chaewon = null;
  bundle.eunchae = null;
  bundle.kazuha = null;
  bundle.gfTruck = null;
  bundle.picoAllInOne = null;
}

async function loadSparrowAsset(
  urls: { xml: string; png: string },
  loadImage: (url: string) => Promise<HTMLImageElement>
): Promise<SpaghettiSparrowAsset> {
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

export async function loadSpaghettiBundle(
  loadImage: (url: string) => Promise<HTMLImageElement>
): Promise<SpaghettiStageBundle> {
  const bundle = createEmptySpaghettiBundle();
  const imgKeys = Object.keys(SPAGHETTI_STAGE_IMAGE_URLS) as Array<
    keyof typeof SPAGHETTI_STAGE_IMAGE_URLS
  >;

  await Promise.all([
    ...imgKeys.map((k) =>
      loadImage(SPAGHETTI_STAGE_IMAGE_URLS[k])
        .then((img) => {
          bundle.images[k] = img;
        })
        .catch(() => undefined)
    ),
    loadSparrowAsset(SPAGHETTI_CHAR_SPARROW_URLS.sakura, loadImage)
      .then((a) => {
        bundle.sakura = a;
      })
      .catch(() => undefined),
    loadSparrowAsset(SPAGHETTI_CHAR_SPARROW_URLS.sakuraAlone, loadImage)
      .then((a) => {
        bundle.sakuraAlone = a;
      })
      .catch(() => undefined),
    loadSparrowAsset(SPAGHETTI_CHAR_SPARROW_URLS.yunjin, loadImage)
      .then((a) => {
        bundle.yunjin = a;
      })
      .catch(() => undefined),
    loadSparrowAsset(SPAGHETTI_CHAR_SPARROW_URLS.chaewon, loadImage)
      .then((a) => {
        bundle.chaewon = a;
      })
      .catch(() => undefined),
    loadSparrowAsset(SPAGHETTI_CHAR_SPARROW_URLS.eunchae, loadImage)
      .then((a) => {
        bundle.eunchae = a;
      })
      .catch(() => undefined),
    loadSparrowAsset(SPAGHETTI_CHAR_SPARROW_URLS.kazuha, loadImage)
      .then((a) => {
        bundle.kazuha = a;
      })
      .catch(() => undefined),
    loadSparrowAsset(SPAGHETTI_CHAR_SPARROW_URLS.gfTruck, loadImage)
      .then((a) => {
        bundle.gfTruck = a;
      })
      .catch(() => undefined),
    loadSparrowAsset(PICO_ALL_IN_ONE_URLS, loadImage)
      .then((a) => {
        bundle.picoAllInOne = a;
      })
      .catch(() => undefined),
  ]);

  return bundle;
}

function resolveSparrowFrames(atlas: SpriteAtlas, requestedLabel: string): AtlasFrame[] {
  const exact = atlas.animations[requestedLabel];
  if (exact && exact.length > 0) return exact;

  // Sakura's combined sheet has `joint <dir> miss` instead of `sakura <dir> miss`
  if (requestedLabel.startsWith('sakura ') && requestedLabel.endsWith(' miss')) {
    const fallback = requestedLabel.replace(/^sakura /, 'joint ');
    if (atlas.animations[fallback]?.length) return atlas.animations[fallback];
  }
  if (requestedLabel.startsWith('bf ') && requestedLabel.endsWith(' miss')) {
    const fallback = requestedLabel.replace(/^bf /, 'joint ').replace(/ [ab] /, ' ');
    if (atlas.animations[fallback]?.length) return atlas.animations[fallback];
  }

  return (
    atlas.animations['idle'] ??
    atlas.animations['dance left'] ??
    Object.values(atlas.animations)[0] ??
    []
  );
}

function drawSparrowAnchored(
  ctx: CanvasRenderingContext2D,
  asset: SpaghettiSparrowAsset | null,
  label: string,
  anchorX: number,
  anchorY: number,
  scale: number,
  t: number,
  loop: boolean,
  alpha = 1,
  fps = 24
): void {
  if (!asset || alpha <= 0.01 || !asset.image.complete || asset.image.naturalWidth === 0) {
    return;
  }
  const frames = resolveSparrowFrames(asset.atlas, label);
  if (frames.length === 0) return;

  const rawIdx = Math.floor(Math.max(0, t) * fps);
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
}

export function drawSpaghettiGfSprite(
  ctx: CanvasRenderingContext2D,
  bundle: SpaghettiStageBundle,
  x: number,
  y: number,
  scale: number,
  label: string,
  timeSec: number,
  loop = true
): void {
  drawSparrowAnchored(ctx, bundle.gfTruck, label, x, y, scale, timeSec, loop, 1, 24);
}

/**
 * Draws Pico from the uploaded PICO_all-in-one_assets Sparrow atlas for SPAGHETTI (Pico Mix).
 */
export function drawSpaghettiPicoAllInOne(
  ctx: CanvasRenderingContext2D,
  bundle: SpaghettiStageBundle,
  x: number,
  y: number,
  scale: number,
  animLabel: string,
  timeSec: number,
  loop = true,
  alpha = 1
): boolean {
  const asset = bundle.picoAllInOne;
  if (!asset || alpha <= 0.01 || !asset.image.complete || asset.image.naturalWidth === 0) {
    return false;
  }
  const exact = asset.atlas.animations[animLabel];
  const frames =
    exact && exact.length > 0
      ? exact
      : asset.atlas.animations['Pico Idle Dance'] ?? Object.values(asset.atlas.animations)[0] ?? [];
  if (frames.length === 0) return false;

  const rawIdx = Math.floor(Math.max(0, timeSec) * 24);
  const idx = loop ? rawIdx % frames.length : Math.min(frames.length - 1, rawIdx);
  const frame = frames[idx];
  const rect = getSparrowDrawRect(frame, x, y, scale);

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

function drawScreenMask(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  alpha: number,
  composite: GlobalCompositeOperation = 'screen'
): void {
  if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = composite;
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

export interface SpaghettiStageLayout {
  groundY: number;
  oppX: number;
  playerX: number;
  gfX: number;
  gfY: number;
  gfScale: number;
  charScale: number;
}

export function drawSpaghettiStageBackground(
  ctx: CanvasRenderingContext2D,
  opts: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    camFocusX: number;
    bundle: SpaghettiStageBundle;
    animState?: SpaghettiAnimState;
    /** True when previewing stage with another song (hides combined Sakura+BF sprite so separate player fits). */
    useStandaloneStageChars?: boolean;
  }
): SpaghettiStageLayout {
  const {
    width: w,
    height: h,
    clockSec,
    beatBounce,
    camFocusX,
    bundle,
    animState,
    useStandaloneStageChars = false,
  } = opts;
  const imgs = bundle.images;
  const st = animState;

  // Unified virtual stage scale anchored cleanly to the viewport
  const s = Math.max(w / 1380, h / 776) * 1.02;
  const horizonY = h * 0.61;
  const groundY = horizonY + 158 * s;

  // Warm pink diner backdrop base so there are never black edges during camera pans
  ctx.fillStyle = '#fbe9e7';
  ctx.fillRect(0, 0, w, h);

  // 1) Back diner wall (crop tiny ~2.5% white strip on the far right edge of bg_c9753594.png)
  if (imgs.bg && imgs.bg.complete && imgs.bg.naturalWidth > 0) {
    const srcW = imgs.bg.naturalWidth * 0.974;
    const srcH = imgs.bg.naturalHeight;
    const wallW = Math.max(w * 1.52, 2320 * s);
    const wallH = wallW * (srcH / srcW);
    const wallX = (w - wallW) * 0.5 - camFocusX * 14;
    const wallY = horizonY - wallH + 14 * s;
    ctx.drawImage(imgs.bg, 0, 0, srcW, srcH, wallX, wallY, wallW, wallH);
  }

  // 2) Subtle back dust (screen-blended so black background disappears completely!)
  const dustBackW = w * 1.32;
  const dustBackH = dustBackW * (1280 / 2048);
  drawScreenMask(
    ctx,
    imgs.dustBack,
    (w - dustBackW) * 0.5 - camFocusX * 18 + (st?.dustOffsetBack ?? 0),
    horizonY - dustBackH * 0.72 + Math.sin(clockSec * 0.8) * 5,
    dustBackW,
    dustBackH,
    st ? 0.14 + 0.52 * st.fogAlpha : 0.12,
    'screen'
  );

  // 3) Checkered diner floor with skid marks extending down past viewport bottom
  if (imgs.floor && imgs.floor.complete && imgs.floor.naturalWidth > 0) {
    const floorW = Math.max(w * 1.62, 2500 * s);
    const floorH = Math.max(h - horizonY + 80 * s, floorW * (imgs.floor.naturalHeight / imgs.floor.naturalWidth));
    const floorX = (w - floorW) * 0.5 - camFocusX * 36;
    ctx.drawImage(imgs.floor, floorX, horizonY - 2 * s, floorW, floorH);
  }

  // 4) Back broken pink diner counters (left & right walls, leaving center gap for the truck)
  const wallRefW = Math.max(w * 1.48, 2240 * s);
  if (imgs.backTables && imgs.backTables.complete && imgs.backTables.naturalWidth > 0) {
    const btW = wallRefW * 0.94;
    const btH = btW * (imgs.backTables.naturalHeight / imgs.backTables.naturalWidth);
    ctx.drawImage(
      imgs.backTables,
      (w - btW) * 0.5 - camFocusX * 22,
      horizonY - btH + 46 * s,
      btW,
      btH
    );
  }

  // 5) Back red diner stools seated in front of left & right counters
  if (imgs.backStools && imgs.backStools.complete && imgs.backStools.naturalWidth > 0) {
    const bsW = wallRefW * 0.80;
    const bsH = bsW * (imgs.backStools.naturalHeight / imgs.backStools.naturalWidth);
    ctx.drawImage(
      imgs.backStools,
      (w - bsW) * 0.5 - camFocusX * 26,
      horizonY - bsH + 68 * s,
      bsW,
      bsH
    );
  }

  // 6) Dramatic backlight masks behind the food truck (screen-blended, zero black boxes!)
  const stageCenterX = w * 0.5 - camFocusX * 32;
  const lightBoost = st
    ? Math.min(1, st.lightsBoost * 0.45 + st.pulseLightAlpha * 0.55 + beatBounce * 0.14)
    : 0.16 + beatBounce * 0.08;

  if (lightBoost > 0.02) {
    const lw = 1180 * s;
    const lh = lw * (1532 / 2907);
    drawScreenMask(
      ctx,
      imgs.backLightWhite,
      stageCenterX - lw * 0.5,
      horizonY - lh * 0.62,
      lw,
      lh,
      lightBoost * 0.45,
      'screen'
    );
    const lcw = 1320 * s;
    const lch = lcw * (2049 / 3709);
    drawScreenMask(
      ctx,
      imgs.backLightColor,
      stageCenterX - lcw * 0.5,
      horizonY - lch * 0.58,
      lcw,
      lch,
      lightBoost * 0.35,
      'screen'
    );
  }

  // Stage darkness tint behind/around characters on sserafimDark / sserafimShow('dark')
  if (st && st.darkAmount > 0.01) {
    ctx.fillStyle = `rgba(10, 6, 22, ${(0.58 * st.darkAmount).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // 7) Overturned food truck centerpiece (with red stools & spaghetti spill on right!)
  const truckW = 980 * s;
  const truckH = truckW * (1648 / 3512);
  const truckX = stageCenterX - truckW * 0.52;
  const truckY = groundY - truckH * 0.90;

  if (imgs.truckStuff && imgs.truckStuff.complete && imgs.truckStuff.naturalWidth > 0) {
    ctx.drawImage(imgs.truckStuff, truckX, truckY, truckW, truckH);
  }

  // Proportional headlight/vent glow overlays locked onto the truck bounds
  const truckGlowAlpha = Math.min(0.95, 0.45 + beatBounce * 0.25 + (st?.lightsBoost ?? 0) * 0.3);
  if (imgs.truckLight1 && imgs.truckLight1.complete && imgs.truckLight1.naturalWidth > 0) {
    drawScreenMask(
      ctx,
      imgs.truckLight1,
      truckX + truckW * 0.01,
      truckY + truckH * 0.14,
      truckW * 0.80,
      truckH * 0.80,
      truckGlowAlpha * 0.72,
      'lighter'
    );
  }
  if (imgs.truckLight2 && imgs.truckLight2.complete && imgs.truckLight2.naturalWidth > 0) {
    drawScreenMask(
      ctx,
      imgs.truckLight2,
      truckX + truckW * 0.005,
      truckY + truckH * 0.14,
      truckW * 0.71,
      truckH * 0.62,
      truckGlowAlpha * 0.88,
      'source-over'
    );
  }

  // Tilted rear truck door prop — ONLY shown briefly right as Yunjin kicks it open (NOT full-screen!)
  if (st && st.doorAlpha > 0.01 && imgs.truckDoor && imgs.truckDoor.complete && imgs.truckDoor.naturalWidth > 0) {
    const doorH = truckH * 0.40;
    const doorW = doorH * (imgs.truckDoor.naturalWidth / imgs.truckDoor.naturalHeight);
    ctx.save();
    ctx.globalAlpha = st.doorAlpha;
    const shakeX = Math.sin(clockSec * 52) * 3 * s;
    ctx.drawImage(
      imgs.truckDoor,
      truckX + truckW * 0.75 + shakeX,
      truckY + truckH * 0.44,
      doorW,
      doorH
    );
    ctx.restore();
  }

  // Concert light beams on sserafimLights / sserafimPulseLights
  if (st && (st.lightsBoost > 0.02 || st.pulseLightAlpha > 0.02)) {
    const beamAlpha = Math.min(0.55, st.lightsBoost * 0.20 + st.pulseLightAlpha * 0.36 + beatBounce * 0.06);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const colors = [
      `rgba(251, 113, 133, ${beamAlpha.toFixed(3)})`,
      `rgba(250, 204, 21, ${(beamAlpha * 0.78).toFixed(3)})`,
      `rgba(56, 189, 248, ${(beamAlpha * 0.82).toFixed(3)})`,
    ];
    for (let i = 0; i < 3; i++) {
      const bx = w * (0.20 + i * 0.30) - camFocusX * 26;
      const g = ctx.createRadialGradient(bx, h * 0.08, 10, bx, h * 0.56, w * 0.30);
      g.addColorStop(0, colors[i]);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  // Mid-layer dust (screen-blended!)
  const dustMidW = w * 1.38;
  const dustMidH = dustMidW * (1280 / 2048);
  drawScreenMask(
    ctx,
    imgs.dustMid,
    (w - dustMidW) * 0.5 - camFocusX * 42 + (st?.dustOffsetMid ?? 0),
    h - dustMidH * 0.88 + Math.cos(clockSec * 0.9) * 6,
    dustMidW,
    dustMidH,
    st ? 0.10 + 0.58 * st.fogAlpha : 0.10,
    'screen'
  );

  // Character anchor coordinates scaled directly to the overturned truck
  const charScale = Math.max(0.45, Math.min(0.95, s * 0.82));
  const gfX = truckX + truckW * 0.53;
  const gfY = truckY + truckH * 0.25;
  const gfScale = 0.44 * s;

  // Positions around the food truck:
  //   kazuha (far-left) | yunjin (left-front) | chaewon (mid-left) | eunchae (mid-right) | sakura+BF (front-right)
  const positions: Record<SpaghettiMemberId, { x: number; y: number; scale: number }> = {
    kazuha: { x: stageCenterX - 455 * s, y: groundY + 18 * s, scale: 0.40 * s },
    yunjin: { x: stageCenterX - 255 * s, y: groundY + 20 * s, scale: 0.54 * s },
    chaewon: { x: stageCenterX - 95 * s, y: groundY + 30 * s, scale: 0.48 * s },
    eunchae: { x: stageCenterX + 125 * s, y: groundY + 30 * s, scale: 0.52 * s },
    sakura: { x: stageCenterX + 355 * s, y: groundY + 38 * s, scale: 0.49 * s },
  };

  // Spotlight glow on sserafimBeautiful target
  if (st?.beautifulTarget) {
    const pos = positions[st.beautifulTarget];
    const sg = ctx.createRadialGradient(
      pos.x,
      pos.y - 160 * s,
      16,
      pos.x,
      pos.y - 160 * s,
      240 * s
    );
    sg.addColorStop(0, 'rgba(255, 240, 195, 0.42)');
    sg.addColorStop(1, 'rgba(255, 240, 195, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w, h);
  }

  const drawMember = (
    id: SpaghettiMemberId,
    asset: SpaghettiSparrowAsset | null,
    visible: boolean,
    fallbackOffset: number
  ) => {
    if (!visible) return;
    const m = st?.members[id];
    const label = m?.label ?? 'idle';
    const t = m ? m.time : clockSec + fallbackOffset;
    const loop = m ? m.loop : true;
    const dimAlpha =
      st && st.beautifulTarget && st.beautifulTarget !== id ? 0.55 : 1;
    const pos = positions[id];
    drawSparrowAnchored(ctx, asset, label, pos.x, pos.y, pos.scale, t, loop, dimAlpha, 24);
  };

  // Draw GF sitting ON TOP of the overturned truck behind the foreground dancers
  if (!st || st.gfVisible) {
    drawSpaghettiGfSprite(
      ctx,
      bundle,
      gfX,
      gfY,
      gfScale,
      st?.gfLabel ?? 'dance left',
      st?.gfTime ?? clockSec,
      true
    );
  }

  // Draw LE SSERAFIM members respecting sserafim_appear.lua visibility gates
  drawMember('kazuha', bundle.kazuha, !st || st.kazuhaVisible, 0.0);
  drawMember('chaewon', bundle.chaewon, !st || st.chaewonVisible, 0.15);
  drawMember('eunchae', bundle.eunchae, !st || st.eunchaeVisible, 0.25);

  // Yunjin: either door-kick intro animation (`kick a` / `kick b`) or real singing Yunjin
  if (st && st.kickActive) {
    const kickLabel = st.kickPhase === 'kick2' ? 'kick b' : 'kick a';
    const kickTime = st.kickPhase === 'static' ? 0 : st.kickTime;
    const kickPos = positions.yunjin;
    const kickX = st.kickPhase === 'kick2' ? kickPos.x - 18 * s : kickPos.x + 12 * s;
    drawSparrowAnchored(ctx, bundle.yunjin, kickLabel, kickX, kickPos.y, kickPos.scale, kickTime, false, 1, 24);
  } else if (!st || st.yunjinVisible) {
    drawMember('yunjin', bundle.yunjin, true, 0.45);
  }

  // Sakura WITH Boyfriend baked in (on SPAGHETTI BF Mix), or standalone Sakura (on Pico Mix & other songs)!
  if (useStandaloneStageChars) {
    drawMember('sakura', bundle.sakuraAlone ?? bundle.sakura, !st || st.bfVisible, 0.35);
  } else {
    drawMember('sakura', bundle.sakura, !st || st.bfVisible, 0.35);
  }

  return {
    groundY: groundY + 26 * s,
    oppX: positions.yunjin.x,
    playerX: positions.sakura.x + 70 * s,
    gfX,
    gfY,
    gfScale,
    charScale,
  };
}

export function drawSpaghettiStageForeground(
  ctx: CanvasRenderingContext2D,
  opts: {
    width: number;
    height: number;
    clockSec: number;
    camFocusX: number;
    bundle: SpaghettiStageBundle;
    animState?: SpaghettiAnimState;
  }
): void {
  const { width: w, height: h, clockSec, camFocusX, bundle, animState } = opts;
  const imgs = bundle.images;
  const st = animState;

  // Front tipped red stools framing extreme bottom-left and bottom-right edges
  if (imgs.frontStool && imgs.frontStool.complete && imgs.frontStool.naturalWidth > 0) {
    const dw = w * 1.12;
    const dh = dw * (imgs.frontStool.naturalHeight / imgs.frontStool.naturalWidth);
    ctx.drawImage(
      imgs.frontStool,
      (w - dw) * 0.5 - camFocusX * 68,
      h - dh * 0.72,
      dw,
      dh
    );
  }

  // fog.lua front dust layer (screen-blended — NO black box!) oscillating & fading over 15s from step 1
  const dustFrontAlpha = st ? Math.max(0, st.fogAlpha * 0.72) : 0;
  if (dustFrontAlpha > 0.01 && imgs.dustFront && imgs.dustFront.complete && imgs.dustFront.naturalWidth > 0) {
    const dw = w * 1.24;
    const dh = dw * (imgs.dustFront.naturalHeight / imgs.dustFront.naturalWidth);
    drawScreenMask(
      ctx,
      imgs.dustFront,
      (w - dw) * 0.5 - camFocusX * 76 + (st?.dustOffsetFront ?? 0),
      h - dh * 0.85 + Math.sin(clockSec) * 6,
      dw,
      dh,
      dustFrontAlpha,
      'screen'
    );
  }

  // fog.lua olive atmospheric haze (#6B6345 for Pico Mix, #756D4F for BF Mix fading over 15s from step 1)
  if (st && st.fogAlpha > 0.01) {
    ctx.fillStyle = st.isPicoMix
      ? `rgba(107, 99, 69, ${(0.56 * st.fogAlpha).toFixed(3)})`
      : `rgba(117, 109, 79, ${(0.52 * st.fogAlpha).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // black_screen_a7af9f34.lua intro fade-in from black (1s from step 1)
  if (st && st.introFadeAlpha > 0.01) {
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, st.introFadeAlpha).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // sserafimCover dramatic vignette flash
  if (st && st.coverDarkAlpha > 0.01) {
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.16,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72
    );
    vig.addColorStop(0, `rgba(10, 6, 20, ${(0.25 * st.coverDarkAlpha).toFixed(3)})`);
    vig.addColorStop(1, `rgba(0, 0, 0, ${(0.88 * st.coverDarkAlpha).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  // sserafimFlash white camera flash
  if (st && st.flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 250, 240, ${Math.min(0.85, st.flashAlpha).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // black_screen.lua exact blackout windows (steps 463-465 & 476-479)
  if (st?.blackout) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
  }

  // sserafimEnd closing black fade + end1 ("FNF x LE SSERAFIM") & end2 ("WEEK 8 COMING NEXT")
  if (st && st.endFade > 0.01) {
    ctx.fillStyle = `rgba(0, 0, 0, ${st.endFade.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  if (st?.showEnd1 && imgs.end1 && imgs.end1.complete && imgs.end1.naturalWidth > 0) {
    const ew = Math.min(w * 0.44, h * 0.54);
    const eh = ew * (imgs.end1.naturalHeight / imgs.end1.naturalWidth);
    ctx.drawImage(imgs.end1, (w - ew) * 0.5, h * 0.42 - eh * 0.5, ew, eh);
  }

  if (st?.showEnd2 && imgs.end2 && imgs.end2.complete && imgs.end2.naturalWidth > 0) {
    const ew = Math.min(w * 0.68, 760);
    const eh = ew * (imgs.end2.naturalHeight / imgs.end2.naturalWidth);
    drawScreenMask(
      ctx,
      imgs.end2,
      (w - ew) * 0.5,
      h * 0.80 - eh * 0.5,
      ew,
      eh,
      1,
      'screen'
    );
  }
}
