/**
 * Philly Blazin' night street arena renderer (Weekend 1 Finale).
 * Layered stormy rain skyline, real uploaded Philly skyline & foreground street
 * when loaded, amber/violet streetlamp pools, fire-glow rim reacting to punches,
 * and rain streaks + puddle ripples (zero shadowBlur in 60Hz loop).
 */

import { drawPhillyRain, type PhillyStreetsAssets } from './phillyStreetsRenderer';

export interface BlazinStageDrawState {
  width: number;
  height: number;
  clockSec: number;
  beatBounce: number;
  impactFlash: number;
  lightningFlash: number;
  assets: PhillyStreetsAssets;
}

function isImgReady(img: HTMLImageElement | null): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

export function getBlazinStageMetrics(width: number, height: number) {
  const groundY = Math.round(height * 0.77);
  const fightCenterX = Math.round(width * 0.5);
  const fightScale = Math.max(0.58, Math.min(1.04, Math.min(width / 1280, height / 760) * 0.96));
  return { groundY, fightCenterX, fightScale };
}

export function drawBlazinStageBackground(
  ctx: CanvasRenderingContext2D,
  s: BlazinStageDrawState
): { groundY: number; fightCenterX: number; fightScale: number } {
  const { width, height, clockSec, beatBounce, impactFlash, lightningFlash, assets } = s;
  const m = getBlazinStageMetrics(width, height);
  const { groundY } = m;

  // 1. Stormy late-night amber/indigo Philly Blazin' sky
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.85);
  sky.addColorStop(0, '#0a0718');
  sky.addColorStop(0.38, '#1f1030');
  sky.addColorStop(0.72, '#4a1d32');
  sky.addColorStop(1, '#120a1c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Subtle horizon combat glow that pulses with beat & punch impacts
  const glowAmt = Math.min(1, 0.22 + beatBounce * 0.14 + impactFlash * 0.65);
  const horizonGlow = ctx.createRadialGradient(
    width * 0.5,
    groundY - 120,
    40,
    width * 0.5,
    groundY - 120,
    Math.max(width, height) * 0.58
  );
  horizonGlow.addColorStop(0, `rgba(251, 146, 60, ${(glowAmt * 0.42).toFixed(3)})`);
  horizonGlow.addColorStop(0.52, `rgba(168, 85, 247, ${(glowAmt * 0.22).toFixed(3)})`);
  horizonGlow.addColorStop(1, 'rgba(10, 7, 24, 0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, 0, width, height);

  if (lightningFlash > 0.01) {
    ctx.fillStyle = `rgba(224, 242, 254, ${(lightningFlash * 0.32).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height * 0.72);
  }

  // 2. Real Philly overcast skybox clouds tinted moody violet-orange
  if (isImgReady(assets.skybox)) {
    const skyScale = Math.max(width / 1700, (height * 0.54) / 717);
    const dw = 2521 * skyScale;
    const dh = 717 * skyScale;
    const drift = (clockSec * 18) % dw;
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.drawImage(assets.skybox, -drift, -height * 0.02, dw, dh);
    ctx.drawImage(assets.skybox, dw - drift, -height * 0.02, dw, dh);
    ctx.restore();
  }

  // 3. Real Philly Skyline silhouette
  if (isImgReady(assets.skyline)) {
    const sc = Math.max(width / 2050, height / 1180);
    const dw = 2704 * sc;
    const dh = 1089 * sc;
    const dx = (width - dw) * 0.5;
    const dy = groundY - dh * 0.78;
    ctx.save();
    ctx.globalAlpha = 0.74;
    ctx.drawImage(assets.skyline, dx, dy, dw, dh);
    ctx.restore();
  }

  // 4. Real Philly overpass lights & highway bridge behind the street alley
  const hwScale = Math.max(width / 1600, height / 960) * 0.96;
  const hwW = 1747 * hwScale;
  const hwH = 671 * hwScale;
  const hwX = (width - hwW) * 0.5;
  const hwY = groundY - hwH * 0.92;
  if (isImgReady(assets.highwayLights)) {
    const lW = hwW * 0.96;
    const lH = lW * (213 / 1096);
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.drawImage(assets.highwayLights, hwX + hwW * 0.02, hwY + hwH * 0.04, lW, lH);
    ctx.restore();
  }
  if (isImgReady(assets.highway)) {
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.drawImage(assets.highway, hwX, hwY, hwW, hwH);
    ctx.restore();
  }

  // 5. Real foreground graffiti alley wall + wet street asphalt
  if (isImgReady(assets.foreground)) {
    const fgScale = Math.max(width / 2480, height / 1380);
    const fgW = 2901 * fgScale;
    const fgH = 1299 * fgScale;
    const fgX = (width - fgW) * 0.5;
    const fgY = groundY - fgH * 0.74;
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.drawImage(assets.foreground, fgX, fgY, fgW, fgH);
    ctx.restore();
  } else {
    // Clean night alley fallback
    const asphalt = ctx.createLinearGradient(0, groundY - 8, 0, height);
    asphalt.addColorStop(0, '#1e1930');
    asphalt.addColorStop(0.5, '#131020');
    asphalt.addColorStop(1, '#090712');
    ctx.fillStyle = asphalt;
    ctx.fillRect(0, groundY - 8, width, height - groundY + 12);
  }

  // Darken street surface slightly so Pico Blazin' & Darnell Blazin' pop cleanly in front
  const contrastWash = ctx.createLinearGradient(0, height * 0.25, 0, height);
  contrastWash.addColorStop(0, 'rgba(10, 7, 24, 0.26)');
  contrastWash.addColorStop(0.62, 'rgba(18, 10, 28, 0.34)');
  contrastWash.addColorStop(1, 'rgba(9, 7, 18, 0.64)');
  ctx.fillStyle = contrastWash;
  ctx.fillRect(0, 0, width, height);

  // Subtle wet asphalt light reflection pools under the duelists
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const refGrad = ctx.createRadialGradient(
    width * 0.5,
    groundY + 12,
    24,
    width * 0.5,
    groundY + 12,
    Math.min(460, width * 0.38)
  );
  refGrad.addColorStop(0, `rgba(251, 146, 60, ${(0.18 + impactFlash * 0.26).toFixed(3)})`);
  refGrad.addColorStop(0.55, 'rgba(168, 85, 247, 0.08)');
  refGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = refGrad;
  ctx.fillRect(width * 0.1, groundY - 12, width * 0.8, height - groundY + 16);
  ctx.restore();

  // Rising distant fire embers along the edges
  ctx.fillStyle = 'rgba(251, 146, 60, 0.72)';
  for (let i = 0; i < 18; i++) {
    const seed = (i * 4999 + 131) % 10007;
    const nx = seed / 10007;
    const speed = 28 + (i % 5) * 14;
    const ey = groundY - (((clockSec * speed + (seed % 420)) % (height * 0.68)));
    const ex = nx * width + Math.sin(clockSec * 1.8 + i) * 18;
    const sz = 1.6 + (i % 3) * 1.1;
    ctx.globalAlpha = Math.max(0.15, (ey / groundY) * 0.55);
    ctx.beginPath();
    ctx.arc(ex, ey, sz, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Background heavy storm rain behind fighters
  drawPhillyRain(ctx, width, height, groundY, clockSec, false, 0.85);

  return m;
}
