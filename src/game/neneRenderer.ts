import type { AnimateAtlasRenderer } from './animateAtlas';

// Measured from Nene assets3_TextureAtlas-Export "Idle" label: minX=-269, minY=-370, maxX=115, maxY=127 (384x497)
export const NENE_CENTER_X = -77;
export const NENE_BOTTOM_Y = 127;

export type NeneAnimLabel =
  | 'Idle'
  | 'Knife Raise'
  | 'Idle (holding Knife)'
  | 'Knife Lower'
  | 'Laugh'
  | 'Cheer'
  | 'Fawn'
  | 'Hair Blow'
  | 'Idle (holding Knife with hair blowing)';

export function drawNeneSprite(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer | null,
  anchorX: number,
  anchorY: number,
  scale: number,
  label: NeneAnimLabel,
  animTimeSec: number,
  loop = true
): void {
  if (!renderer) return;
  const originX = anchorX - NENE_CENTER_X * scale;
  const originY = anchorY - NENE_BOTTOM_Y * scale;
  renderer.drawLabelAtOrigin(ctx, label, animTimeSec, loop, originX, originY, scale, 1);
}
