export interface TankmanBattlefieldAssets {
  bg: HTMLImageElement | null;
  bricks: HTMLImageElement | null;
}

export interface TankmanBattlefieldMetrics {
  groundY: number;
  tankmanX: number;
  picoX: number;
  tankmanScale: number;
  picoScale: number;
  bgX: number;
  bgY: number;
  bgW: number;
  bgH: number;
}

export function drawTankmanBattlefieldBackground(
  ctx: CanvasRenderingContext2D,
  opts: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    assets: TankmanBattlefieldAssets;
  }
): TankmanBattlefieldMetrics {
  const { width: w, height: h, clockSec, beatBounce, assets } = opts;

  ctx.fillStyle = '#253138';
  ctx.fillRect(0, 0, w, h);

  // Aspect-cover draw preserving Franks Spirits + Bowling framing and centering the two painted spotlights
  const imgW = assets.bg?.naturalWidth || 3171;
  const imgH = assets.bg?.naturalHeight || 1975;
  const coverScale = Math.max(w / imgW, h / imgH) * 1.04;
  const bgW = imgW * coverScale;
  const bgH = imgH * coverScale;
  const bgX = (w - bgW) * 0.5;
  // Bias slightly upward so sky + sign + spotlights all frame cleanly
  const bgY = (h - bgH) * 0.56;

  if (assets.bg && assets.bg.complete && assets.bg.naturalWidth > 0) {
    ctx.drawImage(assets.bg, bgX, bgY, bgW, bgH);
  }

  // Subtle warm yellow glow pulse under the 3 Franks awning bulbs
  const pulse = 0.14 + 0.1 * beatBounce + 0.03 * Math.sin(clockSec * 4.2);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const bulbXs = [0.35, 0.495, 0.64];
  const bulbY = bgY + bgH * 0.46;
  const bulbR = Math.max(90, bgW * 0.13);
  for (const bxRatio of bulbXs) {
    const bx = bgX + bgW * bxRatio;
    const grad = ctx.createRadialGradient(bx, bulbY, 10, bx, bulbY + bulbR * 0.35, bulbR);
    grad.addColorStop(0, `rgba(250, 232, 110, ${pulse.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(250, 232, 110, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bx, bulbY + bulbR * 0.25, bulbR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Exact painted oval spotlight coordinates on bg_ae3d233b.png:
  // Left spotlight center ≈ (0.345, 0.755), Right spotlight center ≈ (0.635, 0.755)
  const groundY = bgY + bgH * 0.768;
  const tankmanX = bgX + bgW * 0.325;
  const picoX = bgX + bgW * 0.645;
  const charUnit = Math.max(0.46, Math.min(0.86, Math.min(w / 1450, h / 820)));

  return {
    groundY,
    tankmanX,
    picoX,
    tankmanScale: charUnit * 0.88,
    picoScale: charUnit * 0.9,
    bgX,
    bgY,
    bgW,
    bgH,
  };
}

export function drawTankmanBattlefieldForeground(
  ctx: CanvasRenderingContext2D,
  opts: {
    width: number;
    height: number;
    assets: TankmanBattlefieldAssets;
  }
): void {
  const { width: w, height: h, assets } = opts;
  if (!assets.bricks || !assets.bricks.complete || assets.bricks.naturalWidth === 0) return;
  const bw = assets.bricks.naturalWidth;
  const bh = assets.bricks.naturalHeight;
  const scale = Math.max(0.8, w / 920);
  const drawW = bw * scale;
  const drawH = bh * scale;
  const y = h - drawH * 0.72;
  for (let x = -drawW * 0.2; x < w + drawW; x += drawW * 0.96) {
    ctx.drawImage(assets.bricks, x, y, drawW, drawH);
  }
}
