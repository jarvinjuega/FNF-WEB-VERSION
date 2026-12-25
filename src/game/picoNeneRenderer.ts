import type { AnimateAtlasRenderer } from './animateAtlas';
import type { PicoNeneAnimName } from './types';

/**
 * Exact label map for `pico nene v8_TA-Export`.
 * Note: "up " and "down " have trailing spaces in the exported Adobe Animate JSON.
 */
export const PICO_NENE_LABEL_MAP: Record<PicoNeneAnimName, string> = {
  idle: 'idle',
  singLEFT: 'left',
  singDOWN: 'down ',
  singUP: 'up ',
  singRIGHT: 'right',
  missLEFT: 'left miss',
  missDOWN: 'down miss',
  missUP: 'up miss',
  missRIGHT: 'right miss',
  neneKnife: 'nene knife',
  laughStart: 'laugh start',
  laughLoop: 'laugh loop',
};

/**
 * Foot anchor computed from `Animation_921377c9.json`:
 * idle bounds ≈ { minX: -274, minY: -225, maxX: 260, maxY: 284 }
 */
const PICO_NENE_FOOT_X = -7;
const PICO_NENE_FOOT_Y = 284;

export function drawPicoNeneSprite(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer | null,
  anchorX: number,
  anchorY: number,
  scale: number,
  anim: PicoNeneAnimName,
  animTimeSec: number,
  loop: boolean
): void {
  if (!renderer) return;
  const label = PICO_NENE_LABEL_MAP[anim] ?? 'idle';
  renderer.drawLabelAtOrigin(
    ctx,
    label,
    animTimeSec,
    loop,
    anchorX - PICO_NENE_FOOT_X * scale,
    anchorY - PICO_NENE_FOOT_Y * scale,
    scale,
    1
  );
}

/**
 * Death atlas anchor from `Animation_30968b71.json` (`pico nene v8_BakedFilters`):
 * bounds ≈ { minX: -72, minY: -85, maxX: 535, maxY: 485 }
 */
const PICO_NENE_DEATH_CENTER_X = 231;
const PICO_NENE_DEATH_FOOT_Y = 485;

export function drawPicoNeneDeathSprite(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer | null,
  centerX: number,
  groundY: number,
  scale: number,
  subPhase: 'dies' | 'loop' | 'confirm',
  timeSec: number
): void {
  if (!renderer) return;
  let label = 'intro';
  let loop = false;
  let t = timeSec;
  if (subPhase === 'loop') {
    label = 'loop';
    loop = true;
  } else if (subPhase === 'confirm') {
    const confirmLbl = renderer.getLabel('confirm');
    const confirmDur = confirmLbl ? confirmLbl.duration / (renderer.atlas.framerate || 24) : 2.08;
    if (timeSec >= confirmDur) {
      label = 'confirm loop';
      loop = true;
      t = timeSec - confirmDur;
    } else {
      label = 'confirm';
      loop = false;
    }
  }
  renderer.drawLabelAtOrigin(
    ctx,
    label,
    t,
    loop,
    centerX - PICO_NENE_DEATH_CENTER_X * scale,
    groundY - PICO_NENE_DEATH_FOOT_Y * scale,
    scale,
    1
  );
}
