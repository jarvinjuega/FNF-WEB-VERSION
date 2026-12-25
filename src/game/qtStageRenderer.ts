import type { SimpleSubTexture } from './freeplayAssets';

export interface QtStageAssets {
  sky: HTMLImageElement | null;
  bgBuildings2: HTMLImageElement | null;
  bgBuilding: HTMLImageElement | null;
  storeInterior: HTMLImageElement | null;
  storeBg: HTMLImageElement | null;
  lampAndBuilding: HTMLImageElement | null;
  signBetterCallSahur: HTMLImageElement | null;
  mainGround: HTMLImageElement | null;
  car: HTMLImageElement | null;
  mistBack: HTMLImageElement | null;
  mistMid: HTMLImageElement | null;
  mistFront: HTMLImageElement | null;
  overlayAdd: HTMLImageElement | null;
  tvScreensImg: HTMLImageElement | null;
  tvScreensFrames: SimpleSubTexture[];
  tvLightsImg: HTMLImageElement | null;
  tvLightsFrames: SimpleSubTexture[];
  posterImg: HTMLImageElement | null;
  posterFrames: SimpleSubTexture[];
  paperImg: HTMLImageElement | null;
  paperFrames: SimpleSubTexture[];
  flowerImg: HTMLImageElement | null;
  flowerFrames: SimpleSubTexture[];
  grassImg: HTMLImageElement | null;
  grassFrames: SimpleSubTexture[];
  windImg: HTMLImageElement | null;
  windFrames: SimpleSubTexture[];
}

export interface QtStageMetrics {
  groundY: number;
  kbX: number;
  bfX: number;
  kbScale: number;
  bfScale: number;
}

export const QT_STAGE_IMAGE_URLS = {
  sky: '/assets/aistudio/sky_b4291abd.png',
  bgBuildings2: '/assets/aistudio/bgBuildings2_a9293906.png',
  bgBuilding: '/assets/aistudio/bgBuilding_87341cf5.png',
  storeInterior: '/assets/aistudio/storeInterior_6b42b7f6.png',
  storeBg: '/assets/aistudio/storeBg_6927f186.png',
  lampAndBuilding: '/assets/aistudio/lampAndBuilding_25585045.png',
  signBetterCallSahur: '/assets/aistudio/signBetterCallSahur_bbf5eae2.png',
  mainGround: '/assets/aistudio/mainGround_1d8413d3.png',
  car: '/assets/aistudio/car_94c1ae54.png',
  mistBack: '/assets/aistudio/mistBack_56ada135.png',
  mistMid: '/assets/aistudio/mistMid_53ce8bbb.png',
  mistFront: '/assets/aistudio/mistFront_2cb7d8cb.png',
  overlayAdd: '/assets/aistudio/overlayAdd_b7e281f9.png',
  tvScreensImg: '/assets/aistudio/tvScreens_02033176.png',
  tvLightsImg: '/assets/aistudio/tvLightsAdd_e7dba91f.png',
  posterImg: '/assets/aistudio/poster_8d5a9791.png',
  paperImg: '/assets/aistudio/paper_fa16d473.png',
  flowerImg: '/assets/aistudio/flower_28eed86d.png',
  grassImg: '/assets/aistudio/grass_d67eedce.png',
  windImg: '/assets/aistudio/wind_89033fcc.png',
} as const;

export const QT_STAGE_XML_URLS = {
  tvScreens: '/assets/aistudio/tvScreens_33ecfdf3.xml',
  tvLights: '/assets/aistudio/tvLightsAdd_2e1900d9.xml',
  poster: '/assets/aistudio/poster_82e09fe1.xml',
  paper: '/assets/aistudio/paper_6cdb24ad.xml',
  flower: '/assets/aistudio/flower_80ceea64.xml',
  grass: '/assets/aistudio/grass_b20f8527.xml',
  wind: '/assets/aistudio/wind_43fc17bb.xml',
} as const;

export function getQtStageMetrics(width: number, height: number): QtStageMetrics {
  const charBase = Math.max(0.45, Math.min(0.92, Math.min(width / 1400, height / 820)));
  return {
    groundY: height * 0.85,
    kbX: width * 0.27,
    bfX: width * 0.72,
    kbScale: charBase * 0.96,
    bfScale: charBase * 0.96,
  };
}

function drawCover(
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
 * Renders the Obliterated Erect (QT) night alleyway stage using all uploaded PNG + Sparrow XML assets.
 */
export function drawQtStageBackground(
  ctx: CanvasRenderingContext2D,
  params: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    camFocusX: number;
    sawWarning: number; // 0..1 intensity
    assets: QtStageAssets;
  }
): QtStageMetrics {
  const { width: w, height: h, clockSec, beatBounce, camFocusX, sawWarning, assets } = params;
  const m = getQtStageMetrics(w, h);
  const px = camFocusX * w * 0.032;

  // Fallback gradient behind sky
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#0a0b1d');
  bgGrad.addColorStop(0.6, '#1a1432');
  bgGrad.addColorStop(1, '#090711');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // 1. Sky
  drawCover(ctx, assets.sky, -w * 0.08 - px * 0.25, -h * 0.06, w * 1.16, h * 0.92, 1);

  // 2. Distant city blocks
  drawCover(ctx, assets.bgBuildings2, -w * 0.08 - px * 0.4, h * 0.04, w * 1.16, h * 0.62, 0.92);

  // 3. Back mist drift
  const mistDrift = (clockSec * 18) % w;
  drawCover(ctx, assets.mistBack, -mistDrift - px * 0.35, h * 0.14, w, h * 0.6, 0.35);
  drawCover(ctx, assets.mistBack, w - mistDrift - px * 0.35, h * 0.14, w, h * 0.6, 0.35);

  // 4. Mid buildings
  drawCover(ctx, assets.bgBuilding, -w * 0.07 - px * 0.6, -h * 0.02, w * 1.14, h * 0.85, 1);

  // 5. Storefront interior + shop facade + animated TV screens
  const storeW = w * 0.34;
  const storeH = storeW * 0.72;
  const storeX = w * 0.52 - storeW * 0.5 - px * 0.78;
  const storeY = m.groundY - storeH - h * 0.12;
  drawCover(ctx, assets.storeInterior, storeX - storeW * 0.14, storeY - storeH * 0.05, storeW * 1.28, storeH * 1.05, 0.95);
  drawCover(ctx, assets.storeBg, storeX, storeY, storeW, storeH, 1);

  // TV static screens inside store window
  const tvFrame = clockSec * 14;
  const tvX = storeX + storeW * 0.18;
  const tvY = storeY + storeH * 0.27;
  drawSubTextureFrame(ctx, assets.tvScreensImg, assets.tvScreensFrames, tvFrame, tvX, tvY, storeW * 0.64, storeH * 0.34, 0.9);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  drawSubTextureFrame(
    ctx,
    assets.tvLightsImg,
    assets.tvLightsFrames,
    clockSec * 12,
    tvX - storeW * 0.08,
    tvY - storeH * 0.08,
    storeW * 0.8,
    storeH * 0.5,
    0.34 + beatBounce * 0.18
  );
  ctx.restore();

  // 6. Better Call Sahur sign on right wall
  const signH = h * 0.3;
  const signW = signH * (258 / 715);
  drawCover(ctx, assets.signBetterCallSahur, w * 0.86 - px * 0.85, m.groundY - signH - h * 0.18, signW, signH, 1);

  // 7. Street lamp & side building on far left
  const lampH = h * 0.72;
  const lampW = lampH * (680 / 1233);
  drawCover(ctx, assets.lampAndBuilding, -w * 0.04 - px * 0.95, m.groundY - lampH - h * 0.04, lampW, lampH, 1);

  // 8. Mid mist
  const mistDrift2 = (clockSec * 28) % w;
  drawCover(ctx, assets.mistMid, -mistDrift2 - px * 0.6, h * 0.34, w, h * 0.52, 0.28);
  drawCover(ctx, assets.mistMid, w - mistDrift2 - px * 0.6, h * 0.34, w, h * 0.52, 0.28);

  // 9. Main alley ground
  drawCover(ctx, assets.mainGround, -w * 0.09 - px, m.groundY - h * 0.38, w * 1.18, h * 0.58, 1);

  // 10. Animated poster, grass & flower along the alley edge
  const plantFrame = clockSec * 12;
  drawSubTextureFrame(
    ctx,
    assets.posterImg,
    assets.posterFrames,
    clockSec * 11,
    w * 0.15 - px * 0.95,
    m.groundY - h * 0.24,
    w * 0.09,
    h * 0.14,
    0.95
  );
  drawSubTextureFrame(
    ctx,
    assets.grassImg,
    assets.grassFrames,
    plantFrame,
    w * 0.04 - px,
    m.groundY - h * 0.1,
    w * 0.14,
    h * 0.12,
    0.95
  );
  drawSubTextureFrame(
    ctx,
    assets.flowerImg,
    assets.flowerFrames,
    plantFrame + 3,
    w * 0.81 - px,
    m.groundY - h * 0.11,
    w * 0.09,
    h * 0.12,
    0.95
  );

  // 11. Parked alley car (background-left-center)
  const carW = w * 0.24;
  const carH = carW * (929 / 1038) * 0.68;
  drawCover(ctx, assets.car, -w * 0.05 - px * 0.88, m.groundY - carH - h * 0.03, carW, carH, 0.92);

  // 12. Beat-synced red hazard pulse during sawKB events
  if (sawWarning > 0.01) {
    ctx.save();
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.1, w * 0.5, h * 0.5, w * 0.72);
    grad.addColorStop(0, 'rgba(255, 40, 70, 0)');
    grad.addColorStop(1, `rgba(255, 30, 55, ${0.42 * sawWarning})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  return m;
}

export function drawQtStageForeground(
  ctx: CanvasRenderingContext2D,
  params: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    camFocusX: number;
    assets: QtStageAssets;
  }
): void {
  const { width: w, height: h, clockSec, beatBounce, camFocusX, assets } = params;
  const px = camFocusX * w * 0.04;

  // Front mist
  const drift = (clockSec * 42) % w;
  drawCover(ctx, assets.mistFront, -drift - px, h * 0.62, w, h * 0.42, 0.24);
  drawCover(ctx, assets.mistFront, w - drift - px, h * 0.62, w, h * 0.42, 0.24);

  // Blowing paper & wind streaks
  drawSubTextureFrame(
    ctx,
    assets.paperImg,
    assets.paperFrames,
    clockSec * 14,
    w * 0.08 + ((clockSec * 90) % (w * 0.85)) - px,
    h * 0.58 + Math.sin(clockSec * 3.1) * h * 0.05,
    w * 0.18,
    h * 0.18,
    0.58
  );
  drawSubTextureFrame(
    ctx,
    assets.windImg,
    assets.windFrames,
    clockSec * 18,
    -w * 0.05,
    h * 0.16,
    w * 1.1,
    h * 0.65,
    0.16 + beatBounce * 0.06
  );

  // Additive atmosphere overlay
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  drawCover(ctx, assets.overlayAdd, -w * 0.05, -h * 0.05, w * 1.1, h * 1.1, 0.14 + beatBounce * 0.08);
  ctx.restore();
}

/**
 * Draws KB (KillerBot) from Obliterated Erect with crisp comic vector ink outlines,
 * animated singing lean poses, glowing red visor, and beat bounce.
 */
export function drawKbSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  anim: 'idle' | 'singLEFT' | 'singDOWN' | 'singUP' | 'singRIGHT',
  clockSec: number,
  beatBounce: number,
  sawActive: number
): void {
  ctx.save();
  ctx.translate(x, groundY);
  const s = scale * 1.05;
  const bopY = -Math.abs(Math.sin(clockSec * 6.5)) * 6 - beatBounce * 14;
  let leanX = 0;
  let leanY = 0;
  let rot = 0;
  let visorColor = '#ff2a4d';
  let mouthH = 6;
  if (anim === 'singLEFT') {
    leanX = -26;
    rot = -0.09;
    visorColor = '#ff44aa';
    mouthH = 18;
  } else if (anim === 'singRIGHT') {
    leanX = 28;
    rot = 0.09;
    visorColor = '#ff3333';
    mouthH = 18;
  } else if (anim === 'singUP') {
    leanY = -22;
    visorColor = '#3ef047';
    mouthH = 22;
  } else if (anim === 'singDOWN') {
    leanY = 20;
    visorColor = '#38bdf8';
    mouthH = 14;
  }

  ctx.translate(leanX * s, (bopY + leanY) * s);
  ctx.rotate(rot);
  ctx.scale(s, s);

  // Legs
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#090814';
  ctx.fillStyle = '#3c4252';
  ctx.beginPath();
  ctx.roundRect(-48, -110, 32, 108, 12);
  ctx.roundRect(16, -110, 32, 108, 12);
  ctx.fill();
  ctx.stroke();

  // Hazard saw blade glow behind torso during sawKB
  if (sawActive > 0.05) {
    ctx.save();
    ctx.translate(88, -165);
    ctx.rotate(clockSec * 14);
    ctx.fillStyle = `rgba(255, 59, 74, ${0.85 * sawActive})`;
    ctx.strokeStyle = '#090814';
    ctx.lineWidth = 5;
    ctx.beginPath();
    const teeth = 12;
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const r = i % 2 === 0 ? 74 : 52;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Torso armor
  ctx.fillStyle = '#525b70';
  ctx.beginPath();
  ctx.roundRect(-72, -252, 144, 152, 22);
  ctx.fill();
  ctx.stroke();

  // Chest hazard stripe & LED core
  ctx.fillStyle = '#181c2b';
  ctx.beginPath();
  ctx.roundRect(-48, -220, 96, 62, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = sawActive > 0.2 ? '#ff2a4d' : visorColor;
  ctx.beginPath();
  ctx.arc(0, -189, 15 + beatBounce * 4, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  const leftArmY = anim === 'singUP' ? -268 : -232;
  const rightArmY = anim === 'singRIGHT' ? -252 : -224;
  ctx.fillStyle = '#40485c';
  ctx.beginPath();
  ctx.roundRect(-106, leftArmY, 34, 118, 16);
  ctx.roundRect(72, rightArmY, 34, 118, 16);
  ctx.fill();
  ctx.stroke();

  // Microphone in right hand
  ctx.fillStyle = '#1b1d29';
  ctx.beginPath();
  ctx.roundRect(82, rightArmY - 12, 54, 16, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(140, rightArmY - 4, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head chassis
  ctx.fillStyle = '#68728c';
  ctx.beginPath();
  ctx.roundRect(-78, -372, 156, 126, 26);
  ctx.fill();
  ctx.stroke();

  // Side antenna ears
  ctx.fillStyle = '#333b4f';
  ctx.beginPath();
  ctx.roundRect(-94, -334, 18, 50, 6);
  ctx.roundRect(76, -334, 18, 50, 6);
  ctx.fill();
  ctx.stroke();

  // Dark visor face screen
  ctx.fillStyle = '#0e101c';
  ctx.beginPath();
  ctx.roundRect(-62, -352, 124, 86, 14);
  ctx.fill();
  ctx.stroke();

  // Glowing robotic eyes & mouth EQ
  ctx.fillStyle = visorColor;
  ctx.shadowColor = visorColor;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.roundRect(-42, -334, 28, 18, 4);
  ctx.roundRect(14, -334, 28, 18, 4);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(-38, -296 - mouthH * 0.3, 76, mouthH, 4);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.restore();
}
