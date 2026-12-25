/**
 * Philly Streets (Weekend 1 / 2Hot) layered parallax stage renderer.
 * Proper depth stacking, world-locked character anchors (zero sliding/clipping),
 * real measured highway curve for cars, grounded traffic light & streetlamp poles.
 */

import type { SpriteAtlas } from './types';

export interface PhillyStreetsAssets {
  skybox: HTMLImageElement | null;
  skyline: HTMLImageElement | null;
  foregroundCity: HTMLImageElement | null;
  construction: HTMLImageElement | null;
  smog: HTMLImageElement | null;
  highway: HTMLImageElement | null;
  highwayLights: HTMLImageElement | null;
  highwayLightsLightmap: HTMLImageElement | null;
  foreground: HTMLImageElement | null;
  puddle: HTMLImageElement | null;
  trafficImg: HTMLImageElement | null;
  trafficLightmap: HTMLImageElement | null;
  trafficAtlas: SpriteAtlas | null;
  carsImg: HTMLImageElement | null;
  carsAtlas: SpriteAtlas | null;
  mistBack: HTMLImageElement | null;
  mistMid: HTMLImageElement | null;
  mistFront: HTMLImageElement | null;
  paperImg: HTMLImageElement | null;
  paperAtlas: SpriteAtlas | null;
}

export type TrafficPhase = 'green' | 'yellow' | 'red';

export interface HighwayCar {
  id: number;
  variant: 0 | 1 | 2 | 3; // car1..car4
  lane: 0 | 1; // 0 = far street lane (right->left), 1 = near street lane (left->right)
  progress: number; // 0..1 across the visible street right by the traffic light
  speed: number;
  currentSpeed: number; // smoothly accelerates / brakes to 0 at yellow/red
  braking: boolean;
}

export interface FlyingSprayCan {
  active: boolean;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number; // 0..1
  shot: boolean;
  explodeTimer: number;
}

export interface BulletTracer {
  active: boolean;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
}

export interface PhillyStreetsDrawState {
  width: number;
  height: number;
  clockSec: number;
  beatBounce: number;
  cameraFocusX: number;
  trafficPhase: TrafficPhase;
  trafficAnimTime: number;
  stormIntensity?: number; // 0..1 Round 2 storm transformation for 2Hot (BF Mix)
  lightningFlash?: number; // 0..1 distant lightning illumination
  cars: HighwayCar[];
  sprayCan: FlyingSprayCan;
  assets: PhillyStreetsAssets;
}

export interface PhillyStreetsMetrics {
  groundY: number;
  darnellX: number;
  picoX: number;
  canStartX: number;
  canStartY: number;
  canTargetX: number;
  canTargetY: number;
}

const streetsFrameCache = new Map<string, HTMLCanvasElement>();

export function clearPhillyStreetsCaches(): void {
  streetsFrameCache.clear();
}

function isLoaded(img: HTMLImageElement | null): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

function getCachedSubImage(
  prefix: string,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
): HTMLCanvasElement {
  const key = `${prefix}:${x},${y},${w},${h}`;
  let c = streetsFrameCache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    const cctx = c.getContext('2d');
    if (cctx) {
      cctx.drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
    }
    streetsFrameCache.set(key, c);
  }
  return c;
}

/**
 * Curved street road right behind the foreground sidewalk & beside the traffic light pole!
 * Cars drive on THIS street intersection (NOT on the elevated highway bridge) and stop cleanly
 * at the traffic light stop line whenever the light turns YELLOW or RED.
 *   progress 0.0 = behind left brick wall edge (fgX + fgW * 0.44)
 *   progress 1.0 = past right edge of viewport (fgX + fgW * 1.12)
 */
export const STREET_STOP_LINE_LANE1 = 0.24; // left->right cars stop right before the traffic light pole
export const STREET_STOP_LINE_LANE0 = 0.56; // right->left cars stop on the right side of the traffic light

function sampleStreetCarPoint(
  t: number,
  lane: 0 | 1
): { nx: number; ny: number; angle: number; scale: number } {
  const clamped = Math.max(-0.18, Math.min(1.18, t));
  // Subtle perspective arch matching phillyForeground_8462309f.png curved sidewalk edge
  const nx = 0.42 + clamped * 0.68;
  const arch = Math.sin(Math.max(0, Math.min(1, clamped)) * Math.PI) * 0.018;
  const baseY = lane === 0 ? 0.505 : 0.535;
  const ny = baseY - arch + clamped * 0.032;
  const angle = (lane === 0 ? -0.02 : 0.02) + (clamped - 0.45) * 0.075;
  return {
    nx,
    ny,
    angle: Math.max(-0.08, Math.min(0.11, angle)),
    scale: lane === 0 ? 0.88 : 1.02,
  };
}

/**
 * Computes consistent foreground coordinates shared by stage props, Darnell, Pico/BF,
 * spray can arc, and bullets so nothing ever slides or clips during camera movement.
 */
export function getPhillyStreetsMetrics(
  width: number,
  height: number,
  cameraFocusX: number
): PhillyStreetsMetrics & { fgScale: number; fgW: number; fgH: number; fgX: number; fgY: number } {
  const pOff = cameraFocusX * 22;

  // Frame phillyForeground_8462309f.png (2901x1299) so the brick wall sits cleanly
  // in the lower half, revealing the full dusk sky, skyline, crane, overpass, and street intersection!
  const fgScale = Math.max(width / 2480, height / 1380);
  const fgW = 2901 * fgScale;
  const fgH = 1299 * fgScale;
  const fgX = (width - fgW) * 0.5 - pOff;
  const fgY = height - fgH * 0.96;

  // Asphalt street surface line comfortably above the bottom HUD health bar
  const groundY = fgY + fgH * 0.74;

  // Wide separation between Darnell (left) and Pico/BF (right) across the asphalt
  const darnellX = fgX + fgW * 0.21;
  const picoX = fgX + fgW * 0.77;

  return {
    fgScale,
    fgW,
    fgH,
    fgX,
    fgY,
    groundY,
    darnellX,
    picoX,
    canStartX: darnellX + fgW * 0.075,
    canStartY: groundY - 125 * fgScale * 1.4,
    canTargetX: fgX + fgW * 0.49,
    canTargetY: groundY - 220 * fgScale * 1.4,
  };
}

export function drawPhillyStreetsStage(
  ctx: CanvasRenderingContext2D,
  s: PhillyStreetsDrawState
): PhillyStreetsMetrics {
  const {
    width,
    height,
    clockSec,
    cameraFocusX,
    trafficPhase,
    trafficAnimTime,
    cars,
    assets,
  } = s;
  const storm = Math.max(0, Math.min(1, s.stormIntensity ?? 0));
  const lightning = Math.max(0, Math.min(1, s.lightningFlash ?? 0));
  const pOff = cameraFocusX * 22;
  const m = getPhillyStreetsMetrics(width, height, cameraFocusX);
  const { fgScale, fgW, fgH, fgX, fgY, groundY } = m;

  // 1. Warm dusk Philly sky gradient (shifts to intense crimson/amber storm in Round 2!)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.85);
  if (storm > 0.02) {
    skyGrad.addColorStop(0, lerpHex('#1c1934', '#2a0814', storm));
    skyGrad.addColorStop(0.42, lerpHex('#3a2c4f', '#6b1a2b', storm));
    skyGrad.addColorStop(0.75, lerpHex('#724756', '#c2410c', storm));
    skyGrad.addColorStop(1, lerpHex('#262133', '#230a12', storm));
  } else {
    skyGrad.addColorStop(0, '#1c1934');
    skyGrad.addColorStop(0.42, '#3a2c4f');
    skyGrad.addColorStop(0.75, '#724756');
    skyGrad.addColorStop(1, '#262133');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  if (lightning > 0.01) {
    ctx.fillStyle = `rgba(255, 240, 210, ${(lightning * 0.34).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height * 0.72);
  }

  // 2. Real phillySkybox_1fd63925.png (2521x717) drifting overcast storm clouds (source-over fast path)
  if (isLoaded(assets.skybox)) {
    const skyScale = Math.max(width / 1700, (height * 0.56) / 717);
    const dw = 2521 * skyScale;
    const dh = 717 * skyScale;
    const drift = (clockSec * 14) % dw;
    ctx.save();
    ctx.globalAlpha = storm > 0.1 ? 0.36 : 0.44;
    ctx.drawImage(assets.skybox, -drift - pOff * 0.12, -height * 0.01, dw, dh);
    ctx.drawImage(assets.skybox, dw - drift - pOff * 0.12, -height * 0.01, dw, dh);
    ctx.restore();
  }

  // 3. Real phillySkyline_b6364658.png (2704x1089) distant silhouette (or atmospheric fallback)
  if (isLoaded(assets.skyline)) {
    const scale = Math.max(width / 2050, height / 1180);
    const dw = 2704 * scale;
    const dh = 1089 * scale;
    const dx = (width - dw) * 0.5 - pOff * 0.22;
    const dy = fgY + fgH * 0.44 - dh * 0.72;
    ctx.save();
    ctx.globalAlpha = 0.90;
    ctx.drawImage(assets.skyline, dx, dy, dw, dh);
    ctx.restore();
  } else {
    drawFallbackSkyline(ctx, width, fgY + fgH * 0.42, pOff * 0.22, clockSec);
  }

  // 4. Real phillyForegroundCity_4ce69131.png (1031x614) midground blocks on left behind overpass
  if (isLoaded(assets.foregroundCity)) {
    const scale = Math.max(width / 1750, height / 1000) * 0.68;
    const dw = 1031 * scale;
    const dh = 614 * scale;
    ctx.drawImage(
      assets.foregroundCity,
      width * 0.02 - pOff * 0.34,
      fgY + fgH * 0.42 - dh * 0.85,
      dw,
      dh
    );
  }

  // 5. Real phillyConstruction_fa446cdf.png (508x782) crane building on right behind overpass
  if (isLoaded(assets.construction)) {
    const scale = Math.max(width / 1650, height / 980) * 0.62;
    const dw = 508 * scale;
    const dh = 782 * scale;
    ctx.drawImage(
      assets.construction,
      width * 0.69 - pOff * 0.40,
      fgY + fgH * 0.42 - dh * 0.88,
      dw,
      dh
    );
  }

  // 6. Real phillySmog / mistBack & mistMid atmospheric drifting haze (screen-blended)
  if (isLoaded(assets.smog)) {
    const smogScale = Math.max(width / 1900, height / 1080);
    const dw = 2761 * smogScale;
    const dh = 1125 * smogScale * 0.42;
    const drift = (clockSec * 18) % dw;
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.drawImage(assets.smog, -drift - pOff * 0.38, fgY - dh * 0.3, dw, dh);
    ctx.drawImage(assets.smog, dw - drift - pOff * 0.38, fgY - dh * 0.3, dw, dh);
    ctx.restore();
  }
  if (isLoaded(assets.mistBack)) {
    drawScrollingMist(ctx, assets.mistBack, width, fgY + fgH * 0.46, clockSec * 22, 0.24, pOff * 0.30);
  }
  if (isLoaded(assets.mistMid)) {
    drawScrollingMist(ctx, assets.mistMid, width, fgY + fgH * 0.56, clockSec * 36, 0.20, pOff * 0.42);
  }

  // 7. Curved concrete highway overpass framed cleanly behind the brick wall & sidewalk!
  const hwScale = Math.max(width / 1600, height / 960) * 0.96;
  const hwW = 1747 * hwScale;
  const hwH = 671 * hwScale;
  const hwX = (width - hwW) * 0.5 - pOff * 0.55;
  // Position overpass high enough that its pillars tuck neatly BEHIND the graffiti wall & curb
  const hwY = fgY + fgH * 0.36 - hwH * 0.72;

  // Draw phillyHighwayLights_8b2e036d.png (1096x213) seated directly onto the overpass deck edge FIRST (behind cars)
  if (isLoaded(assets.highwayLights)) {
    const lW = hwW * 0.96;
    const lH = lW * (213 / 1096);
    const lX = hwX + hwW * 0.02;
    const lY = hwY + hwH * 0.055;
    ctx.drawImage(assets.highwayLights, lX, lY, lW, lH);

    if (isLoaded(assets.highwayLightsLightmap)) {
      ctx.save();
      ctx.globalAlpha = 0.62 + 0.12 * Math.sin(clockSec * 1.8);
      ctx.drawImage(assets.highwayLightsLightmap, lX, lY, lW, lH);
      ctx.restore();
    }
  }

  // Draw empty overpass bridge deck & guardrail (NO cars on the bridge!)
  if (isLoaded(assets.highway)) {
    ctx.drawImage(assets.highway, hwX, hwY, hwW, hwH);
  } else {
    drawFallbackHighway(ctx, width, fgY + fgH * 0.40, pOff * 0.45, clockSec);
  }

  // 7b. Background street roadway right beside the traffic light pole (behind sidewalk & wall!)
  const roadTopY = fgY + fgH * 0.485;
  const roadBottomY = fgY + fgH * 0.62;
  const roadStartX = fgX + fgW * 0.46;
  ctx.fillStyle = '#181b25';
  ctx.fillRect(roadStartX, roadTopY, Math.max(width - roadStartX + 120, fgW * 0.62), roadBottomY - roadTopY);
  // Subtle dashed lane divider on the intersection road
  ctx.fillStyle = 'rgba(226, 232, 240, 0.20)';
  const dashY = fgY + fgH * 0.515;
  for (let x = roadStartX + 12; x < fgX + fgW + 120; x += 68 * fgScale) {
    ctx.fillRect(x, dashY, 34 * fgScale, 3.5 * fgScale);
  }

  // Subtle stop line painted on the street right next to the traffic light pole
  const stopX1 = fgX + fgW * (0.42 + (STREET_STOP_LINE_LANE1 + 0.045) * 0.68);
  ctx.fillStyle =
    trafficPhase === 'red'
      ? 'rgba(251, 113, 133, 0.55)'
      : trafficPhase === 'yellow'
      ? 'rgba(250, 204, 21, 0.55)'
      : 'rgba(226, 232, 240, 0.34)';
  ctx.fillRect(stopX1, roadTopY + 4, 5 * fgScale, roadBottomY - roadTopY - 8);

  // 7c. Philly Cars driving ON THE STREET right at the traffic light (stopping on YELLOW & RED!)
  if (isLoaded(assets.carsImg) && assets.carsAtlas) {
    const carNames = ['car10000', 'car20000', 'car30000', 'car40000'];
    const allCarFrames = Object.values(assets.carsAtlas.animations).flat();

    // Draw far lane (0) first, then near lane (1) for crisp depth layering
    for (let lane = 0; lane <= 1; lane++) {
      for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        if (car.lane !== lane) continue;
        const desired = carNames[car.variant % carNames.length];
        const frame = allCarFrames.find((f) => f.name === desired) ?? allCarFrames[0];
        if (!frame) continue;

        const pt = sampleStreetCarPoint(car.progress, car.lane);
        const carX = fgX + pt.nx * fgW;
        const carY = fgY + pt.ny * fgH;
        const carDrawW = frame.width * fgScale * 0.36 * pt.scale;
        const carDrawH = frame.height * fgScale * 0.36 * pt.scale;
        const cached = getCachedSubImage('car', assets.carsImg, frame.x, frame.y, frame.width, frame.height);

        ctx.save();
        ctx.translate(carX, carY);
        ctx.rotate(pt.angle);
        if (car.lane === 0) {
          ctx.scale(-1, 1);
        }

        // Ground contact shadow on the wet street
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.beginPath();
        ctx.ellipse(0, 2, carDrawW * 0.46, 10 * fgScale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.drawImage(cached, -carDrawW * 0.5, -carDrawH * 0.88, carDrawW, carDrawH);

        // Warm front headlights
        ctx.fillStyle = 'rgba(255, 244, 179, 0.22)';
        ctx.beginPath();
        ctx.moveTo(carDrawW * 0.42, -carDrawH * 0.34);
        ctx.lineTo(carDrawW * 1.15, -carDrawH * 0.58);
        ctx.lineTo(carDrawW * 1.15, -carDrawH * 0.04);
        ctx.closePath();
        ctx.fill();

        // Crisp red brake lights when slowing down or stopped at YELLOW / RED!
        if (car.braking || car.currentSpeed < 0.04) {
          ctx.fillStyle = 'rgba(255, 62, 85, 0.86)';
          ctx.beginPath();
          ctx.ellipse(-carDrawW * 0.45, -carDrawH * 0.34, 10 * fgScale, 7 * fgScale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 45, 70, 0.28)';
          ctx.beginPath();
          ctx.ellipse(-carDrawW * 0.52, -carDrawH * 0.34, 24 * fgScale, 14 * fgScale, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  } else {
    // Clean procedural fallback cars on the street if sheet ever fails to load
    for (let i = 0; i < cars.length; i++) {
      const car = cars[i];
      const pt = sampleStreetCarPoint(car.progress, car.lane);
      const carX = fgX + pt.nx * fgW;
      const carY = fgY + pt.ny * fgH;
      const cw = 124 * fgScale * pt.scale;
      const ch = 48 * fgScale * pt.scale;
      ctx.save();
      ctx.translate(carX, carY);
      ctx.rotate(pt.angle);
      if (car.lane === 0) ctx.scale(-1, 1);
      ctx.fillStyle = car.variant % 2 === 0 ? '#3b82f6' : '#ef4444';
      ctx.beginPath();
      ctx.roundRect(-cw * 0.5, -ch, cw, ch * 0.78, 8 * fgScale);
      ctx.fill();
      if (car.braking || car.currentSpeed < 0.04) {
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(-cw * 0.52, -ch * 0.65, 8 * fgScale, 12 * fgScale);
      }
      ctx.restore();
    }
  }

  // 8. Traffic light planted solidly on the curved sidewalk corner beside the stopping street cars!
  if (isLoaded(assets.trafficImg) && assets.trafficAtlas) {
    const g2r = assets.trafficAtlas.animations['greentored'] ?? [];
    const r2g = assets.trafficAtlas.animations['redtogreen'] ?? [];
    let frame = g2r[0] ?? r2g[0];
    if (g2r.length > 0 && r2g.length > 0) {
      if (trafficPhase === 'green') {
        // Transition red -> green at 24fps, then hold bright green frame
        const idx = Math.floor(trafficAnimTime * 24);
        frame = idx < r2g.length ? r2g[idx] : g2r[0];
      } else if (trafficPhase === 'yellow') {
        // Transition green -> yellow (frames 0..22), then hold steady bright yellow frame 22
        const idx = Math.min(22, Math.floor(trafficAnimTime * 24));
        frame = g2r[Math.min(g2r.length - 1, idx)];
      } else {
        // Transition yellow -> red (frames 34..56), then hold steady bright red frame 56
        const idx = Math.min(g2r.length - 1, 34 + Math.floor(trafficAnimTime * 24));
        frame = g2r[idx];
      }
    }
    if (frame) {
      const trScale = fgScale * 0.90;
      const trW = frame.width * trScale;
      const trH = frame.height * trScale;
      const trX = fgX + fgW * 0.59;
      const trY = fgY + fgH * 0.60 - trH * 0.94;

      const cached = getCachedSubImage(
        'traffic',
        assets.trafficImg,
        frame.x,
        frame.y,
        frame.width,
        frame.height
      );
      ctx.drawImage(cached, trX, trY, trW, trH);

      // Phase-matched lamp glow halo (green / yellow-amber / red)
      const lampX =
        trafficPhase === 'red'
          ? trX + trW * 0.08
          : trafficPhase === 'yellow'
          ? trX + trW * 0.16
          : trX + trW * 0.25;
      const lampY = trY + trH * 0.15;
      const glowCol =
        trafficPhase === 'red'
          ? 'rgba(244, 63, 94, 0.34)'
          : trafficPhase === 'yellow'
          ? 'rgba(250, 204, 21, 0.36)'
          : 'rgba(74, 222, 128, 0.30)';
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.arc(lampX, lampY, 46 * trScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    drawFallbackTrafficLight(ctx, fgX + fgW * 0.60, fgY + fgH * 0.58, fgScale, trafficPhase);
  }

  // 9. Real phillyForeground_8462309f.png (graffiti wall, chainlink fence, sidewalk, asphalt)
  // Drawn OVER highway pillars, car tires, and traffic pole base so NOTHING clips through the curb!
  if (isLoaded(assets.foreground)) {
    ctx.drawImage(assets.foreground, fgX, fgY, fgW, fgH);
  } else {
    drawFallbackStreetsForeground(ctx, width, height, fgX, fgW, fgY, fgH, groundY);
  }

  // Seamless asphalt extension below bottom edge on ultra-tall viewports
  if (fgY + fgH < height) {
    ctx.fillStyle = '#24272a';
    ctx.fillRect(0, fgY + fgH - 2, width, height - (fgY + fgH) + 4);
  }

  // 10. Real puddle_91fef4d3.png anchored tightly inside fg world space right on the asphalt
  if (isLoaded(assets.puddle)) {
    const pudW = fgW * 0.54;
    const pudH = pudW * (272 / 2044);
    const pudX = fgX + (fgW - pudW) * 0.5;
    const pudY = groundY - pudH * 0.35;
    ctx.save();
    ctx.globalAlpha = 0.58;
    ctx.drawImage(assets.puddle, pudX, pudY, pudW, pudH);
    ctx.restore();
  } else {
    drawFallbackPuddle(ctx, fgX + fgW * 0.5, groundY + 10, fgW * 0.46, 36 * fgScale, trafficPhase, clockSec);
  }

  // 11. Real mistFront low fog & blowing newspaper drifting across the wet rainy street
  if (isLoaded(assets.mistFront)) {
    drawScrollingMist(ctx, assets.mistFront, width, groundY + 120, clockSec * 52, 0.16 + storm * 0.10, pOff * 0.7);
  }
  if (isLoaded(assets.paperImg) && assets.paperAtlas) {
    drawBlowingPaper(ctx, assets.paperImg, assets.paperAtlas, width, groundY, clockSec, fgScale);
  }

  // 12. Atmospheric Philly rain streaks + asphalt/puddle splash ripples (background pass behind characters)
  drawPhillyRain(ctx, width, height, groundY, clockSec, false, storm);

  // Soft top readability gradient (no hard dark bar edge!)
  const topScrim = ctx.createLinearGradient(0, 0, 0, height * 0.16);
  topScrim.addColorStop(0, 'rgba(9, 8, 20, 0.36)');
  topScrim.addColorStop(1, 'rgba(9, 8, 20, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, width, height * 0.16);

  return {
    groundY: m.groundY,
    darnellX: m.darnellX,
    picoX: m.picoX,
    canStartX: m.canStartX,
    canStartY: m.canStartY,
    canTargetX: m.canTargetX,
    canTargetY: m.canTargetY,
  };
}

export function drawFlyingSprayCan(
  ctx: CanvasRenderingContext2D,
  can: FlyingSprayCan,
  height: number
): void {
  if (!can.active) return;

  const t = Math.max(0, Math.min(1, can.progress));
  const x = can.startX + (can.targetX - can.startX) * t;
  const y =
    can.startY +
    (can.targetY - can.startY) * t -
    Math.sin(t * Math.PI) * (height * 0.30);

  if (can.shot && can.explodeTimer > 0) {
    // Crisp comic spark burst when Pico blasts the spray can!
    const p = 1 - can.explodeTimer / 0.45;
    const r = 22 + p * 92;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = Math.max(0, 1 - p);

    // Expanding shock ring
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(2, 8 * (1 - p));
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.stroke();

    // Jagged blast star
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + p * 0.6;
      ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#fb923c';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.18) * r * 0.36, Math.sin(a - 0.18) * r * 0.36);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a + 0.18) * r * 0.36, Math.sin(a + 0.18) * r * 0.36);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * Math.PI * 5.2);

  // Red/silver spray paint can with comic ink outline
  ctx.fillStyle = '#090814';
  ctx.beginPath();
  ctx.roundRect(-14, -22, 28, 44, 6);
  ctx.fill();

  ctx.fillStyle = '#e11d48';
  ctx.fillRect(-10, -14, 20, 28);

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-10, -19, 20, 7);
  ctx.fillRect(-10, 13, 20, 6);

  // Flame spark on lit nozzle
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, -24, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -24, 9 + Math.sin(t * 24) * 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawBulletTracer(
  ctx: CanvasRenderingContext2D,
  tracer: BulletTracer
): void {
  if (!tracer.active || tracer.life >= tracer.maxLife) return;
  const t = 1 - tracer.life / tracer.maxLife;
  ctx.save();
  ctx.lineCap = 'round';

  // Outer cyan energy streak
  ctx.globalAlpha = t * 0.65;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 14 * t;
  ctx.beginPath();
  ctx.moveTo(tracer.x1, tracer.y1);
  ctx.lineTo(tracer.x2, tracer.y2);
  ctx.stroke();

  // Inner bright white-gold bullet core
  ctx.globalAlpha = t;
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 5 * t;
  ctx.beginPath();
  ctx.moveTo(tracer.x1, tracer.y1);
  ctx.lineTo(tracer.x2, tracer.y2);
  ctx.stroke();

  // Bright muzzle spark flash at Pico's gun barrel
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(tracer.x1, tracer.y1, 22 * t, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Atmospheric Rain & Procedural Fallbacks (used only when old PNGs are absent)
// ---------------------------------------------------------------------------

function drawScrollingMist(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  viewW: number,
  bottomY: number,
  scrollX: number,
  alpha: number,
  parallaxX: number
): void {
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const drawW = Math.max(viewW * 0.95, 1100);
  const drawH = drawW * aspect * 0.55;
  const offset = (((scrollX + parallaxX) % drawW) + drawW) % drawW;
  const y = bottomY - drawH;
  ctx.save();
  ctx.globalAlpha = alpha * 0.52;
  ctx.drawImage(img, -offset, y, drawW + 2, drawH);
  if (-offset + drawW < viewW) {
    ctx.drawImage(img, drawW - offset, y, drawW + 2, drawH);
  }
  ctx.restore();
}

function drawBlowingPaper(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  atlas: SpriteAtlas,
  viewW: number,
  groundY: number,
  clockSec: number,
  fgScale: number
): void {
  const frames = atlas.animations['Paper Blowing instance 1'];
  if (!frames || frames.length === 0) return;
  const cycleSec = 7.5;
  const localT = clockSec % cycleSec;
  if (localT > 2.2) return;
  const progress = localT / 2.2;
  const idx = Math.min(frames.length - 1, Math.floor(progress * frames.length));
  const f = frames[idx];
  const cached = getCachedSubImage('paper', img, f.x, f.y, f.width, f.height);
  const scale = fgScale * 0.58;
  const px = -140 + progress * (viewW + 280);
  const py = groundY - 120 * scale - Math.sin(progress * Math.PI * 2.2) * 55 * scale;
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.drawImage(cached, px, py, f.width * scale, f.height * scale);
  ctx.restore();
}

const RAIN_BG_COUNT = 110;
const RAIN_FG_COUNT = 48;
const RIPPLE_COUNT = 22;

/**
 * Deterministic zero-allocation Philly rain streaks and puddle splash ripples.
 * Call with foreground=false behind characters and foreground=true in front.
 */
export function drawPhillyRain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  clockSec: number,
  foreground = false,
  stormIntensity = 0
): void {
  const storm = Math.max(0, Math.min(1, stormIntensity));
  const count = Math.round((foreground ? RAIN_FG_COUNT : RAIN_BG_COUNT) * (1 + storm * 0.55));
  const speedBase = (foreground ? 1280 : 940) * (1 + storm * 0.32);
  const slantX = (foreground ? -210 : -150) * (1 + storm * 0.48);
  const lenBase = (foreground ? 52 : 34) * (1 + storm * 0.25);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle =
    storm > 0.25
      ? foreground
        ? 'rgba(255, 200, 185, 0.38)'
        : 'rgba(255, 185, 175, 0.26)'
      : foreground
      ? 'rgba(186, 224, 255, 0.34)'
      : 'rgba(154, 198, 240, 0.24)';
  ctx.lineWidth = foreground ? 1.8 : 1.2;
  ctx.beginPath();

  const spanW = width + 280;
  const spanH = height + 120;
  for (let i = 0; i < count; i++) {
    const seed = (i * 9301 + (foreground ? 49297 : 12347)) % 233280;
    const r1 = seed / 233280;
    const r2 = ((seed * 7 + 1931) % 233280) / 233280;
    const r3 = ((seed * 13 + 7919) % 233280) / 233280;

    const speed = speedBase * (0.78 + r3 * 0.48);
    const t = (clockSec * speed + r2 * spanH) % spanH;
    const y = t - 60;
    const xBase = r1 * spanW - 100;
    const x = ((xBase + (t / spanH) * slantX) % spanW + spanW) % spanW - 100;
    const len = lenBase * (0.75 + r3 * 0.55);
    const dx = len * (slantX / spanH) * 0.9;

    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y + len);
  }
  ctx.stroke();

  // Animated raindrop ripple rings hitting the wet asphalt / puddle on the background pass
  if (!foreground) {
    ctx.lineWidth = 1.4;
    for (let i = 0; i < RIPPLE_COUNT; i++) {
      const seed = (i * 6311 + 8713) % 100003;
      const rx = ((seed / 100003) * 0.92 + 0.04) * width;
      const rowOffset = ((seed * 3) % 1000) / 1000;
      const ry = groundY - 8 + rowOffset * Math.max(24, height - groundY - 26);
      const period = 0.65 + (i % 5) * 0.14;
      const phase = ((clockSec + rowOffset * period * 3.1) % period) / period;
      const radX = 4 + phase * 22;
      const radY = radX * 0.28;

      ctx.strokeStyle = `rgba(186, 226, 255, ${((1 - phase) * 0.36).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(rx, ry, radX, radY, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawFallbackSkyline(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  parallaxX: number,
  clockSec: number
): void {
  // Distant building silhouettes
  const buildings = [
    { x: -0.02, w: 0.09, h: 190 },
    { x: 0.06, w: 0.08, h: 260 },
    { x: 0.13, w: 0.11, h: 170 },
    { x: 0.22, w: 0.09, h: 310 },
    { x: 0.30, w: 0.10, h: 225 },
    { x: 0.39, w: 0.08, h: 345 },
    { x: 0.46, w: 0.12, h: 205 },
    { x: 0.56, w: 0.09, h: 295 },
    { x: 0.64, w: 0.08, h: 240 },
    { x: 0.71, w: 0.10, h: 320 },
    { x: 0.80, w: 0.11, h: 195 },
    { x: 0.89, w: 0.13, h: 265 },
  ];

  // Soft rain clouds in dusk sky
  ctx.fillStyle = 'rgba(20, 22, 42, 0.38)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 420 - clockSec * 14 - parallaxX * 0.4) % (width + 460) + (width + 460)) % (width + 460) - 230;
    ctx.beginPath();
    ctx.ellipse(cx, 72 + (i % 2) * 34, 190, 44, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    const bx = b.x * width - parallaxX;
    const bw = b.w * width + 6;
    const bh = b.h;
    const by = horizonY - bh;

    ctx.fillStyle = i % 2 === 0 ? '#181529' : '#1f1b34';
    ctx.fillRect(bx, by, bw, bh + 90);

    // Subtle warm lit windows
    ctx.fillStyle = i % 3 === 0 ? 'rgba(251, 191, 36, 0.34)' : 'rgba(147, 197, 253, 0.25)';
    const cols = Math.max(2, Math.floor((bw - 18) / 22));
    const rows = Math.max(2, Math.floor((bh - 32) / 26));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (((i * 17 + r * 7 + c * 11) % 5) < 2) {
          ctx.fillRect(bx + 12 + c * 22, by + 18 + r * 26, 9, 13);
        }
      }
    }
  }
}

function drawFallbackHighway(
  ctx: CanvasRenderingContext2D,
  width: number,
  deckBaseY: number,
  parallaxX: number,
  clockSec: number
): void {
  const deckY = deckBaseY - 82;
  // Support pillars
  ctx.fillStyle = '#201e30';
  for (let i = 0; i < 6; i++) {
    const px = i * (width * 0.20) - (parallaxX % (width * 0.20));
    ctx.fillRect(px + 28, deckY + 26, 36, 220);
  }
  // Concrete overpass deck
  ctx.fillStyle = '#2d293e';
  ctx.fillRect(-40, deckY, width + 80, 32);
  ctx.fillStyle = '#47425d';
  ctx.fillRect(-40, deckY - 6, width + 80, 8);
  ctx.fillStyle = '#181524';
  ctx.fillRect(-40, deckY + 30, width + 80, 10);

  // Warm streetlamps along the overpass
  for (let i = 0; i < 6; i++) {
    const lx = i * (width * 0.19) + 46 - parallaxX * 0.6;
    ctx.fillStyle = '#1b1829';
    ctx.fillRect(lx, deckY - 78, 5, 76);
    ctx.fillRect(lx, deckY - 80, 20, 4);
    ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
    ctx.beginPath();
    ctx.arc(lx + 18, deckY - 74, 24 + Math.sin(clockSec * 2 + i) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(lx + 18, deckY - 74, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFallbackTrafficLight(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  phase: TrafficPhase
): void {
  const s = Math.max(0.55, scale * 1.15);
  ctx.save();
  ctx.translate(x, baseY);
  ctx.fillStyle = '#181926';
  ctx.fillRect(-5 * s, -230 * s, 10 * s, 230 * s);
  ctx.fillStyle = '#1e2030';
  ctx.beginPath();
  ctx.roundRect(-20 * s, -278 * s, 40 * s, 82 * s, 8 * s);
  ctx.fill();
  ctx.strokeStyle = '#090814';
  ctx.lineWidth = 3 * s;
  ctx.stroke();

  const redColor = phase === 'red' ? '#fb7185' : '#451a24';
  const amberColor = phase === 'yellow' ? '#facc15' : '#423819';
  const greenColor = phase === 'green' ? '#4ade80' : '#143326';
  [
    { y: -258, c: redColor, glow: phase === 'red' ? 'rgba(244, 63, 94, 0.32)' : null },
    { y: -237, c: amberColor, glow: phase === 'yellow' ? 'rgba(250, 204, 21, 0.34)' : null },
    { y: -216, c: greenColor, glow: phase === 'green' ? 'rgba(74, 222, 128, 0.30)' : null },
  ].forEach((lamp) => {
    if (lamp.glow) {
      ctx.fillStyle = lamp.glow;
      ctx.beginPath();
      ctx.arc(0, lamp.y * s, 28 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = lamp.c;
    ctx.beginPath();
    ctx.arc(0, lamp.y * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawFallbackStreetsForeground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  fgX: number,
  fgW: number,
  _fgY: number,
  _fgH: number,
  groundY: number
): void {
  const wallTopY = groundY - 210;
  // Brick alley wall behind Darnell & left side
  ctx.fillStyle = '#3b2434';
  ctx.fillRect(-40, wallTopY, width * 0.56 + 40, 155);
  ctx.fillStyle = '#291724';
  for (let row = 0; row < 6; row++) {
    const by = wallTopY + row * 25;
    ctx.fillRect(-40, by, width * 0.56 + 40, 2);
    const offset = row % 2 === 0 ? 0 : 28;
    for (let x = -40 + offset; x < width * 0.56; x += 56) {
      ctx.fillRect(x, by, 2, 25);
    }
  }
  // Wall cap & stylized graffiti splash
  ctx.fillStyle = '#4c465e';
  ctx.fillRect(-40, wallTopY - 12, width * 0.56 + 44, 14);
  ctx.fillStyle = 'rgba(244, 114, 182, 0.34)';
  ctx.beginPath();
  ctx.ellipse(width * 0.24, wallTopY + 72, 92, 34, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.beginPath();
  ctx.ellipse(width * 0.32, wallTopY + 84, 70, 26, 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Chainlink fence posts on right side
  const fenceStartX = width * 0.55;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = fenceStartX; x < width + 60; x += 22) {
    ctx.moveTo(x, wallTopY + 12);
    ctx.lineTo(x + 48, groundY - 56);
    ctx.moveTo(x + 48, wallTopY + 12);
    ctx.lineTo(x, groundY - 56);
  }
  ctx.stroke();
  ctx.fillStyle = '#2c2f3f';
  ctx.fillRect(fenceStartX, wallTopY + 10, width - fenceStartX + 40, 6);
  for (let x = fenceStartX; x < width + 40; x += Math.max(120, fgW * 0.12)) {
    ctx.fillRect(x, wallTopY + 8, 7, groundY - wallTopY - 62);
  }

  // Sidewalk curb
  ctx.fillStyle = '#474659';
  ctx.fillRect(-40, groundY - 56, width + 80, 42);
  ctx.fillStyle = '#2e2d3b';
  ctx.fillRect(-40, groundY - 14, width + 80, 12);

  // Wet asphalt street
  const asphaltGrad = ctx.createLinearGradient(0, groundY - 4, 0, height);
  asphaltGrad.addColorStop(0, '#222634');
  asphaltGrad.addColorStop(0.5, '#191d2b');
  asphaltGrad.addColorStop(1, '#111420');
  ctx.fillStyle = asphaltGrad;
  ctx.fillRect(-40, groundY - 4, width + 80, height - groundY + 10);

  // Subtle street dashed line
  ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
  for (let x = fgX - 200; x < width + 200; x += 150) {
    ctx.fillRect(x, groundY + (height - groundY) * 0.42, 74, 6);
  }
}

function drawFallbackPuddle(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  puddleW: number,
  puddleH: number,
  trafficPhase: TrafficPhase,
  clockSec: number
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(116, 168, 224, 0.24)';
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, puddleW * 0.46, Math.max(14, puddleH), 0, 0, Math.PI * 2);
  ctx.fill();
  const alpha = (0.14 + Math.sin(clockSec * 3) * 0.03).toFixed(3);
  ctx.fillStyle =
    trafficPhase === 'red'
      ? `rgba(244, 63, 94, ${alpha})`
      : trafficPhase === 'yellow'
      ? `rgba(250, 204, 21, ${alpha})`
      : `rgba(74, 222, 128, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(centerX + puddleW * 0.16, centerY, puddleW * 0.18, Math.max(8, puddleH * 0.65), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function lerpHex(a: string, b: string, t: number): string {
  const ar = parseInt(a.slice(1, 3), 16);
  const ag = parseInt(a.slice(3, 5), 16);
  const ab = parseInt(a.slice(5, 7), 16);
  const br = parseInt(b.slice(1, 3), 16);
  const bg = parseInt(b.slice(3, 5), 16);
  const bb = parseInt(b.slice(5, 7), 16);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r},${g},${bl})`;
}

