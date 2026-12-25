import {
  AnimateAtlasRenderer,
  type RawBtaAnimationJson,
  type RawSpritemapJson,
  parseAnimateAtlas,
  parseJsonWithBom,
} from './animateAtlas';
import { GF_MENU_ASSETS } from './freeplayAssets';

// Measured from GF_ass_sets_TA-Export "Idle" label: minX=-147, minY=-330, maxX=552, maxY=341 (699x671)
export const GF_CENTER_X = 202;
export const GF_BOTTOM_Y = 341;

export type GfAnimLabel =
  | 'Idle'
  | 'Up'
  | 'Down'
  | 'Left'
  | 'Right'
  | 'Cheer'
  | 'Crying'
  | 'Fear'
  | 'Idle (Hair blowing)'
  | 'Hair landing';

export function loadGfRenderer(): Promise<AnimateAtlasRenderer> {
  return Promise.all([
    fetch(GF_MENU_ASSETS.animUrl)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`GF anim ${r.status}`))))
      .then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
    fetch(GF_MENU_ASSETS.mapUrl)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`GF map ${r.status}`))))
      .then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('GF PNG load failed'));
      img.src = GF_MENU_ASSETS.pngUrl;
    }),
  ]).then(([anim, map, img]) => new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img));
}

export function drawGfSprite(
  ctx: CanvasRenderingContext2D,
  renderer: AnimateAtlasRenderer | null,
  anchorX: number,
  anchorY: number,
  scale: number,
  label: GfAnimLabel,
  animTimeSec: number,
  loop = true
): void {
  if (!renderer) return;
  const originX = anchorX - GF_CENTER_X * scale;
  const originY = anchorY - GF_BOTTOM_Y * scale;
  renderer.drawLabelAtOrigin(ctx, label, animTimeSec, loop, originX, originY, scale, 1);
}
