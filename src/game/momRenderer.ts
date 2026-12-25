/**
 * Real Sparrow v2 sprite renderer for Mommy Mearest (M.I.L.F Pico opponent).
 * Renders the user's uploaded Mom_Assets_new_5b833fbd.png + Mom_Assets_new_332b5721.xml
 * using a deduplicated offscreen frame cache so 4096x4096 sheets stay locked at 60 FPS.
 */

import { MOM_ANIM_OFFSETS, getMomFrames, getSparrowDrawRect } from './sparrowParser';
import type { MomAnimName, SpriteAtlas } from './types';

export type { MomAnimName };

export function drawMomSprite(
  ctx: CanvasRenderingContext2D,
  atlas: SpriteAtlas | null,
  img: HTMLImageElement | null,
  frameCache: Map<string, HTMLCanvasElement>,
  anchorX: number,
  anchorY: number,
  scale: number,
  anim: MomAnimName,
  animTime: number,
  loop: boolean
): void {
  if (!atlas || !img || !img.complete || img.naturalWidth === 0) return;

  const frames = getMomFrames(atlas, anim);
  if (frames.length === 0) return;

  const rawIdx = Math.floor(animTime * 24);
  const frameIdx = loop ? rawIdx % frames.length : Math.min(frames.length - 1, Math.max(0, rawIdx));
  const frame = frames[frameIdx];
  const offset = MOM_ANIM_OFFSETS[anim] ?? { x: 36, y: 2 };

  const key = `${frame.x},${frame.y},${frame.width},${frame.height}`;
  let cached = frameCache.get(key);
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
    frameCache.set(key, cached);
  }

  const rect = getSparrowDrawRect(frame, anchorX, anchorY, scale, offset.x, offset.y);

  // Subtle grounded contact shadow on the glossy black limo roof
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(anchorX, anchorY - 2, 118 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.drawImage(cached, rect.dx, rect.dy, rect.dw, rect.dh);
}
