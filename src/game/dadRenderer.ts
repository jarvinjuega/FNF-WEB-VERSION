import type { AnimateAtlasRenderer } from './animateAtlas';
import type { DadAnimName } from './types';

export const DAD_ANIM_LABELS: Record<DadAnimName, string> = {
  idle: 'Idle',
  singLEFT: 'Left',
  singDOWN: 'Down',
  singUP: 'Up',
  singRIGHT: 'Right',
};

// Shared baseline from computed Dad_assets_TA-Export bounds (maxY ~274..277.5 across all 5 labels).
const DAD_FOOT_ANCHOR_Y = 275;
const DAD_FOOT_ANCHOR_X = 0;

/**
 * Renders Daddy Dearest using his real BTA 1.2.0 Adobe Animate texture atlas.
 * All 5 labels ("Idle", "Up", "Down", "Left", "Right") share foot baseline y=275
 * so his feet remain firmly planted on the stage floor during every pose.
 */
export function drawDadSprite(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer | null,
  anchorX: number,
  anchorY: number,
  scale: number,
  anim: DadAnimName,
  animTimeSec: number,
  loop = false
): void {
  if (!renderer) {
    drawDadFallback(ctx, anchorX, anchorY, scale, anim, animTimeSec);
    return;
  }

  const labelName = DAD_ANIM_LABELS[anim] ?? 'Idle';
  const originX = anchorX - DAD_FOOT_ANCHOR_X * scale;
  const originY = anchorY - DAD_FOOT_ANCHOR_Y * scale;
  renderer.drawLabelAtOrigin(ctx, labelName, animTimeSec, loop, originX, originY, scale, 1);
}

function drawDadFallback(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  scale: number,
  anim: DadAnimName,
  animTimeSec: number
): void {
  const bob = anim === 'idle' ? Math.sin(animTimeSec * 8) * 6 * scale : 0;
  const leanX =
    anim === 'singLEFT' ? -18 * scale : anim === 'singRIGHT' ? 18 * scale : 0;
  const dropY = anim === 'singDOWN' ? 18 * scale : anim === 'singUP' ? -18 * scale : 0;

  ctx.save();
  ctx.translate(anchorX + leanX, anchorY + bob + dropY);

  // Legs
  ctx.fillStyle = '#0f0e17';
  ctx.strokeStyle = '#090814';
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(-48 * scale, -180 * scale);
  ctx.lineTo(-78 * scale, 0);
  ctx.lineTo(-22 * scale, 0);
  ctx.lineTo(0, -100 * scale);
  ctx.lineTo(24 * scale, 0);
  ctx.lineTo(74 * scale, 0);
  ctx.lineTo(44 * scale, -180 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Suit torso
  ctx.fillStyle = '#1f1d2e';
  ctx.fillRect(-58 * scale, -340 * scale, 116 * scale, 168 * scale);
  ctx.strokeRect(-58 * scale, -340 * scale, 116 * scale, 168 * scale);

  // Lavender skin neck/head
  ctx.fillStyle = '#cf9be8';
  ctx.beginPath();
  ctx.ellipse(0, -395 * scale, 48 * scale, 58 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair
  ctx.fillStyle = '#4f5469';
  ctx.beginPath();
  ctx.moveTo(-46 * scale, -420 * scale);
  ctx.quadraticCurveTo(-52 * scale, -485 * scale, 8 * scale, -465 * scale);
  ctx.quadraticCurveTo(60 * scale, -485 * scale, 46 * scale, -420 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing red eyes
  ctx.fillStyle = '#090814';
  ctx.fillRect(-26 * scale, -408 * scale, 22 * scale, 14 * scale);
  ctx.fillRect(6 * scale, -408 * scale, 22 * scale, 14 * scale);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(-15 * scale, -401 * scale, 4 * scale, 0, Math.PI * 2);
  ctx.arc(17 * scale, -401 * scale, 4 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
