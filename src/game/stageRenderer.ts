/**
 * Layered Philly Blammed Erect stage renderer using the user's real PNG assets:
 *   1. sky_90ee92a4.png (cropped inside solid starry moon sky)
 *   2. city_dfe1fc9e.png (distant skyline silhouette)
 *   3. win_dd3ece97.png (building window mask tinted dynamically on every beat)
 *   4. behindTrain_ae3b74d9.png (overpass pillar arches behind track)
 *   5. train_895c6bca.png (3-car commuter train streaking across overpass)
 *   6. street_221f8bc4.png (foreground rooftop concrete floor + power poles/wires)
 */

export const PHILLY_LIGHT_COLORS = [
  '#38bdf8', // cyan
  '#f472b6', // magenta
  '#4ade80', // lime
  '#facc15', // gold
  '#a78bfa', // violet
] as const;

export interface PhillyStageAssets {
  sky: HTMLImageElement | null;
  city: HTMLImageElement | null;
  win: HTMLImageElement | null;
  behindTrain: HTMLImageElement | null;
  train: HTMLImageElement | null;
  street: HTMLImageElement | null;
}

export interface StageDrawState {
  width: number;
  height: number;
  clockSec: number;
  beatBounce: number;
  lightIndex: number;
  lightAlpha: number;
  flashingLights?: boolean;
  trainProgress: number; // -1 inactive, 0..1 streaking across overpass
  assets: PhillyStageAssets;
}

// Cache tinted window masks per light color so we never composite pixel masks inside rAF
const tintedWinCache = new Map<string, HTMLCanvasElement>();

function getTintedWindowsCanvas(
  winImg: HTMLImageElement,
  color: string
): HTMLCanvasElement {
  const key = `${color}`;
  const existing = tintedWinCache.get(key);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = winImg.naturalWidth;
  c.height = winImg.naturalHeight;
  const cctx = c.getContext('2d');
  if (cctx) {
    cctx.drawImage(winImg, 0, 0);
    cctx.globalCompositeOperation = 'source-in';
    cctx.fillStyle = color;
    cctx.fillRect(0, 0, c.width, c.height);
    cctx.globalCompositeOperation = 'source-over';
  }
  tintedWinCache.set(key, c);
  return c;
}

export function clearStageCaches(): void {
  tintedWinCache.clear();
}

export interface PhillyStageMetrics {
  accentColor: string;
  streetX: number;
  streetY: number;
  streetW: number;
  streetH: number;
  groundY: number;
}

function isLoaded(img: HTMLImageElement | null): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

export function drawPhillyStage(
  ctx: CanvasRenderingContext2D,
  s: StageDrawState
): PhillyStageMetrics {
  const { width, height, lightIndex, lightAlpha, flashingLights = true, trainProgress, assets } = s;
  const accentColor = PHILLY_LIGHT_COLORS[lightIndex % PHILLY_LIGHT_COLORS.length];
  const effectiveLightAlpha = flashingLights ? lightAlpha : Math.min(0.45, lightAlpha * 0.55);

  // Deep twilight fallback fill
  ctx.fillStyle = '#201338';
  ctx.fillRect(0, 0, width, height);

  // 1. Real sky_07bb8171.png (1729x955; crop inside solid starry moon sky [34, 8, 1580, 492])
  if (isLoaded(assets.sky)) {
    const sx = 34;
    const sy = 8;
    const sw = 1580;
    const sh = 492;
    const skyH = height * 0.72;
    const skyScale = Math.max(width / sw, skyH / sh);
    const dw = sw * skyScale;
    const dh = sh * skyScale;
    const dx = (width - dw) * 0.5;
    const dy = -dh * 0.04;
    ctx.drawImage(assets.sky, sx, sy, sw, sh, dx, dy, dw, dh);
  } else {
    drawFallbackRooftopSky(ctx, width, height, s.clockSec);
  }

  // Soft twilight horizon backlight so the real black Philly skyline silhouette pops cleanly
  const horizonGlow = ctx.createLinearGradient(0, height * 0.24, 0, height * 0.72);
  horizonGlow.addColorStop(0, 'rgba(67, 36, 114, 0)');
  horizonGlow.addColorStop(0.55, 'rgba(116, 52, 148, 0.36)');
  horizonGlow.addColorStop(1, 'rgba(56, 189, 248, 0.14)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, height * 0.24, width, height * 0.48);

  // Soft horizon atmospheric pulse synced to Philly light color
  if (effectiveLightAlpha > 0.04) {
    ctx.save();
    const beatGlow = ctx.createLinearGradient(0, height * 0.22, 0, height * 0.70);
    beatGlow.addColorStop(0, 'rgba(0,0,0,0)');
    beatGlow.addColorStop(0.7, accentColor);
    beatGlow.addColorStop(1, accentColor);
    ctx.fillStyle = beatGlow;
    ctx.globalAlpha = effectiveLightAlpha * 0.22;
    ctx.fillRect(0, height * 0.22, width, height * 0.48);
    ctx.restore();
  }

  // Shared world framing for street + behindTrain (both are exact 2216x856 PNGs!)
  const stageNativeW = 2216;
  const stageNativeH = 856;
  const stageScale = Math.max(width / 1720, height / 760);
  const streetW = stageNativeW * stageScale;
  const streetH = stageNativeH * stageScale;
  const streetX = (width - streetW) * 0.5;
  const streetY = height - streetH * 0.94;
  // Characters stand on the concrete rooftop floor surface
  const groundY = streetY + streetH * 0.84;

  // 2. Real city_8bdd1791.png (2271x809) framed so the full jagged skyline sits clearly against the sky & moon
  const cityScale = Math.min(Math.max(width / 2150, height / 1280), 0.78);
  const cityW = 2271 * cityScale;
  const cityH = 809 * cityScale;
  const cityX = (width - cityW) * 0.5;
  const cityY = streetY + streetH * 0.76 - cityH;

  if (isLoaded(assets.city)) {
    ctx.drawImage(assets.city, cityX, cityY, cityW, cityH);
  } else {
    drawFallbackRooftopCity(ctx, width, streetY + streetH * 0.62, accentColor, effectiveLightAlpha);
  }

  // 3. Real win_dd3ece97.png (2119x414) tinted to current Philly beat light color!
  if (isLoaded(assets.win) && effectiveLightAlpha > 0.02) {
    const tintedWin = getTintedWindowsCanvas(assets.win, accentColor);
    const winW = cityW * (2119 / 2271) * 0.96;
    const winH = cityH * (414 / 809);
    const winX = cityX + (cityW - winW) * 0.5;
    const winY = cityY + cityH * 0.19;

    // Outer subtle bloom pass (cheap alpha, zero shadowBlur)
    ctx.save();
    ctx.globalAlpha = Math.min(1, effectiveLightAlpha * 0.34);
    ctx.drawImage(tintedWin, winX - 3, winY - 2, winW + 6, winH + 4);
    ctx.globalAlpha = Math.min(1, effectiveLightAlpha * 0.96);
    ctx.drawImage(tintedWin, winX, winY, winW, winH);
    ctx.restore();
  }

  // 4. Real behindTrain_ae3b74d9.png (2216x856 exact match with street)
  if (isLoaded(assets.behindTrain)) {
    ctx.drawImage(assets.behindTrain, streetX, streetY, streetW, streetH);
  } else {
    drawFallbackOverpass(ctx, width, streetY + streetH * 0.44);
  }

  // 5. Real train_895c6bca.png (4096x512, visible train body x=[39,3187], y=[0,356])
  if (trainProgress >= 0 && trainProgress <= 1 && isLoaded(assets.train)) {
    ctx.save();
    const srcX = 39;
    const srcY = 0;
    const srcW = 3148;
    const srcH = 356;
    const trainH = Math.max(92, streetH * 0.34);
    const trainW = trainH * (srcW / srcH);
    const trackCenterY = streetY + streetH * 0.39;
    const tx = width + trainW * 0.12 - trainProgress * (width + trainW * 1.45);
    ctx.translate(tx, trackCenterY - trainH * 0.5);
    ctx.drawImage(assets.train, srcX, srcY, srcW, srcH, 0, 0, trainW, trainH);
    ctx.restore();
  }

  // 6. Real street_221f8bc4.png (foreground rooftop concrete + power-line poles & wires!)
  if (isLoaded(assets.street)) {
    ctx.drawImage(assets.street, streetX, streetY, streetW, streetH);
  } else {
    drawFallbackRooftopStreet(ctx, width, height, groundY);
  }

  // Fill below bottom edge of street PNG if viewport is very tall
  if (streetY + streetH < height) {
    ctx.fillStyle = '#181427';
    ctx.fillRect(0, streetY + streetH - 2, width, height - (streetY + streetH) + 4);
  }

  // Soft top readability gradient (no hard dark bar edge)
  const topScrim = ctx.createLinearGradient(0, 0, 0, height * 0.16);
  topScrim.addColorStop(0, 'rgba(9, 8, 20, 0.30)');
  topScrim.addColorStop(1, 'rgba(9, 8, 20, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, width, height * 0.16);

  return { accentColor, streetX, streetY, streetW, streetH, groundY };
}

// ---------------------------------------------------------------------------
// Procedural Philly Rooftop Fallback Layers (when old PNGs are absent)
// ---------------------------------------------------------------------------

function drawFallbackRooftopSky(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  clockSec: number
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, height * 0.78);
  grad.addColorStop(0, '#120b28');
  grad.addColorStop(0.5, '#2b194f');
  grad.addColorStop(1, '#5d2d6b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Scattered twinkling stars (hash-based so zero diagonal banding)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  for (let i = 0; i < 46; i++) {
    const h1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const h2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const sx = (h1 - Math.floor(h1)) * width;
    const sy = (h2 - Math.floor(h2)) * (height * 0.44);
    const r = 1 + (i % 3) * 0.7;
    ctx.globalAlpha = 0.28 + 0.52 * Math.abs(Math.sin(clockSec * 1.3 + i * 1.7));
    ctx.fillRect(sx, sy, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;

  // Crescent moon framed cleanly in the open sky between left & right receptor arrows
  const moonX = width * 0.50;
  const moonY = height * 0.19;
  ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20133d';
  ctx.beginPath();
  ctx.arc(moonX - 11, moonY - 7, 29, 0, Math.PI * 2);
  ctx.fill();
}

function drawFallbackRooftopCity(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  accentColor: string,
  lightAlpha: number
): void {
  const towers = [
    { x: 0.00, w: 0.10, h: 175 },
    { x: 0.09, w: 0.08, h: 250 },
    { x: 0.16, w: 0.11, h: 205 },
    { x: 0.26, w: 0.09, h: 300 },
    { x: 0.34, w: 0.10, h: 220 },
    { x: 0.43, w: 0.12, h: 270 },
    { x: 0.54, w: 0.09, h: 315 },
    { x: 0.62, w: 0.10, h: 195 },
    { x: 0.71, w: 0.11, h: 280 },
    { x: 0.81, w: 0.09, h: 235 },
    { x: 0.89, w: 0.12, h: 185 },
  ];

  for (let i = 0; i < towers.length; i++) {
    const t = towers[i];
    const tx = t.x * width;
    const tw = t.w * width + 6;
    const ty = horizonY - t.h;
    ctx.fillStyle = i % 2 === 0 ? '#140f26' : '#1b1433';
    ctx.fillRect(tx, ty, tw, t.h + 160);

    // Beat-pulsing neon windows
    if (lightAlpha > 0.02) {
      ctx.save();
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = Math.min(0.88, lightAlpha * 0.76);
      const cols = Math.max(2, Math.floor((tw - 18) / 22));
      const rows = Math.max(2, Math.floor((t.h - 40) / 28));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (((i * 13 + r * 5 + c * 9) % 4) === 0) {
            ctx.fillRect(tx + 12 + c * 22, ty + 20 + r * 28, 10, 14);
          }
        }
      }
      ctx.restore();
    }
  }
}

function drawFallbackOverpass(
  ctx: CanvasRenderingContext2D,
  width: number,
  trackY: number
): void {
  const bridgeY = trackY + 95;
  ctx.fillStyle = '#1b162d';
  ctx.fillRect(-20, bridgeY, width + 40, 22);
  ctx.fillStyle = '#322852';
  ctx.fillRect(-20, bridgeY - 5, width + 40, 6);
  for (let x = 30; x < width + 80; x += Math.max(170, width * 0.16)) {
    ctx.fillStyle = '#140f22';
    ctx.fillRect(x, bridgeY + 20, 32, 160);
  }
}

function drawFallbackRooftopStreet(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number
): void {
  // Power poles and hanging wires
  const poleX1 = width * 0.12;
  const poleX2 = width * 0.88;
  ctx.strokeStyle = 'rgba(16, 12, 28, 0.78)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(poleX1, groundY - 235);
  ctx.quadraticCurveTo(width * 0.5, groundY - 190, poleX2, groundY - 235);
  ctx.moveTo(poleX1, groundY - 210);
  ctx.quadraticCurveTo(width * 0.5, groundY - 165, poleX2, groundY - 210);
  ctx.stroke();

  ctx.fillStyle = '#151022';
  ctx.fillRect(poleX1 - 6, groundY - 250, 12, 250);
  ctx.fillRect(poleX2 - 6, groundY - 250, 12, 250);

  // Rooftop ledge & concrete floor
  const ledgeY = groundY - 46;
  ctx.fillStyle = '#332946';
  ctx.fillRect(-20, ledgeY, width + 40, 22);
  ctx.fillStyle = '#4c3e66';
  ctx.fillRect(-20, ledgeY - 5, width + 40, 7);

  const floorGrad = ctx.createLinearGradient(0, ledgeY + 20, 0, height);
  floorGrad.addColorStop(0, '#231d33');
  floorGrad.addColorStop(0.55, '#191426');
  floorGrad.addColorStop(1, '#100c1a');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-20, ledgeY + 20, width + 40, height - ledgeY);
}
