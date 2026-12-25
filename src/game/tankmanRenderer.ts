import type { AnimateAtlasRenderer } from './animateAtlas';
import type { TankmanAnimName } from './types';

export interface TankmanAtlasBundle {
  basic: AnimateAtlasRenderer | null;
  bloody: AnimateAtlasRenderer | null;
  week7: AnimateAtlasRenderer | null;
  ending: AnimateAtlasRenderer | null;
}

/**
 * Foot anchor shared by basic, bloody, and week7 Tankman exports:
 * b0 ≈ { minX: -768, minY: -442, maxX: -315, maxY: 126 }
 */
const TANKMAN_FOOT_X = -541;
const TANKMAN_FOOT_Y = 126;

/**
 * Ending animation anchor (`Animation_e5a4ee52.json`):
 * b0 ≈ { minX: -731, minY: -246, maxX: -294, maxY: 378 }
 */
const TANKMAN_END_CENTER_X = -512;
const TANKMAN_END_FOOT_Y = 378;

const BASIC_LABEL_MAP: Partial<Record<TankmanAnimName, string>> = {
  idle: 'idle',
  singRIGHT: 'right',
  singUP: 'up',
  singLEFT: 'left',
  singDOWN: 'down',
};

const BLOODY_LABEL_MAP: Partial<Record<TankmanAnimName, string>> = {
  idle: 'idle knife',
  singRIGHT: 'right knife',
  singUP: 'up knife',
  singLEFT: 'left knife',
  singDOWN: 'down knife',
  redheads: 'redheads',
  prettyGoodBloody: 'pretty good bloody',
};

const WEEK7_LABEL_MAP: Partial<Record<TankmanAnimName, string>> = {
  ugh: 'ugh',
  prettyGood: 'pretty good',
  argh: 'argh',
  laugh: 'laugh',
  beatIt: 'beat it',
};

export function drawTankmanSprite(
  ctx: CanvasRenderingContext2D,
  bundle: TankmanAtlasBundle,
  anchorX: number,
  anchorY: number,
  scale: number,
  anim: TankmanAnimName,
  animTimeSec: number,
  loop: boolean,
  isBloody: boolean
): void {
  const ox = anchorX - TANKMAN_FOOT_X * scale;
  const oy = anchorY - TANKMAN_FOOT_Y * scale;

  // Week 7 extra animations live in `week7`
  const w7Label = WEEK7_LABEL_MAP[anim];
  if (w7Label && bundle.week7) {
    bundle.week7.drawLabelAtOrigin(ctx, w7Label, animTimeSec, loop, ox, oy, scale, 1);
    return;
  }

  // Bloody / knife / stress-pico animations
  const bloodyLabel = BLOODY_LABEL_MAP[anim];
  if (
    (isBloody || anim === 'redheads' || anim === 'prettyGoodBloody') &&
    bundle.bloody &&
    bloodyLabel
  ) {
    bundle.bloody.drawLabelAtOrigin(ctx, bloodyLabel, animTimeSec, loop, ox, oy, scale, 1);
    return;
  }

  // Basic Tankman
  if (bundle.basic) {
    const label = BASIC_LABEL_MAP[anim] ?? 'idle';
    bundle.basic.drawLabelAtOrigin(ctx, label, animTimeSec, loop, ox, oy, scale, 1);
  }
}

export function drawTankmanEndingFrame(
  ctx: CanvasRenderingContext2D,
  ending: AnimateAtlasRenderer | null,
  centerX: number,
  groundY: number,
  scale: number,
  timeSec: number
): { finished: boolean; progress: number } {
  if (!ending) {
    return { finished: true, progress: 1 };
  }
  const fps = ending.atlas.framerate || 24;
  const totalFrames = ending.atlas.rootDuration;
  const durationSec = totalFrames / fps;
  const frameIdx = Math.min(totalFrames - 1, Math.floor(timeSec * fps));
  ending.drawRootFrameAtOrigin(
    ctx,
    frameIdx,
    centerX - TANKMAN_END_CENTER_X * scale,
    groundY - TANKMAN_END_FOOT_Y * scale,
    scale,
    1
  );
  return {
    finished: timeSec >= durationSec,
    progress: Math.min(1, timeSec / Math.max(0.01, durationSec)),
  };
}
