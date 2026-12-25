import { getSparrowDrawRect, parseSparrowXml } from './sparrowParser';
import type { AtlasFrame, BfAnimName, SpriteAtlas } from './types';

/**
 * Exact uploaded asset URLs for Week 7 Tankman Battlefield (`guns` & `stress-bf`).
 */
export const TANK7_IMAGE_URLS = {
  sky: '/assets/aistudio/tankSky_542de913.png',
  clouds: '/assets/aistudio/tankClouds_d04aa6fd.png',
  mountains: '/assets/aistudio/tankMountains_70c20353.png',
  mountains2: '/assets/aistudio/mountains2_f9e9416b.png',
  buildings: '/assets/aistudio/tankBuildings_9bd526b8.png',
  ruins: '/assets/aistudio/tankRuins_ae270198.png',
  cityRuins2: '/assets/aistudio/cityruins2_02342986.png',
  ground: '/assets/aistudio/tankGround_39d8cd9d.png',
  bricksGround: '/assets/aistudio/bricksGround_56c5665e.png',
  watchtower: '/assets/aistudio/tankWatchtower_016a211c.png',
  smokeLeft: '/assets/aistudio/smokeLeft_e83e4cb6.png',
  smokeRight: '/assets/aistudio/smokeRight_321e22b0.png',
  tankRolling: '/assets/aistudio/tankRolling_61faedfc.png',
  tank0: '/assets/aistudio/tank0_682e2357.png',
  tank1: '/assets/aistudio/tank1_55a87076.png',
  tank2: '/assets/aistudio/tank2_9c5480e4.png',
  tank3: '/assets/aistudio/tank3_37e36797.png',
  tank4: '/assets/aistudio/tank4_9d9726d1.png',
  tank5: '/assets/aistudio/tank5_b14255f9.png',
  tankmanKilled1: '/assets/aistudio/tankmanKilled1_3e96fe45.png',
  gfTankmen: '/assets/aistudio/gfTankmen_551146b2.png',
  bfAndGF: '/assets/aistudio/bfAndGF_9017b7ed.png',
} as const;

export const TANK7_XML_URLS = {
  watchtower: '/assets/aistudio/tankWatchtower_cc984758.xml',
  smokeLeft: '/assets/aistudio/smokeLeft_ec2941bc.xml',
  smokeRight: '/assets/aistudio/smokeRight_22058c3e.xml',
  tankRolling: '/assets/aistudio/tankRolling_b84814dd.xml',
  tank0: '/assets/aistudio/tank0_721a7485.xml',
  tank1: '/assets/aistudio/tank1_bed7cb0b.xml',
  tank2: '/assets/aistudio/tank2_552a9c2e.xml',
  tank3: '/assets/aistudio/tank3_af618fd3.xml',
  tank4: '/assets/aistudio/tank4_794d51b7.xml',
  tank5: '/assets/aistudio/tank5_2dcc5a1f.xml',
  tankmanKilled1: '/assets/aistudio/tankmanKilled1_bbad846b.xml',
  gfTankmen: '/assets/aistudio/gfTankmen_ed35b1ad.xml',
  bfAndGF: '/assets/aistudio/bfAndGF_6c3cf921.xml',
} as const;

export const GF_TANKMEN_PREFIXES = {
  dance: 'GF Dancing at Gunpoint',
  cry: 'GF Crying at Gunpoint ',
} as const;

export const BF_HOLDING_GF_PREFIXES: Partial<Record<BfAnimName, string>> = {
  idle: 'BF idle dance w gf',
  singLEFT: 'BF NOTE LEFT',
  singDOWN: 'BF NOTE DOWN',
  singUP: 'BF NOTE UP',
  singRIGHT: 'BF NOTE RIGHT',
  missLEFT: 'BF NOTE LEFT MISS',
  missDOWN: 'BF NOTE DOWN MISS',
  missUP: 'BF NOTE UP MISS',
  missRIGHT: 'BF NOTE RIGHT MISS',
  dodge: 'BF catches GF',
};

export interface Tank7StageAssets {
  images: Partial<Record<keyof typeof TANK7_IMAGE_URLS, HTMLImageElement>>;
  atlases: Partial<Record<keyof typeof TANK7_XML_URLS, SpriteAtlas>>;
}

export function createEmptyTank7Assets(): Tank7StageAssets {
  return { images: {}, atlases: {} };
}

export async function loadTank7Assets(
  loadImage: (url: string) => Promise<HTMLImageElement>
): Promise<Tank7StageAssets> {
  const assets = createEmptyTank7Assets();
  const imgKeys = Object.keys(TANK7_IMAGE_URLS) as Array<keyof typeof TANK7_IMAGE_URLS>;
  const xmlKeys = Object.keys(TANK7_XML_URLS) as Array<keyof typeof TANK7_XML_URLS>;

  await Promise.all([
    ...imgKeys.map((k) =>
      loadImage(TANK7_IMAGE_URLS[k])
        .then((img) => {
          assets.images[k] = img;
        })
        .catch(() => undefined)
    ),
    ...xmlKeys.map((k) =>
      fetch(TANK7_XML_URLS[k])
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`404 ${k}`))))
        .then((txt) => {
          assets.atlases[k] = parseSparrowXml(txt);
        })
        .catch(() => undefined)
    ),
  ]);

  return assets;
}

export interface Tank7Metrics {
  groundY: number;
  tankmanX: number;
  playerX: number;
  gfX: number;
  gfY: number;
  charScale: number;
}

function drawAtlasFrameLoop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  atlas: SpriteAtlas | undefined,
  prefix: string,
  anchorX: number,
  anchorY: number,
  scale: number,
  timeSec: number,
  fps = 24,
  loop = true
): void {
  if (!img || !img.complete || img.naturalWidth === 0 || !atlas) return;
  const frames: AtlasFrame[] =
    atlas.animations[prefix] ?? Object.values(atlas.animations)[0] ?? [];
  if (frames.length === 0) return;
  const rawIdx = Math.floor(timeSec * fps);
  const idx = loop
    ? ((rawIdx % frames.length) + frames.length) % frames.length
    : Math.max(0, Math.min(frames.length - 1, rawIdx));
  const f = frames[idx];
  const rect = getSparrowDrawRect(f, anchorX, anchorY, scale);
  ctx.drawImage(img, f.x, f.y, f.width, f.height, rect.dx, rect.dy, rect.dw, rect.dh);
}

/**
 * Draws the classic Week 7 Tankman Battlefield background (used by `guns` & `stress-bf`).
 */
export function drawTank7StageBackground(
  ctx: CanvasRenderingContext2D,
  opts: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    camFocusX: number;
    assets: Tank7StageAssets;
  }
): Tank7Metrics {
  const { width: w, height: h, clockSec, beatBounce, camFocusX, assets } = opts;
  const imgs = assets.images;
  const atls = assets.atlases;

  // Sunset warzone sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  skyGrad.addColorStop(0, '#c89b5a');
  skyGrad.addColorStop(0.55, '#e8bf72');
  skyGrad.addColorStop(1, '#f2cf84');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  const drawWide = (
    img: HTMLImageElement | undefined,
    px: number,
    yFrac: number,
    hFrac: number,
    wMult = 1.18
  ) => {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const dw = w * wMult;
    const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
    const dh = Math.max(h * hFrac, dw * aspect * 0.86);
    const dx = (w - dw) * 0.5 - camFocusX * px;
    const dy = h * yFrac;
    ctx.drawImage(img, dx, dy, dw, dh);
  };

  drawWide(imgs.sky, 8, -0.04, 0.78, 1.24);

  // Slowly drifting clouds
  if (imgs.clouds && imgs.clouds.complete && imgs.clouds.naturalWidth > 0) {
    const cw = w * 1.18;
    const ch = h * 0.36;
    const drift = ((clockSec * 12) % cw) - cw * 0.5;
    ctx.globalAlpha = 0.85;
    ctx.drawImage(imgs.clouds, drift - camFocusX * 14, h * 0.04, cw, ch);
    ctx.drawImage(imgs.clouds, drift - cw - camFocusX * 14, h * 0.04, cw, ch);
    ctx.globalAlpha = 1;
  }

  // Layered distant mountains & ruins
  drawWide(imgs.mountains, 18, 0.24, 0.42, 1.24);
  drawWide(imgs.mountains2, 22, 0.27, 0.4, 1.24);
  drawWide(imgs.buildings, 28, 0.24, 0.48, 1.22);
  drawWide(imgs.cityRuins2, 34, 0.28, 0.46, 1.22);
  drawWide(imgs.ruins, 38, 0.3, 0.44, 1.22);

  // Billowing left & right smoke plumes
  const smokeScale = Math.max(0.42, Math.min(0.85, w / 1600));
  drawAtlasFrameLoop(
    ctx,
    imgs.smokeLeft,
    atls.smokeLeft,
    'SmokeBlurLeft instance ',
    w * 0.07 - camFocusX * 36,
    h * 0.63,
    smokeScale * 1.15,
    clockSec,
    24,
    true
  );
  drawAtlasFrameLoop(
    ctx,
    imgs.smokeRight,
    atls.smokeRight,
    'SmokeRight instance ',
    w * 0.93 - camFocusX * 36,
    h * 0.62,
    smokeScale * 1.15,
    clockSec + 0.6,
    24,
    true
  );

  // Watchtower silhouette (bobs gently on beat)
  drawAtlasFrameLoop(
    ctx,
    imgs.watchtower,
    atls.watchtower,
    'watchtower gradient color instance ',
    w * 0.19 - camFocusX * 42,
    h * 0.69 - beatBounce * 3,
    smokeScale * 0.95,
    clockSec,
    24,
    true
  );

  // Rolling background tank moving left-to-right behind the ridge
  const rollPeriod = 22;
  const rollT = (clockSec % rollPeriod) / rollPeriod;
  const tankRollX = w * (-0.18 + rollT * 1.36) - camFocusX * 46;
  const tankRollY = h * 0.69 + Math.sin(clockSec * 1.5) * 4;
  drawAtlasFrameLoop(
    ctx,
    imgs.tankRolling,
    atls.tankRolling,
    'BG tank w lighting instance ',
    tankRollX,
    tankRollY,
    smokeScale * 0.85,
    clockSec,
    24,
    true
  );

  // Main battlefield dirt ground
  const groundTop = h * 0.62;
  if (imgs.ground && imgs.ground.complete && imgs.ground.naturalWidth > 0) {
    const gw = w * 1.24;
    const gh = h * 0.44;
    ctx.drawImage(imgs.ground, (w - gw) * 0.5 - camFocusX * 64, groundTop, gw, gh);
  } else {
    ctx.fillStyle = '#3b2e22';
    ctx.fillRect(0, groundTop, w, h - groundTop);
  }

  const charScale = Math.max(0.45, Math.min(0.88, Math.min(w / 1400, h / 820)));
  const groundY = h * 0.84;

  return {
    groundY,
    tankmanX: w * 0.27,
    playerX: w * 0.74,
    gfX: w * 0.505,
    gfY: groundY - h * 0.04,
    charScale,
  };
}

/**
 * Draws GF tied up on speakers at gunpoint (`gfTankmen`) during `Guns`.
 */
export function drawGfTankmenSprite(
  ctx: CanvasRenderingContext2D,
  assets: Tank7StageAssets,
  anchorX: number,
  anchorY: number,
  charScale: number,
  animTimeSec: number,
  crying = false
): void {
  const prefix = crying ? GF_TANKMEN_PREFIXES.cry : GF_TANKMEN_PREFIXES.dance;
  drawAtlasFrameLoop(
    ctx,
    assets.images.gfTankmen,
    assets.atlases.gfTankmen,
    prefix,
    anchorX,
    anchorY,
    charScale * 0.88,
    animTimeSec,
    24,
    true
  );
}

/**
 * Draws Boyfriend holding Girlfriend (`bfAndGF`) during `Stress (BF Mix)`.
 */
export function drawBfHoldingGfSprite(
  ctx: CanvasRenderingContext2D,
  assets: Tank7StageAssets,
  anchorX: number,
  anchorY: number,
  charScale: number,
  anim: BfAnimName,
  animTimeSec: number,
  loop = false
): boolean {
  const img = assets.images.bfAndGF;
  const atlas = assets.atlases.bfAndGF;
  if (!img || !img.complete || img.naturalWidth === 0 || !atlas) return false;

  const prefix = BF_HOLDING_GF_PREFIXES[anim] ?? BF_HOLDING_GF_PREFIXES.idle!;
  const frames =
    atlas.animations[prefix] ?? atlas.animations[BF_HOLDING_GF_PREFIXES.idle!] ?? [];
  if (frames.length === 0) return false;

  const rawIdx = Math.floor(animTimeSec * 24);
  const idx = loop
    ? ((rawIdx % frames.length) + frames.length) % frames.length
    : Math.max(0, Math.min(frames.length - 1, rawIdx));
  const f = frames[idx];
  const rect = getSparrowDrawRect(f, anchorX, anchorY, charScale * 0.94);
  ctx.drawImage(img, f.x, f.y, f.width, f.height, rect.dx, rect.dy, rect.dw, rect.dh);
  return true;
}

/**
 * Foreground crowd of bobbing tankmen silhouettes along the bottom edge of Week 7.
 */
export function drawTank7StageForeground(
  ctx: CanvasRenderingContext2D,
  opts: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    camFocusX: number;
    assets: Tank7StageAssets;
  }
): void {
  const { width: w, height: h, clockSec, camFocusX, assets } = opts;
  const imgs = assets.images;
  const atls = assets.atlases;
  const s = Math.max(0.45, Math.min(0.88, Math.min(w / 1400, h / 820))) * 0.9;
  const baseY = h + 14;

  const fgProps: Array<{
    key: 'tank0' | 'tank1' | 'tank2' | 'tank3' | 'tank4' | 'tank5';
    prefix: string;
    xFrac: number;
    px: number;
  }> = [
    { key: 'tank0', prefix: 'fg tankhead far right instance ', xFrac: 0.04, px: 96 },
    { key: 'tank1', prefix: 'fg tankhead 5 instance ', xFrac: 0.19, px: 108 },
    { key: 'tank2', prefix: 'foreground man 3 instance ', xFrac: 0.36, px: 120 },
    { key: 'tank4', prefix: 'fg tankman bobbin 3 instance ', xFrac: 0.64, px: 122 },
    { key: 'tank3', prefix: 'fg tankhead 4 instance ', xFrac: 0.81, px: 112 },
    { key: 'tank5', prefix: 'fg tankhead far right instance ', xFrac: 0.96, px: 102 },
  ];

  for (const p of fgProps) {
    drawAtlasFrameLoop(
      ctx,
      imgs[p.key],
      atls[p.key],
      p.prefix,
      w * p.xFrac - camFocusX * p.px,
      baseY,
      s,
      clockSec,
      24,
      true
    );
  }
}
