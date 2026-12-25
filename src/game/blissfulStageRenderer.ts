import type { SimpleSubTexture } from './freeplayAssets';

export interface BlissfulStageAssets {
  sky: HTMLImageElement | null;
  clouds: HTMLImageElement | null;
  bgBuildings2: HTMLImageElement | null;
  bgBuilding: HTMLImageElement | null;
  lampAndBuilding: HTMLImageElement | null;
  storeInterior: HTMLImageElement | null;
  storeBg: HTMLImageElement | null;
  storeLightAdd: HTMLImageElement | null;
  signBetterCallSahur: HTMLImageElement | null;
  mainGround: HTMLImageElement | null;
  car: HTMLImageElement | null;
  car1: HTMLImageElement | null;
  car2: HTMLImageElement | null;
  overlayOverlay: HTMLImageElement | null;
  overlayAdd: HTMLImageElement | null;
  starsImg: HTMLImageElement | null;
  starsFrames: SimpleSubTexture[];
  flowerImg: HTMLImageElement | null;
  flowerFrames: SimpleSubTexture[];
  grassImg: HTMLImageElement | null;
  grassFrames: SimpleSubTexture[];
  posterImg: HTMLImageElement | null;
  posterFrames: SimpleSubTexture[];
}

export interface BlissfulStageMetrics {
  groundY: number;
  sidewalkBackY: number;
  curbY: number;
  qtX: number;
  neneX: number;
  picoX: number;
  charScale: number;
  mgX: number;
  mgY: number;
  mgW: number;
  mgH: number;
}

export const BLISSFUL_STAGE_IMAGE_URLS = {
  sky: '/assets/aistudio/sky_ed7ced48.png',
  clouds: '/assets/aistudio/clouds_3a3408cd.png',
  bgBuildings2: '/assets/aistudio/bgBuildings2_3baf4d40.png',
  bgBuilding: '/assets/aistudio/bgBuilding_2a32e6ec.png',
  lampAndBuilding: '/assets/aistudio/lampAndBuilding_13ce620e.png',
  storeInterior: '/assets/aistudio/storeInterior_7e46eab7.png',
  storeBg: '/assets/aistudio/storeBg_be625014.png',
  storeLightAdd: '/assets/aistudio/storeLightAdd_9883f7d6.png',
  signBetterCallSahur: '/assets/aistudio/signBetterCallSahur_b4d59562.png',
  mainGround: '/assets/aistudio/mainGround_eb59b334.png',
  car: '/assets/aistudio/car_7cc70db3.png',
  car1: '/assets/aistudio/car1_2cf24951.png',
  car2: '/assets/aistudio/car2_96521007.png',
  overlayOverlay: '/assets/aistudio/overlayOverlay_42582faa.png',
  overlayAdd: '/assets/aistudio/overlayAdd_06c6ab78.png',
  starsImg: '/assets/aistudio/stars_e3d361ad.png',
  flowerImg: '/assets/aistudio/flower_9b629a4e.png',
  grassImg: '/assets/aistudio/grass_b0350af5.png',
  posterImg: '/assets/aistudio/poster_6902b92d.png',
} as const;

export const BLISSFUL_STAGE_XML_URLS = {
  stars: '/assets/aistudio/stars_ea608b58.xml',
  flower: '/assets/aistudio/flower_80ceea64.xml',
  grass: '/assets/aistudio/grass_b20f8527.xml',
  poster: '/assets/aistudio/poster_82e09fe1.xml',
} as const;

const MAIN_GROUND_ASPECT = 3616 / 2155;

export function createEmptyBlissfulStageAssets(): BlissfulStageAssets {
  return {
    sky: null,
    clouds: null,
    bgBuildings2: null,
    bgBuilding: null,
    lampAndBuilding: null,
    storeInterior: null,
    storeBg: null,
    storeLightAdd: null,
    signBetterCallSahur: null,
    mainGround: null,
    car: null,
    car1: null,
    car2: null,
    overlayOverlay: null,
    overlayAdd: null,
    starsImg: null,
    starsFrames: [],
    flowerImg: null,
    flowerFrames: [],
    grassImg: null,
    grassFrames: [],
    posterImg: null,
    posterFrames: [],
  };
}

/**
 * Computes consistent viewport placement for the Blissful sunset stage.
 * `mainGround_eb59b334.png` has:
 *   - open sky from 0%..26%
 *   - semi-transparent XOXO window around x=0..24%, y=35..64%
 *   - sidewalk top edge at ~64%, center at ~71.5%, curb at ~76%, road bottom at ~99%.
 */
export function getBlissfulStageMetrics(
  width: number,
  height: number,
  camFocusX = 0
): BlissfulStageMetrics {
  const px = camFocusX * width * 0.028;
  const mgW = Math.max(width * 1.12, height * 0.9 * MAIN_GROUND_ASPECT);
  const mgH = Math.min(height * 0.92, mgW / MAIN_GROUND_ASPECT);
  const finalW = Math.max(width * 1.1, mgH * MAIN_GROUND_ASPECT);
  const mgX = (width - finalW) * 0.5 - px;
  const mgY = height - mgH + height * 0.015;

  const sidewalkBackY = mgY + mgH * 0.675;
  const groundY = mgY + mgH * 0.728;
  const curbY = mgY + mgH * 0.765;

  const charScale = Math.max(0.46, Math.min(0.92, Math.min(width / 1380, height / 780)));

  return {
    groundY,
    sidewalkBackY,
    curbY,
    qtX: width * 0.28,
    neneX: width * 0.51,
    picoX: width * 0.73,
    charScale: charScale * 0.96,
    mgX,
    mgY,
    mgW: finalW,
    mgH,
  };
}

function drawImg(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 1
): void {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

function drawSubTextureFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  frames: SimpleSubTexture[],
  frameIdx: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  alpha = 1
): void {
  if (!img || !img.complete || img.naturalWidth === 0 || frames.length === 0) return;
  const f = frames[((Math.floor(frameIdx) % frames.length) + frames.length) % frames.length];
  ctx.save();
  ctx.globalAlpha = alpha;
  if (f.rotated) {
    ctx.translate(dx, dy + dh);
    ctx.rotate(-Math.PI / 2);
    ctx.drawImage(img, f.x, f.y, f.width, f.height, 0, 0, dh, dw);
  } else {
    ctx.drawImage(img, f.x, f.y, f.width, f.height, dx, dy, dw, dh);
  }
  ctx.restore();
}

/**
 * Renders the Blissful (Pico Mix) pink/purple sunset street background using
 * the user's exact uploaded Blissful stage PNG & Sparrow XML assets.
 */
export function drawBlissfulStageBackground(
  ctx: CanvasRenderingContext2D,
  params: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    camFocusX: number;
    assets: BlissfulStageAssets;
  }
): BlissfulStageMetrics {
  const { width: w, height: h, clockSec, beatBounce, camFocusX, assets } = params;
  const m = getBlissfulStageMetrics(w, h, camFocusX);
  const px = camFocusX * w * 0.028;

  // Fallback gradient behind sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, '#ff6ec7');
  skyGrad.addColorStop(0.5, '#a855f7');
  skyGrad.addColorStop(1, '#312e81');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // 1. Sunset gradient sky
  drawImg(ctx, assets.sky, -w * 0.06 - px * 0.15, -h * 0.06, w * 1.12, h * 0.85, 1);

  // 2. Twinkling stars Sparrow sheet
  drawSubTextureFrame(
    ctx,
    assets.starsImg,
    assets.starsFrames,
    clockSec * 12,
    -w * 0.06 - px * 0.2,
    -h * 0.02,
    w * 1.12,
    h * 0.36,
    0.92
  );

  // 3. Drifting stylized pink clouds
  const cloudW = w * 1.18;
  const cloudH = cloudW * (404 / 2736);
  const cloudDrift = (clockSec * 11) % cloudW;
  drawImg(ctx, assets.clouds, -cloudDrift - px * 0.24, h * 0.08, cloudW, cloudH, 0.9);
  drawImg(ctx, assets.clouds, cloudW - cloudDrift - px * 0.24, h * 0.08, cloudW, cloudH, 0.9);

  // 4. Far pink/magenta tower silhouettes
  const farH = h * 0.44;
  const farW = Math.max(w * 1.06, farH * (2486 / 1070));
  drawImg(ctx, assets.bgBuildings2, (w - farW) * 0.5 - px * 0.35, h * 0.10, farW, farH, 0.94);

  // 5. Mid purple city skyline & bridge
  const midH = h * 0.52;
  const midW = Math.max(w * 1.08, midH * (3466 / 1755));
  drawImg(ctx, assets.bgBuilding, (w - midW) * 0.5 - px * 0.52, h * 0.09, midW, midH, 0.98);

  // 6. Better Call billboard rising behind the alley / shop roof
  const signH = h * 0.30;
  const signW = signH * (244 / 701);
  drawImg(
    ctx,
    assets.signBetterCallSahur,
    m.mgX + m.mgW * 0.695,
    m.mgY + m.mgH * 0.06,
    signW,
    signH,
    1
  );

  // 7. Side purple building & lamp on far left edge behind XOXO
  const lampH = h * 0.58;
  const lampW = lampH * (666 / 1219);
  drawImg(
    ctx,
    assets.lampAndBuilding,
    m.mgX - lampW * 0.32,
    m.mgY + m.mgH * 0.04,
    lampW,
    lampH,
    0.95
  );

  // 8. Frosted store interior revealed THROUGH the semi-transparent XOXO window
  const storeX = m.mgX + m.mgW * 0.005;
  const storeY = m.mgY + m.mgH * 0.34;
  const storeW = m.mgW * 0.235;
  const storeH = m.mgH * 0.31;
  drawImg(ctx, assets.storeBg, storeX, storeY, storeW, storeH, 1);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  drawImg(ctx, assets.storeInterior, storeX, storeY, storeW, storeH, 0.88);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  drawImg(
    ctx,
    assets.storeLightAdd,
    storeX - storeW * 0.14,
    storeY - storeH * 0.16,
    storeW * 1.28,
    storeH * 1.32,
    0.26 + beatBounce * 0.08
  );
  ctx.restore();

  // 9. Main Blissful street/sidewalk artwork (XOXO, OLD ASS TVs, alley, Mommy Mearest billboard, road)
  drawImg(ctx, assets.mainGround, m.mgX, m.mgY, m.mgW, m.mgH, 1);

  // 10. Animated Sparrow props along the alley/sidewalk
  const propTime = clockSec * 12;
  // Wind-fluttering purple poster on the alley fence area
  drawSubTextureFrame(
    ctx,
    assets.posterImg,
    assets.posterFrames,
    propTime * 0.9,
    m.mgX + m.mgW * 0.65,
    m.mgY + m.mgH * 0.42,
    m.mgW * 0.048,
    m.mgH * 0.078,
    0.9
  );
  // Grass tuft on far left curb
  drawSubTextureFrame(
    ctx,
    assets.grassImg,
    assets.grassFrames,
    propTime,
    m.mgX + m.mgW * 0.06,
    m.mgY + m.mgH * 0.605,
    m.mgW * 0.036,
    m.mgH * 0.062,
    0.96
  );
  // Flower near the alley edge
  drawSubTextureFrame(
    ctx,
    assets.flowerImg,
    assets.flowerFrames,
    propTime + 5,
    m.mgX + m.mgW * 0.635,
    m.mgY + m.mgH * 0.59,
    m.mgW * 0.032,
    m.mgH * 0.075,
    0.96
  );

  // Subtle parked car peeking at the very far left edge so it never hides QT/Nene/Pico
  const parkedW = m.mgW * 0.14;
  const parkedH = parkedW * (929 / 1038);
  drawImg(
    ctx,
    assets.car,
    m.mgX - parkedW * 0.18,
    m.curbY - parkedH * 0.62,
    parkedW,
    parkedH,
    0.92
  );

  return m;
}

/**
 * Draws occasional fast-passing blurred cars on the lower road band and
 * soft sunset color grading overlays above the characters.
 */
export function drawBlissfulStageForeground(
  ctx: CanvasRenderingContext2D,
  params: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    camFocusX: number;
    assets: BlissfulStageAssets;
  }
): void {
  const { width: w, height: h, clockSec, beatBounce, camFocusX, assets } = params;
  const m = getBlissfulStageMetrics(w, h, camFocusX);

  // Passing SUV (car1) traveling left-to-right every ~11s
  const c1Cycle = (clockSec + 2.5) % 11.5;
  if (c1Cycle < 1.15 && assets.car1) {
    const p = c1Cycle / 1.15;
    const carH = Math.max(92, h * 0.24);
    const carW = carH * (2070 / 1017);
    const x = -carW - 40 + p * (w + carW * 2 + 80);
    const y = m.curbY + (h - m.curbY) * 0.14 - carH * 0.34;
    drawImg(ctx, assets.car1, x, y, carW, carH, 0.88);
  }

  // Passing van (car2) traveling right-to-left every ~15s
  const c2Cycle = (clockSec + 8.0) % 15.2;
  if (c2Cycle < 1.05 && assets.car2) {
    const p = c2Cycle / 1.05;
    const carH = Math.max(88, h * 0.22);
    const carW = carH * (2250 / 921);
    const x = w + 40 - p * (w + carW + 80);
    const y = m.curbY + (h - m.curbY) * 0.26 - carH * 0.30;
    ctx.save();
    ctx.translate(x + carW * 0.5, y + carH * 0.5);
    ctx.scale(-1, 1);
    drawImg(ctx, assets.car2, -carW * 0.5, -carH * 0.5, carW, carH, 0.86);
    ctx.restore();
  }

  // Soft sunset tint overlay
  if (assets.overlayOverlay && assets.overlayOverlay.complete && assets.overlayOverlay.naturalWidth > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.16;
    ctx.drawImage(assets.overlayOverlay, 0, 0, w, h);
    ctx.restore();
  }

  // Warm pink/magenta additive sunset glow
  if (assets.overlayAdd && assets.overlayAdd.complete && assets.overlayAdd.naturalWidth > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.11 + beatBounce * 0.05;
    ctx.drawImage(assets.overlayAdd, 0, 0, w, h);
    ctx.restore();
  }
}
