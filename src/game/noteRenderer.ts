import type { Judgment, LaneIndex } from './types';

export const LANE_COLORS: Record<LaneIndex, { fill: string; light: string; dark: string }> = {
  0: { fill: '#f43fb8', light: '#ff9be0', dark: '#8d1666' }, // Left: Magenta
  1: { fill: '#06d6ff', light: '#99f1ff', dark: '#046888' }, // Down: Cyan
  2: { fill: '#3ef047', light: '#a7ffab', dark: '#157d1b' }, // Up: Lime
  3: { fill: '#ff3b4a', light: '#ff9ba3', dark: '#8f131d' }, // Right: Red
};

// Pre-measured bounding boxes of the 4 arrows inside images_c41aa519.png (738x210)
const RECEPTOR_RECTS: Record<LaneIndex, { x: number; y: number; w: number; h: number }> = {
  0: { x: 0, y: 0, w: 182, h: 187 },   // Left
  1: { x: 186, y: 0, w: 186, h: 180 }, // Down
  2: { x: 374, y: 0, w: 187, h: 182 }, // Up
  3: { x: 563, y: 0, w: 175, h: 187 }, // Right
};

const LANE_ROTATIONS: Record<LaneIndex, number> = {
  0: Math.PI,
  1: Math.PI / 2,
  2: -Math.PI / 2,
  3: 0,
};

/**
 * Cached cropped arrows extracted from the user's images_c41aa519.png sheet.
 * Outer white background is stripped via edge flood-fill while keeping the crisp
 * white inner rim and thick black outline of every arrow intact!
 */
export interface RealNoteAtlas {
  receptors: Record<LaneIndex, HTMLCanvasElement>;
  coloredNotes: Record<LaneIndex, HTMLCanvasElement>;
  confirmGlows: Record<LaneIndex, HTMLCanvasElement>;
}

function stripOuterWhiteBackground(
  img: HTMLImageElement,
  rect: { x: number; y: number; w: number; h: number }
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = rect.w;
  c.height = rect.h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
  const imageData = ctx.getImageData(0, 0, rect.w, rect.h);
  const d = imageData.data;
  const w = rect.w;
  const h = rect.h;
  const visited = new Uint8Array(w * h);
  const stack: number[] = [];

  const isOuterWhite = (idx: number) => {
    const p = idx * 4;
    return d[p + 3] < 25 || (d[p] > 232 && d[p + 1] > 232 && d[p + 2] > 232);
  };

  // Seed flood-fill from all 4 border edges
  for (let x = 0; x < w; x++) {
    stack.push(x);
    stack.push((h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y++) {
    stack.push(y * w);
    stack.push(y * w + (w - 1));
  }

  while (stack.length > 0) {
    const idx = stack.pop()!;
    if (visited[idx]) continue;
    visited[idx] = 1;
    if (!isOuterWhite(idx)) continue;

    d[idx * 4 + 3] = 0;

    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0 && !visited[idx - 1]) stack.push(idx - 1);
    if (x < w - 1 && !visited[idx + 1]) stack.push(idx + 1);
    if (y > 0 && !visited[idx - w]) stack.push(idx - w);
    if (y < h - 1 && !visited[idx + w]) stack.push(idx + w);
  }

  ctx.putImageData(imageData, 0, 0);
  return c;
}

function buildTintedNoteCanvas(
  baseArrow: HTMLCanvasElement,
  fillHex: string,
  highlightHex: string,
  brightMode: boolean
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = baseArrow.width;
  c.height = baseArrow.height;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  // Draw base real arrow first so we preserve its exact silhouette & dark border
  ctx.drawImage(baseArrow, 0, 0);
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;

  // Parse hex colors
  const parseHex = (hex: string): [number, number, number] => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const [fr, fg, fb] = parseHex(fillHex);
  const [hr, hg, hb] = parseHex(highlightHex);

  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a < 20) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;

    // Keep thick dark ink outline crisp
    if (lum < 0.18) {
      d[i] = 10;
      d[i + 1] = 8;
      d[i + 2] = 22;
      continue;
    }

    // Inner bright rim gets light tint (or pure white flash on confirm)
    if (lum > 0.72) {
      if (brightMode) {
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
      } else {
        d[i] = Math.round(hr * 0.65 + 255 * 0.35);
        d[i + 1] = Math.round(hg * 0.65 + 255 * 0.35);
        d[i + 2] = Math.round(hb * 0.65 + 255 * 0.35);
      }
      continue;
    }

    // Gray interior body becomes vibrant lane color
    const boost = brightMode ? 1.15 : 1.0;
    const mix = Math.max(0, Math.min(1, ((lum - 0.18) / 0.54) * boost));
    d[i] = Math.min(255, Math.round(fr * (0.72 + mix * 0.28) + (brightMode ? hr * 0.35 : 0)));
    d[i + 1] = Math.min(255, Math.round(fg * (0.72 + mix * 0.28) + (brightMode ? hg * 0.35 : 0)));
    d[i + 2] = Math.min(255, Math.round(fb * (0.72 + mix * 0.28) + (brightMode ? hb * 0.35 : 0)));
  }

  ctx.putImageData(imgData, 0, 0);
  return c;
}

export function buildRealNoteAtlas(img: HTMLImageElement): RealNoteAtlas {
  const receptors = {} as Record<LaneIndex, HTMLCanvasElement>;
  const coloredNotes = {} as Record<LaneIndex, HTMLCanvasElement>;
  const confirmGlows = {} as Record<LaneIndex, HTMLCanvasElement>;

  ([0, 1, 2, 3] as LaneIndex[]).forEach((lane) => {
    const base = stripOuterWhiteBackground(img, RECEPTOR_RECTS[lane]);
    const col = LANE_COLORS[lane];
    receptors[lane] = base;
    coloredNotes[lane] = buildTintedNoteCanvas(base, col.fill, col.light, false);
    confirmGlows[lane] = buildTintedNoteCanvas(base, col.fill, col.light, true);
  });

  return { receptors, coloredNotes, confirmGlows };
}

/**
 * Draws a note or receptor arrow using the user's real cropped images_c41aa519.png sprites,
 * falling back seamlessly to crisp vector arrows if the PNG hasn't finished decoding.
 */
export function drawArrowShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  lane: LaneIndex,
  mode: 'receptor' | 'receptorPressed' | 'receptorConfirm' | 'note',
  alpha = 1,
  noteAtlas?: RealNoteAtlas | null
): void {
  if (noteAtlas) {
    const sprite =
      mode === 'receptor'
        ? noteAtlas.receptors[lane]
        : mode === 'receptorConfirm'
        ? noteAtlas.confirmGlows[lane]
        : noteAtlas.coloredNotes[lane];

    let scale = 1.0;
    if (mode === 'receptorPressed') scale = 0.9;
    else if (mode === 'receptorConfirm') scale = 1.12;

    const maxDim = Math.max(sprite.width, sprite.height);
    const drawW = (sprite.width / maxDim) * size * 1.08 * scale;
    const drawH = (sprite.height / maxDim) * size * 1.08 * scale;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (mode === 'receptorConfirm') {
      // Crisp bright glow behind confirmed hit (no dark halo)
      ctx.save();
      ctx.globalAlpha = alpha * 0.28;
      ctx.fillStyle = LANE_COLORS[lane].light;
      ctx.beginPath();
      ctx.arc(x, y, size * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.drawImage(sprite, x - drawW * 0.5, y - drawH * 0.5, drawW, drawH);
    ctx.restore();
    return;
  }

  // Vector fallback before image decode completes
  const half = size * 0.44;
  const col = LANE_COLORS[lane];

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(LANE_ROTATIONS[lane]);

  if (mode === 'receptorPressed') {
    ctx.scale(0.9, 0.9);
  } else if (mode === 'receptorConfirm') {
    ctx.scale(1.13, 1.13);
  }

  const buildPath = () => {
    ctx.beginPath();
    ctx.moveTo(half * 1.05, 0);
    ctx.lineTo(-half * 0.05, -half * 0.96);
    ctx.lineTo(-half * 0.05, -half * 0.42);
    ctx.lineTo(-half * 0.95, -half * 0.42);
    ctx.lineTo(-half * 0.95, half * 0.42);
    ctx.lineTo(-half * 0.05, half * 0.42);
    ctx.lineTo(-half * 0.05, half * 0.96);
    ctx.closePath();
  };

  if (mode === 'receptor') {
    buildPath();
    ctx.fillStyle = 'rgba(20, 19, 36, 0.62)';
    ctx.fill();
    ctx.lineWidth = Math.max(3, size * 0.065);
    ctx.strokeStyle = 'rgba(218, 224, 245, 0.55)';
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else {
    buildPath();
    ctx.fillStyle = mode === 'receptorPressed' ? col.dark : mode === 'receptorConfirm' ? col.light : col.fill;
    ctx.fill();
    ctx.lineWidth = Math.max(4, size * 0.08);
    ctx.strokeStyle = '#090814';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  ctx.restore();
}

export function drawSustainTail(
  ctx: CanvasRenderingContext2D,
  x: number,
  headY: number,
  tailY: number,
  noteSize: number,
  lane: LaneIndex,
  isDownscroll: boolean,
  alpha = 0.8
): void {
  const topY = Math.min(headY, tailY);
  const botY = Math.max(headY, tailY);
  const h = botY - topY;
  if (h <= 2) return;

  const col = LANE_COLORS[lane];
  const barW = noteSize * 0.32;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = col.fill;

  const r = barW * 0.48;
  ctx.beginPath();
  ctx.roundRect(
    x - barW / 2,
    topY,
    barW,
    h,
    isDownscroll ? [r, r, 0, 0] : [0, 0, r, r]
  );
  ctx.fill();
  ctx.strokeStyle = col.dark;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = col.light;
  ctx.globalAlpha = alpha * 0.52;
  ctx.fillRect(x - barW * 0.18, topY + 2, barW * 0.36, Math.max(0, h - 4));

  ctx.restore();
}

export interface SplashParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const POOL_SIZE = 220;

export class ParticlePool {
  private readonly items: SplashParticle[];
  private cursor = 0;

  constructor() {
    this.items = new Array(POOL_SIZE);
    for (let i = 0; i < POOL_SIZE; i++) {
      this.items[i] = {
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0.4,
        size: 6,
        color: '#ffffff',
      };
    }
  }

  public spawnBurst(x: number, y: number, lane: LaneIndex, count = 10): void {
    const col = LANE_COLORS[lane];
    for (let i = 0; i < count; i++) {
      const p = this.items[this.cursor];
      this.cursor = (this.cursor + 1) % POOL_SIZE;

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 190 + Math.random() * 280;
      p.active = true;
      p.x = x + Math.cos(angle) * 20;
      p.y = y + Math.sin(angle) * 20;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.life = 0;
      p.maxLife = 0.2 + Math.random() * 0.14;
      p.size = 4 + Math.random() * 5;
      p.color = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? col.light : col.fill;
    }
  }

  public clear(): void {
    for (let i = 0; i < POOL_SIZE; i++) this.items[i].active = false;
  }

  public updateAndDraw(ctx: CanvasRenderingContext2D, dt: number): void {
    for (let i = 0; i < POOL_SIZE; i++) {
      const p = this.items[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.88;
      p.vy *= 0.88;

      const t = 1 - p.life / p.maxLife;
      ctx.globalAlpha = t * 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * t, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export interface RatingPopup {
  judgment: Judgment;
  combo: number;
  life: number;
  maxLife: number;
}

const JUDGMENT_STYLE: Record<Judgment, { text: string; color: string }> = {
  sick: { text: '¡SICK!', color: '#38bdf8' },
  good: { text: '¡GOOD!', color: '#4ade80' },
  bad: { text: '¡BAD!', color: '#facc15' },
  shit: { text: '¡SHIT!', color: '#fb923c' },
  miss: { text: 'MISS', color: '#f43f5e' },
};

export function drawRatingPopup(
  ctx: CanvasRenderingContext2D,
  popup: RatingPopup | null,
  x: number,
  y: number
): void {
  if (!popup || popup.life >= popup.maxLife) return;
  const t = popup.life / popup.maxLife;
  const popScale = t < 0.14 ? 0.7 + (t / 0.14) * 0.52 : Math.max(0.95, 1.22 - (t - 0.14) * 0.35);
  const alpha = t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1;
  const yOff = -t * 36;
  const style = JUDGMENT_STYLE[popup.judgment];

  ctx.save();
  ctx.translate(x, y + yOff);
  ctx.scale(popScale, popScale);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 44px "Archivo Black", system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#090814';
  ctx.lineJoin = 'round';
  ctx.strokeText(style.text, 0, 0);
  ctx.fillStyle = style.color;
  ctx.fillText(style.text, 0, 0);

  if (popup.combo >= 3 && popup.judgment !== 'miss') {
    const comboStr = String(popup.combo).padStart(3, '0');
    ctx.font = '800 30px "JetBrains Mono", monospace';
    ctx.lineWidth = 8;
    ctx.strokeText(comboStr, 0, 42);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(comboStr, 0, 42);
  }

  ctx.restore();
}
