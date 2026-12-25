import type { SpriteAtlas } from './types';

export interface MainStageErectAssets {
  bg: HTMLImageElement | null;
  crowdImg: HTMLImageElement | null;
  crowdAtlas: SpriteAtlas | null;
  server: HTMLImageElement | null;
  lights: HTMLImageElement | null;
  lightAbove: HTMLImageElement | null;
  brightLightSmall: HTMLImageElement | null;
  lightred: HTMLImageElement | null;
  lightgreen: HTMLImageElement | null;
  orangeLight: HTMLImageElement | null;
}

export interface MainStageErectMetrics {
  groundY: number;
  dadX: number;
  bfX: number;
  dadScale: number;
  bfScale: number;
}

const crowdFrameCache = new Map<string, HTMLCanvasElement>();

function getCrowdCachedFrame(
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
): HTMLCanvasElement {
  const key = `${x},${y},${w},${h}`;
  let cached = crowdFrameCache.get(key);
  if (!cached) {
    cached = document.createElement('canvas');
    cached.width = Math.max(1, Math.round(w));
    cached.height = Math.max(1, Math.round(h));
    const cctx = cached.getContext('2d');
    if (cctx) {
      cctx.drawImage(img, x, y, w, h, 0, 0, cached.width, cached.height);
    }
    crowdFrameCache.set(key, cached);
  }
  return cached;
}

export function clearMainStageErectCaches(): void {
  crowdFrameCache.clear();
}

export function getMainStageErectMetrics(width: number, height: number): MainStageErectMetrics {
  const charBase = Math.max(0.45, Math.min(0.92, Math.min(width / 1400, height / 820)));
  const groundY = height * 0.84;
  return {
    groundY,
    dadX: width * 0.28,
    bfX: width * 0.72,
    dadScale: charBase * 0.86,
    bfScale: charBase * 0.96,
  };
}

/**
 * Draws the official FNF Main Stage Erect environment using all 9 uploaded assets:
 *  - Dark theater wall backdrop + warm orange gradient horizon wash
 *  - Animated cheering crowd silhouette (8-frame Sparrow atlas)
 *  - Symmetrical mirrored curtain + wooden stage floor + footlights (bg.png)
 *  - Guitar cases & blinking server rack (server.png)
 *  - Overhead lighting truss with cables (lights.png)
 *  - Soft atmospheric glows (lightAbove, brightLightSmall, lightred, lightgreen)
 */
export function drawMainStageErectBackground(
  ctx: CanvasRenderingContext2D,
  params: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    assets: MainStageErectAssets;
  }
): MainStageErectMetrics {
  const { width: w, height: h, clockSec, beatBounce, assets } = params;
  const metrics = getMainStageErectMetrics(w, h);

  // 1. Deep backstage wall backdrop (fills upper void behind curtains & crowd)
  const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
  wallGrad.addColorStop(0, '#140c1f');
  wallGrad.addColorStop(0.55, '#251226');
  wallGrad.addColorStop(1, '#120816');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Warm orange horizon strip stretched smoothly across backstage
  if (assets.orangeLight && assets.orangeLight.complete && assets.orangeLight.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.28 + beatBounce * 0.08;
    ctx.drawImage(assets.orangeLight, 0, h * 0.26, w, h * 0.56);
    ctx.restore();
  }

  // 3. Soft backstage red & green spotlights (ambient erect mood)
  const sway = Math.sin(clockSec * 0.7) * w * 0.04;
  if (assets.lightred && assets.lightred.complete && assets.lightred.naturalWidth > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.55 + beatBounce * 0.16;
    const size = Math.max(w, h) * 0.72;
    ctx.drawImage(assets.lightred, w * 0.22 - size * 0.5 + sway, h * 0.38 - size * 0.5, size, size);
    ctx.restore();
  }
  if (assets.lightgreen && assets.lightgreen.complete && assets.lightgreen.naturalWidth > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.5 + beatBounce * 0.16;
    const size = Math.max(w, h) * 0.68;
    ctx.drawImage(assets.lightgreen, w * 0.78 - size * 0.5 - sway, h * 0.42 - size * 0.5, size, size);
    ctx.restore();
  }

  // 4. Cheering silhouette crowd between curtains (8-frame idle animation bouncing on beat)
  if (assets.crowdImg && assets.crowdAtlas && assets.crowdImg.complete && assets.crowdImg.naturalWidth > 0) {
    const frames = assets.crowdAtlas.animations['idle'] ?? Object.values(assets.crowdAtlas.animations)[0] ?? [];
    if (frames.length > 0) {
      const idx = Math.floor(clockSec * 12) % frames.length;
      const fr = frames[idx];
      const cached = getCrowdCachedFrame(assets.crowdImg, fr.x, fr.y, fr.width, fr.height);
      const drawW = Math.max(w * 0.86, 640);
      const scale = drawW / (fr.frameWidth || fr.width);
      const drawX = (w - drawW) * 0.5 + (fr.frameX ? -fr.frameX * scale : 0);
      const bounceY = beatBounce * 8;
      const drawH = fr.height * scale;
      const baseBottomY = h * 0.715 + bounceY;
      const drawY = baseBottomY - drawH + ((fr.frameHeight - fr.height + fr.frameY) * scale);
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.drawImage(cached, drawX, drawY, fr.width * scale, drawH);
      ctx.restore();
    }
  }

  // 5. Symmetrical mirrored stage curtains + wooden floor + glowing footlights (bg.png)
  if (assets.bg && assets.bg.complete && assets.bg.naturalWidth > 0) {
    const bgScale = Math.max((w * 0.54) / assets.bg.naturalWidth, (h * 1.02) / assets.bg.naturalHeight);
    const halfW = assets.bg.naturalWidth * bgScale;
    const drawH = assets.bg.naturalHeight * bgScale;
    const drawY = h - drawH + h * 0.025;
    const centerOverlap = halfW * 0.04;

    // Left half (original orientation: curtain on left, curved floor opening toward center)
    ctx.drawImage(assets.bg, w * 0.5 - halfW + centerOverlap, drawY, halfW, drawH);

    // Right half (mirrored horizontally for a seamless full theater stage!)
    ctx.save();
    ctx.translate(w * 0.5 + halfW - centerOverlap, drawY);
    ctx.scale(-1, 1);
    ctx.drawImage(assets.bg, 0, 0, halfW, drawH);
    ctx.restore();
  } else {
    // Clean stage fallback
    ctx.fillStyle = '#5c2128';
    ctx.fillRect(0, 0, w * 0.2, h * 0.75);
    ctx.fillRect(w * 0.8, 0, w * 0.2, h * 0.75);
    ctx.fillStyle = '#d48d68';
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
  }

  // 6. Server rack + guitar cases placed cleanly on the far left stage wing
  if (assets.server && assets.server.complete && assets.server.naturalWidth > 0) {
    const srvScale = Math.max(0.32, Math.min(0.62, Math.min(w / 2200, h / 1200)));
    const sw = assets.server.naturalWidth * srvScale;
    const sh = assets.server.naturalHeight * srvScale;
    const sx = Math.max(-sw * 0.08, w * 0.01);
    const sy = metrics.groundY - sh * 0.94;
    ctx.drawImage(assets.server, sx, sy, sw, sh);

    // Subtle pulsing LED accent on the server rack
    ctx.save();
    ctx.fillStyle = Math.sin(clockSec * 5) > 0 ? 'rgba(74, 222, 128, 0.75)' : 'rgba(239, 68, 68, 0.75)';
    ctx.beginPath();
    ctx.arc(sx + sw * 0.742, sy + sh * 0.21, Math.max(2, 4.5 * srvScale), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Overhead stage lighting truss (lights.png)
  if (assets.lights && assets.lights.complete && assets.lights.naturalWidth > 0) {
    const lw = Math.max(w * 1.06, 900);
    const lh = (assets.lights.naturalHeight / assets.lights.naturalWidth) * lw;
    ctx.drawImage(assets.lights, (w - lw) * 0.5, -lh * 0.06, lw, lh);
  }

  return metrics;
}

/**
 * Draws additive spotlight blooms above characters to match FNF's warm erect stage lighting.
 */
export function drawMainStageErectForeground(
  ctx: CanvasRenderingContext2D,
  params: {
    width: number;
    height: number;
    beatBounce: number;
    assets: MainStageErectAssets;
  }
): void {
  const { width: w, height: h, beatBounce, assets } = params;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  if (assets.lightAbove && assets.lightAbove.complete && assets.lightAbove.naturalWidth > 0) {
    const glowW = w * 0.44;
    const glowH = h * 0.58;
    ctx.globalAlpha = 0.16 + beatBounce * 0.08;
    ctx.drawImage(assets.lightAbove, w * 0.5 - glowW * 0.5, -glowH * 0.18, glowW, glowH);
  }

  if (assets.brightLightSmall && assets.brightLightSmall.complete && assets.brightLightSmall.naturalWidth > 0) {
    const smallSize = Math.min(w, h) * 0.28;
    ctx.globalAlpha = 0.14 + beatBounce * 0.09;
    ctx.drawImage(assets.brightLightSmall, w * 0.28 - smallSize * 0.5, h * 0.14, smallSize, smallSize);
    ctx.drawImage(assets.brightLightSmall, w * 0.72 - smallSize * 0.5, h * 0.14, smallSize, smallSize);
  }

  ctx.restore();
}
