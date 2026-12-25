/**
 * Adobe Animate TextureAtlas parser & Canvas2D renderer supporting both:
 *  - BTA 1.2.0 2D affine matrices (`MX`: 6 elements)
 *  - Official Adobe Animate 3D/4x4 matrices (`M3D`: 16 elements) used by Pico/Darnell Blazin'
 * Also strips UTF-8 BOM and extracts timeline frame labels (`FR[].N`).
 */

export interface SpritemapEntry {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotated: boolean;
}

export interface RawSpritemapJson {
  ATLAS: {
    SPRITES: Array<{ SPRITE: SpritemapEntry }>;
  };
  meta?: {
    app?: string;
    version?: string;
    image?: string;
    size?: { w: number; h: number };
  };
}

export interface RawBtaColor {
  M?: string;
  AM?: number;
  RM?: number;
  GM?: number;
  BM?: number;
  RO?: number;
  GO?: number;
  BO?: number;
  AO?: number;
}

export interface RawBtaElement {
  ASI?: {
    N: string;
    MX?: [number, number, number, number, number, number];
    M3D?: number[];
    C?: RawBtaColor;
  };
  SI?: {
    SN: string;
    FF?: number;
    LP?: 'LP' | 'PO' | 'SF' | string;
    MX?: [number, number, number, number, number, number];
    M3D?: number[];
    C?: RawBtaColor;
    ST?: string;
  };
}

export interface RawBtaFrame {
  I: number;
  DU?: number;
  N?: string;
  E?: RawBtaElement[];
}

export interface RawBtaLayer {
  LN?: string;
  FR?: RawBtaFrame[];
}

export interface RawBtaTimeline {
  L?: RawBtaLayer[];
}

export interface RawBtaSymbol {
  SN: string;
  TL: RawBtaTimeline;
}

export interface RawBtaAnimationJson {
  AN?: {
    N?: string;
    SN?: string;
    TL?: RawBtaTimeline;
  };
  SD?: {
    S?: RawBtaSymbol[];
  };
  MD?: {
    V?: string;
    W?: number;
    H?: number;
    FRT?: number;
  };
}

export interface AtlasLabelRange {
  name: string;
  start: number;
  duration: number;
}

export interface ParsedAnimateAtlas {
  name: string;
  framerate: number;
  rootTimeline: RawBtaTimeline | null;
  rootDuration: number;
  labels: Record<string, AtlasLabelRange>;
  sprites: Record<string, SpritemapEntry>;
  symbols: Record<string, { timeline: RawBtaTimeline; duration: number }>;
}

export function stripUtf8Bom(text: string): string {
  return text.replace(/^\uFEFF/, '');
}

export function parseJsonWithBom<T>(text: string): T {
  return JSON.parse(stripUtf8Bom(text)) as T;
}

export function getTimelineDuration(tl?: RawBtaTimeline | null): number {
  const layers = tl?.L;
  if (!layers || layers.length === 0) return 1;
  let maxEnd = 1;
  for (let i = 0; i < layers.length; i++) {
    const frs = layers[i].FR;
    if (!frs || frs.length === 0) continue;
    const last = frs[frs.length - 1];
    const end = (last.I ?? 0) + (last.DU ?? 1);
    if (end > maxEnd) maxEnd = end;
  }
  return maxEnd;
}

export function parseAnimateAtlas(
  animationJson: RawBtaAnimationJson,
  spritemapJson: RawSpritemapJson
): ParsedAnimateAtlas {
  const sprites: Record<string, SpritemapEntry> = {};
  for (const item of spritemapJson.ATLAS.SPRITES) {
    const s = item.SPRITE;
    if (s && s.name !== undefined) {
      sprites[s.name] = s;
    }
  }

  const symbols: Record<string, { timeline: RawBtaTimeline; duration: number }> = {};
  const rawSyms = animationJson.SD?.S ?? [];
  for (const sym of rawSyms) {
    if (!sym.SN) continue;
    symbols[sym.SN] = {
      timeline: sym.TL,
      duration: getTimelineDuration(sym.TL),
    };
  }

  const rootTimeline = animationJson.AN?.TL ?? null;
  const labels: Record<string, AtlasLabelRange> = {};
  for (const layer of rootTimeline?.L ?? []) {
    for (const fr of layer.FR ?? []) {
      if (fr.N) {
        labels[fr.N] = {
          name: fr.N,
          start: fr.I ?? 0,
          duration: Math.max(1, fr.DU ?? 1),
        };
      }
    }
  }

  return {
    name: animationJson.AN?.N ?? '',
    framerate: animationJson.MD?.FRT ?? 24,
    rootTimeline,
    rootDuration: getTimelineDuration(rootTimeline),
    labels,
    sprites,
    symbols,
  };
}

function findFrameAt(frames: RawBtaFrame[] | undefined, frameIdx: number): RawBtaFrame | null {
  if (!frames || frames.length === 0) return null;
  for (let i = 0; i < frames.length; i++) {
    const fr = frames[i];
    const start = fr.I ?? 0;
    const end = start + (fr.DU ?? 1);
    if (frameIdx >= start && frameIdx < end) {
      return fr;
    }
  }
  return null;
}

function resolveMatrix(
  mx?: [number, number, number, number, number, number],
  m3d?: number[]
): [number, number, number, number, number, number] | null {
  if (mx && mx.length === 6) return mx;
  if (m3d && m3d.length === 16) {
    return [m3d[0], m3d[1], m3d[4], m3d[5], m3d[12], m3d[13]];
  }
  return null;
}

function resolveSymbolFrame(
  ff: number,
  relFrame: number,
  duration: number,
  loopMode?: string
): number {
  const dur = Math.max(1, duration);
  if (loopMode === 'SF') {
    return Math.max(0, Math.min(dur - 1, Math.floor(ff)));
  }
  const rawFrame = ff + relFrame;
  if (loopMode === 'PO') {
    return Math.max(0, Math.min(dur - 1, Math.floor(rawFrame)));
  }
  const mod = Math.floor(rawFrame) % dur;
  return mod < 0 ? mod + dur : mod;
}

export interface BtaBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function computeTimelineBounds(
  atlas: ParsedAnimateAtlas,
  tl: RawBtaTimeline | null,
  frameIdx: number
): BtaBounds {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  type M = [number, number, number, number, number, number];
  const mul = (p: M, c: M): M => [
    p[0] * c[0] + p[2] * c[1],
    p[1] * c[0] + p[3] * c[1],
    p[0] * c[2] + p[2] * c[3],
    p[1] * c[2] + p[3] * c[3],
    p[0] * c[4] + p[2] * c[5] + p[4],
    p[1] * c[4] + p[3] * c[5] + p[5],
  ];

  const visit = (timeline: RawBtaTimeline | null, fIdx: number, parentM: M, depth: number) => {
    if (depth > 8 || !timeline?.L) return;
    const layers = timeline.L;
    for (let li = layers.length - 1; li >= 0; li--) {
      const fr = findFrameAt(layers[li].FR, fIdx);
      if (!fr || !fr.E) continue;
      const rel = fIdx - (fr.I ?? 0);
      for (const el of fr.E) {
        if (el.ASI) {
          const sp = atlas.sprites[el.ASI.N];
          if (!sp) continue;
          const lm = resolveMatrix(el.ASI.MX, el.ASI.M3D);
          const m = lm ? mul(parentM, lm) : parentM;
          const w = sp.rotated ? sp.h : sp.w;
          const h = sp.rotated ? sp.w : sp.h;
          const corners: Array<[number, number]> = [
            [0, 0],
            [w, 0],
            [0, h],
            [w, h],
          ];
          for (const [cx, cy] of corners) {
            const tx = m[0] * cx + m[2] * cy + m[4];
            const ty = m[1] * cx + m[3] * cy + m[5];
            if (tx < minX) minX = tx;
            if (ty < minY) minY = ty;
            if (tx > maxX) maxX = tx;
            if (ty > maxY) maxY = ty;
          }
        } else if (el.SI) {
          const child = atlas.symbols[el.SI.SN];
          if (!child) continue;
          const lm = resolveMatrix(el.SI.MX, el.SI.M3D);
          const m = lm ? mul(parentM, lm) : parentM;
          const cf = resolveSymbolFrame(el.SI.FF ?? 0, rel, child.duration, el.SI.LP);
          visit(child.timeline, cf, m, depth + 1);
        }
      }
    }
  };

  visit(tl, frameIdx, [1, 0, 0, 1, 0, 0], 0);
  if (!Number.isFinite(minX)) {
    return { minX: 0, minY: 0, maxX: 400, maxY: 460 };
  }
  return { minX, minY, maxX, maxY };
}

export function computeSymbolBounds(
  atlas: ParsedAnimateAtlas,
  symbolName: string,
  frameIdx = 0
): BtaBounds {
  return computeTimelineBounds(atlas, atlas.symbols[symbolName]?.timeline ?? null, frameIdx);
}

export class AnimateAtlasRenderer {
  public readonly atlas: ParsedAnimateAtlas;
  private readonly img: HTMLImageElement;
  private readonly spriteCache = new Map<string, HTMLCanvasElement>();
  public readonly idleBounds: BtaBounds;

  constructor(atlas: ParsedAnimateAtlas, img: HTMLImageElement) {
    this.atlas = atlas;
    this.img = img;
    this.idleBounds = atlas.symbols['Pico Idle Dance']
      ? computeSymbolBounds(atlas, 'Pico Idle Dance', 0)
      : computeTimelineBounds(atlas, atlas.rootTimeline, 0);
  }

  public getLabel(labelName: string): AtlasLabelRange | null {
    return this.atlas.labels[labelName] ?? null;
  }

  public getSymbolDuration(symbolName: string): number {
    return this.atlas.symbols[symbolName]?.duration ?? 1;
  }

  public measureRootBounds(frameIdx: number): BtaBounds {
    const clamped = Math.max(0, Math.min(this.atlas.rootDuration - 1, Math.floor(frameIdx)));
    return computeTimelineBounds(this.atlas, this.atlas.rootTimeline, clamped);
  }

  private getSpriteCanvas(sp: SpritemapEntry): HTMLCanvasElement {
    let cached = this.spriteCache.get(sp.name);
    if (cached) return cached;

    cached = document.createElement('canvas');
    if (sp.rotated) {
      cached.width = Math.max(1, sp.h);
      cached.height = Math.max(1, sp.w);
      const cctx = cached.getContext('2d');
      if (cctx) {
        cctx.translate(0, cached.height);
        cctx.rotate(-Math.PI / 2);
        cctx.drawImage(this.img, sp.x, sp.y, sp.w, sp.h, 0, 0, sp.w, sp.h);
      }
    } else {
      cached.width = Math.max(1, sp.w);
      cached.height = Math.max(1, sp.h);
      const cctx = cached.getContext('2d');
      if (cctx) {
        cctx.drawImage(this.img, sp.x, sp.y, sp.w, sp.h, 0, 0, sp.w, sp.h);
      }
    }
    this.spriteCache.set(sp.name, cached);
    return cached;
  }

  /**
   * Draws a root timeline frame anchored directly at the atlas's native origin `(originX, originY)`.
   * Used for Blazin' where Pico and Darnell share the exact same world fighting coordinate frame!
   */
  public drawRootFrameAtOrigin(
    ctx: CanvasRenderingContext2D,
    frameIdx: number,
    originX: number,
    originY: number,
    scale: number,
    alpha = 1
  ): void {
    const tl = this.atlas.rootTimeline;
    if (!tl || !this.img.complete || this.img.naturalWidth === 0) return;
    const clampedFrame = Math.max(0, Math.min(this.atlas.rootDuration - 1, Math.floor(frameIdx)));
    ctx.save();
    ctx.translate(originX, originY);
    ctx.scale(scale, scale);
    this.drawTimeline(ctx, tl, clampedFrame, alpha, 0);
    ctx.restore();
  }

  /**
   * Draws a named timeline label at `animTimeSec` (loops if `loop` is true, holds last frame otherwise).
   */
  public drawLabelAtOrigin(
    ctx: CanvasRenderingContext2D,
    labelName: string,
    animTimeSec: number,
    loop: boolean,
    originX: number,
    originY: number,
    scale: number,
    alpha = 1
  ): void {
    const label = this.atlas.labels[labelName] ?? this.atlas.labels['Idle'];
    if (!label) {
      this.drawRootFrameAtOrigin(ctx, 0, originX, originY, scale, alpha);
      return;
    }
    const fps = this.atlas.framerate || 24;
    const raw = Math.floor(animTimeSec * fps);
    const localIdx = loop
      ? ((raw % label.duration) + label.duration) % label.duration
      : Math.max(0, Math.min(label.duration - 1, raw));
    this.drawRootFrameAtOrigin(ctx, label.start + localIdx, originX, originY, scale, alpha);
  }

  private drawTimeline(
    ctx: CanvasRenderingContext2D,
    tl: RawBtaTimeline,
    frameIdx: number,
    parentAlpha: number,
    depth: number
  ): void {
    if (depth > 8 || !tl.L) return;
    const layers = tl.L;

    // Adobe Animate lists layers top-to-bottom (front-to-back); draw back-to-front.
    for (let li = layers.length - 1; li >= 0; li--) {
      const fr = findFrameAt(layers[li].FR, frameIdx);
      if (!fr || !fr.E) continue;
      const rel = frameIdx - (fr.I ?? 0);

      for (let ei = 0; ei < fr.E.length; ei++) {
        const el = fr.E[ei];
        if (el.ASI) {
          const sp = this.atlas.sprites[el.ASI.N];
          if (!sp) continue;
          const alphaMul = el.ASI.C?.AM ?? 1;
          const a = parentAlpha * alphaMul;
          if (a <= 0.01) continue;

          ctx.save();
          const lm = resolveMatrix(el.ASI.MX, el.ASI.M3D);
          if (lm) {
            ctx.transform(lm[0], lm[1], lm[2], lm[3], lm[4], lm[5]);
          }
          ctx.globalAlpha = Math.max(0, Math.min(1, a));
          const cached = this.getSpriteCanvas(sp);
          ctx.drawImage(cached, 0, 0);
          ctx.restore();
        } else if (el.SI) {
          const child = this.atlas.symbols[el.SI.SN];
          if (!child) continue;
          const alphaMul = el.SI.C?.AM ?? 1;
          const a = parentAlpha * alphaMul;
          if (a <= 0.01) continue;

          const childFrame = resolveSymbolFrame(
            el.SI.FF ?? 0,
            rel,
            child.duration,
            el.SI.LP
          );

          ctx.save();
          const lm = resolveMatrix(el.SI.MX, el.SI.M3D);
          if (lm) {
            ctx.transform(lm[0], lm[1], lm[2], lm[3], lm[4], lm[5]);
          }
          this.drawTimeline(ctx, child.timeline, childFrame, a, depth + 1);
          ctx.restore();
        }
      }
    }
  }

  public dispose(): void {
    this.spriteCache.clear();
  }
}
