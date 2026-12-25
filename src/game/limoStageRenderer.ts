/**
 * Layered parallax renderer for the Sunset Limo stage (M.I.L.F Pico).
 * Uses all uploaded stage assets:
 *   - limoSunset_e538343f.png (cropped above white band at y=986)
 *   - shooting_star_2adac42b.png + shooting_star_454bb365.xml (screen blend)
 *   - mistBack_40b21211.png (slow dusk mist, screen blend)
 *   - bgLimo_fa79f3cb.png + bgLimo_da9c6eca.xml (background speeding limo)
 *   - mistMid_ef17a79e.png (mid-speed dusk mist, screen blend)
 *   - limoDrive_8d1b8091.png + limoDrive_4ed8de92.xml (foreground hero limo roof)
 *   - mistFront_481b4229.png (subtle foreground speed mist, screen blend)
 */

import type { AtlasFrame, SpriteAtlas } from './types';

export interface LimoStageImages {
  sunset: HTMLImageElement | null;
  mistBack: HTMLImageElement | null;
  mistMid: HTMLImageElement | null;
  mistFront: HTMLImageElement | null;
  shootingStarImg: HTMLImageElement | null;
  bgLimoImg: HTMLImageElement | null;
  limoDriveImg: HTMLImageElement | null;
}

export interface LimoStageAtlases {
  shootingStar: SpriteAtlas | null;
  bgLimo: SpriteAtlas | null;
  limoDrive: SpriteAtlas | null;
}

export interface LimoStageMetrics {
  groundY: number;
  momX: number;
  picoX: number;
  momScale: number;
  picoScale: number;
  limoDrawX: number;
  limoDrawY: number;
  limoScale: number;
}

// Source crop height of limoSunset_e538343f.png (below y=987 is solid white)
const SUNSET_SRC_W = 2091;
const SUNSET_SRC_H = 986;

// Limo drive roof top Y measured inside limoDrive_8d1b8091.png (frame 0..3: 2052x654)
const LIMO_ROOF_TOP_Y = 6;

export class LimoStageState {
  public elapsedSec = 0;
  public mistBackX = 0;
  public mistMidX = 0;
  public mistFrontX = 0;
  public bgLimoScroll = 0;
  public starActive = false;
  public starTime = 0;
  public starCooldown = 2.6;
  public starStartXFrac = 0.62;
  public starStartYFrac = 0.08;
  public frameCache = new Map<string, HTMLCanvasElement>();

  public update(dt: number): void {
    this.elapsedSec += dt;
    this.mistBackX -= dt * 36;
    this.mistMidX -= dt * 92;
    this.mistFrontX -= dt * 210;
    this.bgLimoScroll = (this.bgLimoScroll + dt * 240) % 2800;

    if (this.starActive) {
      this.starTime += dt;
      if (this.starTime >= 29 / 24 + 0.15) {
        this.starActive = false;
        this.starCooldown = 4.5 + ((this.elapsedSec * 7.3) % 4.5);
      }
    } else {
      this.starCooldown -= dt;
      if (this.starCooldown <= 0) {
        this.starActive = true;
        this.starTime = 0;
        this.starStartXFrac = 0.48 + ((this.elapsedSec * 0.37) % 0.34);
        this.starStartYFrac = 0.05 + ((this.elapsedSec * 0.21) % 0.14);
      }
    }
  }

  public clearCache(): void {
    this.frameCache.clear();
  }
}

export function getLimoStageMetrics(
  viewW: number,
  viewH: number,
  isMenu = false
): LimoStageMetrics {
  const stageScale = Math.max(0.72, Math.min(1.22, Math.min(viewW / 1280, viewH / 720)));
  // Keep roof line comfortably above the bottom health bar & stats strip
  const groundY = Math.round(viewH - Math.max(122, viewH * 0.185));
  const limoScale = Math.max(0.62, Math.min(0.95, Math.max(viewW / 1600, stageScale * 0.78)));

  const centerSpread = Math.min(viewW * 0.25, 300 * stageScale);
  const momX = Math.round(viewW * 0.49 - centerSpread);
  const picoX = Math.round(viewW * 0.49 + centerSpread);

  // In Song Select, show the devil driver window to the left of Mom.
  // In gameplay, slide the limo left so the flat roof deck (x>=1120 in sprite)
  // runs solidly under BOTH Mom and Pico across camera pans.
  const limoDrawX = isMenu
    ? Math.round(viewW * 0.5 - 1260 * limoScale)
    : Math.round(momX - 1280 * limoScale);
  const limoDrawY = Math.round(groundY - (LIMO_ROOF_TOP_Y + 6) * limoScale);

  return {
    groundY,
    momX,
    picoX,
    momScale: 0.54 * stageScale,
    picoScale: 0.72 * stageScale,
    limoDrawX,
    limoDrawY,
    limoScale,
  };
}

function getCachedFrame(
  img: HTMLImageElement,
  frame: AtlasFrame,
  cache: Map<string, HTMLCanvasElement>
): HTMLCanvasElement {
  const key = `${img.src}:${frame.x},${frame.y},${frame.width},${frame.height}`;
  let cached = cache.get(key);
  if (!cached) {
    cached = document.createElement('canvas');
    cached.width = Math.max(1, Math.round(frame.width));
    cached.height = Math.max(1, Math.round(frame.height));
    const cctx = cached.getContext('2d');
    if (cctx) {
      cctx.drawImage(
        img,
        frame.x,
        frame.y,
        frame.width,
        frame.height,
        0,
        0,
        cached.width,
        cached.height
      );
    }
    cache.set(key, cached);
  }
  return cached;
}

function drawScrollingMist(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  scrollX: number,
  topY: number,
  drawH: number,
  viewW: number,
  alpha: number,
  tintColor?: string
): void {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const tileW = Math.max(viewW, (img.naturalWidth / img.naturalHeight) * drawH * 1.15);
  const offset = ((scrollX % tileW) + tileW) % tileW - tileW;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = alpha;
  for (let x = offset; x < viewW + tileW; x += tileW) {
    ctx.drawImage(img, x, topY, tileW + 2, drawH);
  }
  if (tintColor) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = tintColor;
    ctx.fillRect(0, topY, viewW, drawH);
  }
  ctx.restore();
}

export function renderLimoStageBackground(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  camX: number,
  camY: number,
  beatBounce: number,
  images: LimoStageImages,
  atlases: LimoStageAtlases,
  state: LimoStageState,
  isMenu = false
): void {
  const m = getLimoStageMetrics(viewW, viewH, isMenu);

  const padX = 120;

  // 1. Sunset sky gradient backdrop (fills seamlessly below cropped sunset band)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  skyGrad.addColorStop(0, '#6a97dc');
  skyGrad.addColorStop(0.45, '#e8cda8');
  skyGrad.addColorStop(0.68, '#d9896c');
  skyGrad.addColorStop(0.84, '#4b2a58');
  skyGrad.addColorStop(1, '#1c1229');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-padX, -padX, viewW + padX * 2, viewH + padX * 2);

  // Real limoSunset texture (cropped above solid white bottom margin at y=986)
  if (images.sunset && images.sunset.complete && images.sunset.naturalWidth > 0) {
    const horizonY = Math.round(viewH * 0.72);
    const drawW = viewW + padX * 2 + 80;
    const drawX = (viewW - drawW) * 0.5 - camX * 0.08;
    const drawY = -camY * 0.06 - 20;
    ctx.drawImage(
      images.sunset,
      0,
      0,
      SUNSET_SRC_W,
      SUNSET_SRC_H,
      drawX,
      drawY,
      drawW,
      Math.max(horizonY + 60, viewH * 0.8)
    );
  }

  // 2. Shooting star streaking periodically across the starry dusk sky (screen blend)
  if (
    state.starActive &&
    images.shootingStarImg &&
    images.shootingStarImg.complete &&
    atlases.shootingStar
  ) {
    const starFrames = atlases.shootingStar.animations['shooting star'] ?? [];
    if (starFrames.length > 0) {
      const idx = Math.min(starFrames.length - 1, Math.floor(state.starTime * 24));
      const sf = starFrames[idx];
      const cached = getCachedFrame(images.shootingStarImg, sf, state.frameCache);
      const starScale = Math.max(0.85, Math.min(1.4, viewW / 1100));
      const sx = viewW * state.starStartXFrac - camX * 0.1 - sf.frameX * starScale;
      const sy = viewH * state.starStartYFrac - camY * 0.08 - sf.frameY * starScale;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.92;
      ctx.drawImage(cached, sx, sy, sf.width * starScale, sf.height * starScale);
      ctx.restore();
    }
  }

  // 3. Highway asphalt horizon band beneath sunset (overscanned to cover camera pan)
  const roadTopY = Math.round(m.groundY - 58 * m.limoScale);
  const roadGrad = ctx.createLinearGradient(0, roadTopY, 0, viewH + padX);
  roadGrad.addColorStop(0, '#3a2447');
  roadGrad.addColorStop(0.28, '#261736');
  roadGrad.addColorStop(1, '#120b1d');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(-padX, roadTopY, viewW + padX * 2, viewH - roadTopY + padX);

  // Subtle passing highway lane dashes for sense of speed
  const dashSpacing = 180;
  const dashW = 72;
  const dashY = Math.round(m.groundY + 46 * m.limoScale);
  if (dashY < viewH) {
    ctx.fillStyle = 'rgba(255, 210, 166, 0.22)';
    const dashOff = -((state.elapsedSec * 920) % dashSpacing) - padX;
    for (let x = dashOff; x < viewW + padX + dashW; x += dashSpacing) {
      ctx.fillRect(x, dashY, dashW, 5);
    }
  }

  // 4. Slow back mist rolling above the horizon (screen blend eliminates black RGB background)
  drawScrollingMist(
    ctx,
    images.mistBack,
    state.mistBackX - camX * 0.15,
    Math.round(viewH * 0.2),
    Math.round(viewH * 0.56),
    viewW + padX,
    0.42
  );

  // 5. Background pink/blue speeding limo (bgLimo Sparrow XML+PNG)
  if (images.bgLimoImg && images.bgLimoImg.complete && atlases.bgLimo) {
    const bgFrames = atlases.bgLimo.animations['background limo blue'] ?? [];
    if (bgFrames.length > 0) {
      const idx = Math.floor(state.elapsedSec * 24) % bgFrames.length;
      const bf = bgFrames[idx];
      const cached = getCachedFrame(images.bgLimoImg, bf, state.frameCache);
      const bgScale = m.limoScale * 0.58;
      const bgBounce = Math.sin(state.elapsedSec * 14) * 2.5 + beatBounce * 4;
      const bgY = Math.round(roadTopY - 122 * bgScale - camY * 0.28 + bgBounce);
      const bgX = Math.round(-60 * bgScale - camX * 0.25);
      const bgBodyRight = Math.min(bf.width, 2120);
      const drawW = bgBodyRight * bgScale;
      const drawH = bf.height * bgScale;

      ctx.save();
      ctx.globalAlpha = 0.9;
      // Draw front + main body cropped right before transparent right margin
      ctx.drawImage(cached, 0, 0, bgBodyRight, bf.height, bgX, bgY, drawW, drawH);
      // Seamlessly extend stretch limo roof/windows off the right edge of wide screens
      const bgEdgeX = bgX + drawW - 2;
      if (bgEdgeX < viewW + padX) {
        const sliceStart = 1200;
        const sliceW = 860;
        const extDrawW = sliceW * bgScale;
        for (let ex = bgEdgeX; ex < viewW + padX; ex += extDrawW - 2) {
          ctx.drawImage(cached, sliceStart, 0, sliceW, bf.height, ex, bgY, extDrawW, drawH);
        }
      }
      ctx.restore();
    }
  }

  // 6. Mid-speed mist separating background limo from foreground hero limo
  drawScrollingMist(
    ctx,
    images.mistMid,
    state.mistMidX - camX * 0.35,
    Math.round(viewH * 0.34),
    Math.round(viewH * 0.52),
    viewW + padX,
    0.32
  );

  // 7. Foreground speeding limousine (hero platform where Mom & Pico stand)
  const carBob = Math.sin(state.elapsedSec * 18) * 1.4;
  if (images.limoDriveImg && images.limoDriveImg.complete && atlases.limoDrive) {
    const driveFrames = atlases.limoDrive.animations['Limo stage'] ?? [];
    if (driveFrames.length > 0) {
      const idx = Math.floor(state.elapsedSec * 24) % driveFrames.length;
      const lf = driveFrames[idx];
      const cached = getCachedFrame(images.limoDriveImg, lf, state.frameCache);
      // Crop just before transparent right edge (measured solid to x=1979 inside 2052px frame)
      const solidRightX = Math.min(lf.width, 1955);
      const drawW = solidRightX * m.limoScale;
      const drawH = lf.height * m.limoScale;
      const drawX = m.limoDrawX - camX * 0.88;
      const drawY = m.limoDrawY - camY * 0.88 + carBob;

      ctx.drawImage(cached, 0, 0, solidRightX, lf.height, drawX, drawY, drawW, drawH);

      // Seamlessly extend the glossy black rear roof & side panel off the right edge
      const rightEdge = drawX + drawW - 2;
      if (rightEdge < viewW + padX) {
        const rearStart = 1660;
        const rearSliceW = 285;
        const extSliceDrawW = rearSliceW * m.limoScale;
        for (let ex = rightEdge; ex < viewW + padX; ex += extSliceDrawW - 2) {
          ctx.drawImage(
            cached,
            rearStart,
            0,
            rearSliceW,
            lf.height,
            ex,
            drawY,
            extSliceDrawW,
            drawH
          );
        }
      }
      // Solid underbody fill below car bumper so camera bounces never show a seam
      const bodyBottom = drawY + drawH - 28 * m.limoScale;
      if (bodyBottom < viewH + padX) {
        ctx.fillStyle = '#01010c';
        ctx.fillRect(-padX, bodyBottom, viewW + padX * 2, viewH - bodyBottom + padX);
      }
    }
  } else {
    // Fallback limo silhouette while sprite sheet finishes decoding
    const roofY = m.groundY - 6 - camY * 0.88;
    ctx.fillStyle = '#05060b';
    ctx.fillRect(-padX, roofY, viewW + padX * 2, viewH - roofY + padX);
    ctx.fillStyle = '#1b3b4b';
    ctx.fillRect(-padX, roofY, viewW + padX * 2, 10);
  }
}

export function renderLimoStageForeground(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  camX: number,
  images: LimoStageImages,
  state: LimoStageState
): void {
  const padX = 120;
  // Subtle fast foreground mist sweeping across the bottom road edge
  drawScrollingMist(
    ctx,
    images.mistFront,
    state.mistFrontX - camX * 0.95,
    Math.round(viewH * 0.68),
    Math.round(viewH * 0.38),
    viewW + padX,
    0.22
  );

  // Soft top readability fade so note receptors and timer stay razor crisp
  const topFade = ctx.createLinearGradient(0, -40, 0, Math.min(220, viewH * 0.28));
  topFade.addColorStop(0, 'rgba(18, 12, 34, 0.56)');
  topFade.addColorStop(1, 'rgba(18, 12, 34, 0)');
  ctx.fillStyle = topFade;
  ctx.fillRect(-padX, -40, viewW + padX * 2, Math.min(260, viewH * 0.28 + 40));
}
