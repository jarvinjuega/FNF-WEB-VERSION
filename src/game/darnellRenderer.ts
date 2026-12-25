/**
 * Real Sparrow v2 sprite renderer for Darnell (2Hot / Weekend 1 opponent).
 * Renders the user's uploaded darnell_c9ce8f30.png + darnell_dd4d16f3.xml
 * using a deduplicated offscreen frame cache so 7194x7221 sheets run at 60 FPS.
 */

import { DARNELL_ANIM_OFFSETS, getDarnellFrames, getSparrowDrawRect } from './sparrowParser';
import type { DarnellAnimName, SpriteAtlas } from './types';

export type { DarnellAnimName };

export function drawDarnellSprite(
  ctx: CanvasRenderingContext2D,
  atlas: SpriteAtlas | null,
  img: HTMLImageElement | null,
  frameCache: Map<string, HTMLCanvasElement>,
  anchorX: number,
  anchorY: number,
  scale: number,
  anim: DarnellAnimName,
  animTime: number,
  loop: boolean
): void {
  if (!atlas || !img || !img.complete || img.naturalWidth === 0) return;

  const frames = getDarnellFrames(atlas, anim);
  if (frames.length === 0) return;

  const rawIdx = Math.floor(animTime * 24);
  const frameIdx = loop ? rawIdx % frames.length : Math.min(frames.length - 1, Math.max(0, rawIdx));
  const frame = frames[frameIdx];
  const offset = DARNELL_ANIM_OFFSETS[anim] ?? { x: 19, y: 1 };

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

  // Subtle grounded contact shadow beneath Darnell's sneakers
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(anchorX, anchorY - 4, 108 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.drawImage(cached, rect.dx, rect.dy, rect.dw, rect.dh);
}
