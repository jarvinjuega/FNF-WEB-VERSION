import type {
  AtlasFrame,
  BfAnimName,
  DarnellAnimName,
  MomAnimName,
  PicoAnimName,
  SpriteAtlas,
} from './types';

/**
 * Exact prefix mapping between logical BF animation states and
 * the SubTexture prefixes inside BOYFRIEND_500af873.xml.
 */
export const BF_ANIM_PREFIXES: Record<BfAnimName, string> = {
  idle: 'BF idle dance',
  idleShaking: 'BF idle shaking',
  singLEFT: 'BF NOTE LEFT',
  singDOWN: 'BF NOTE DOWN',
  singUP: 'BF NOTE UP',
  singRIGHT: 'BF NOTE RIGHT',
  missLEFT: 'BF NOTE LEFT MISS',
  missDOWN: 'BF NOTE DOWN MISS',
  missUP: 'BF NOTE UP MISS',
  missRIGHT: 'BF NOTE RIGHT MISS',
  hey: 'BF HEY!!',
  hit: 'BF hit',
  preAttack: 'bf pre attack',
  attack: 'boyfriend attack',
  dodge: 'boyfriend dodge',
  dies: 'BF dies',
  deadLoop: 'BF Dead Loop',
  deadConfirm: 'BF Dead confirm',
};

/**
 * Per-animation pixel offsets in native sprite coordinates so that
 * switching from idle -> sing -> miss -> dies -> deadLoop -> deadConfirm
 * keeps Boyfriend's feet/mic grounded smoothly like official FNF.
 */
export const BF_ANIM_OFFSETS: Record<BfAnimName, { x: number; y: number }> = {
  idle: { x: 0, y: 0 },
  idleShaking: { x: 0, y: 0 },
  singLEFT: { x: -10, y: -4 },
  singDOWN: { x: 4, y: -2 },
  singUP: { x: 6, y: 12 },
  singRIGHT: { x: 18, y: -4 },
  missLEFT: { x: -8, y: 4 },
  missDOWN: { x: 4, y: 2 },
  missUP: { x: 6, y: 10 },
  missRIGHT: { x: 14, y: 2 },
  hey: { x: 0, y: 2 },
  hit: { x: -6, y: 6 },
  preAttack: { x: -10, y: -8 },
  attack: { x: 60, y: 10 },
  dodge: { x: -8, y: -4 },
  dies: { x: 0, y: 12 },
  deadLoop: { x: 0, y: 12 },
  deadConfirm: { x: 0, y: 12 },
};

function parseAttrNumber(attrs: Record<string, string>, key: string, fallback: number): number {
  const raw = attrs[key];
  if (raw === undefined) return fallback;
  const val = Number(raw);
  return Number.isFinite(val) ? val : fallback;
}

function parseAttributes(rawAttrs: string): Record<string, string> {
  const result: Record<string, string> = {};
  const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(rawAttrs)) !== null) {
    result[m[1]] = m[2];
  }
  return result;
}

/**
 * Parses a Sparrow v2 TextureAtlas XML string without requiring browser DOM APIs,
 * so it works identically in the browser and in Node.js unit tests.
 */
export function parseSparrowXml(xmlText: string): SpriteAtlas {
  const cleanXml = xmlText.replace(/^\uFEFF/, '');
  const imageMatch = /<TextureAtlas\b[^>]*\bimagePath="([^"]*)"/i.exec(cleanXml);
  const imagePath = imageMatch ? imageMatch[1] : '';

  const grouped: Record<string, Array<{ frame: AtlasFrame; index: number }>> = {};
  const subRe = /<SubTexture\b([^>]*?)\/?\s*>/gi;
  let m: RegExpExecArray | null;

  while ((m = subRe.exec(cleanXml)) !== null) {
    const attrs = parseAttributes(m[1]);
    const rawName = attrs['name'];
    if (!rawName) continue;
    const name = rawName.replace(/\.png$/i, '');

    const width = parseAttrNumber(attrs, 'width', 0);
    const height = parseAttrNumber(attrs, 'height', 0);
    const x = parseAttrNumber(attrs, 'x', 0);
    const y = parseAttrNumber(attrs, 'y', 0);
    const frameX = parseAttrNumber(attrs, 'frameX', 0);
    const frameY = parseAttrNumber(attrs, 'frameY', 0);
    const frameWidth = parseAttrNumber(attrs, 'frameWidth', width);
    const frameHeight = parseAttrNumber(attrs, 'frameHeight', height);

    // Strip trailing Sparrow frame index (e.g. "BF idle dance0013" or "Pico Hit Can0001.png")
    const numMatch = /(\d+)$/.exec(name);
    const prefix = numMatch ? name.slice(0, numMatch.index) : name;
    const index = numMatch ? Number(numMatch[1]) : 0;

    const frame: AtlasFrame = {
      name,
      x,
      y,
      width,
      height,
      frameX,
      frameY,
      frameWidth,
      frameHeight,
      rotated: attrs['rotated'] === 'true',
    };

    if (!grouped[prefix]) grouped[prefix] = [];
    grouped[prefix].push({ frame, index });
  }

  const animations: Record<string, AtlasFrame[]> = {};
  for (const [prefix, entries] of Object.entries(grouped)) {
    entries.sort((a, b) => a.index - b.index);
    animations[prefix] = entries.map((e) => e.frame);
  }

  return { imagePath, animations };
}

/**
 * Computes exact destination rect on canvas to draw a Sparrow frame anchored at
 * the bottom-center of its virtual (frameWidth x frameHeight) bounding box.
 */
export function getSparrowDrawRect(
  frame: AtlasFrame,
  anchorX: number,
  anchorY: number,
  scale: number,
  offsetX = 0,
  offsetY = 0
): { dx: number; dy: number; dw: number; dh: number } {
  // In Sparrow XML, frameX/frameY are negative left/top trims inside the original box.
  const localLeft = -frame.frameWidth / 2 - frame.frameX + offsetX;
  const localTop = -frame.frameHeight - frame.frameY + offsetY;
  return {
    dx: anchorX + localLeft * scale,
    dy: anchorY + localTop * scale,
    dw: frame.width * scale,
    dh: frame.height * scale,
  };
}

export function getBfFrames(atlas: SpriteAtlas, anim: BfAnimName): AtlasFrame[] {
  const prefix = BF_ANIM_PREFIXES[anim];
  return atlas.animations[prefix] ?? atlas.animations[BF_ANIM_PREFIXES.idle] ?? [];
}

/**
 * Exact case-sensitive SubTexture prefixes inside Pico_FNF_assetss_91bba3f3.xml.
 * Note lowercase "pico Up note" and "pico Up note miss"!
 */
export const PICO_ANIM_PREFIXES: Record<PicoAnimName, string> = {
  idle: 'Pico Idle Dance',
  idleShaking: 'Pico Idle Shaking',
  singLEFT: 'Pico NOTE LEFT',
  singDOWN: 'Pico Down Note',
  singUP: 'pico Up note',
  singRIGHT: 'Pico Note Right',
  missLEFT: 'Pico NOTE LEFT miss',
  missDOWN: 'Pico Down Note MISS',
  missUP: 'pico Up note miss',
  missRIGHT: 'Pico Note Right Miss',
  hey: 'Pico HEY',
  dodge: 'Pico dodge',
  reload: 'Pico gun reload',
  hitSprayCan: 'Pico hit spray can',
  shoot1: 'Pico shoot 1',
  shoot2: 'Pico shoot 2',
};

/**
 * Per-animation offsets in native unflipped Pico coordinates so idle, sing,
 * miss, and taunt animations stay firmly grounded on his feet.
 */
export const PICO_ANIM_OFFSETS: Record<PicoAnimName, { x: number; y: number }> = {
  idle: { x: -14, y: 1 },
  idleShaking: { x: -10, y: 1 },
  singLEFT: { x: 24, y: 0 },
  singDOWN: { x: 34, y: 20 },
  singUP: { x: -12, y: 12 },
  singRIGHT: { x: -24, y: 0 },
  missLEFT: { x: 24, y: 4 },
  missDOWN: { x: 34, y: 20 },
  missUP: { x: -12, y: 10 },
  missRIGHT: { x: -20, y: 4 },
  hey: { x: -10, y: 2 },
  dodge: { x: -12, y: 0 },
  reload: { x: -24, y: 6 },
  hitSprayCan: { x: -6, y: 2 },
  // Exact pixel-measured shoe anchors so Pico never teleports sideways/up when firing
  shoot1: { x: -192, y: 68 },
  shoot2: { x: -204, y: 54 },
};

export function getPicoFrames(atlas: SpriteAtlas, anim: PicoAnimName): AtlasFrame[] {
  const prefix = PICO_ANIM_PREFIXES[anim];
  return atlas.animations[prefix] ?? atlas.animations[PICO_ANIM_PREFIXES.idle] ?? [];
}

export function getPicoResolvedFrames(
  atlas: SpriteAtlas,
  anim: PicoAnimName
): { frames: AtlasFrame[]; resolvedAnim: PicoAnimName } {
  const prefix = PICO_ANIM_PREFIXES[anim];
  const exact = atlas.animations[prefix];
  if (exact && exact.length > 0) {
    return { frames: exact, resolvedAnim: anim };
  }
  return {
    frames: atlas.animations[PICO_ANIM_PREFIXES.idle] ?? [],
    resolvedAnim: 'idle',
  };
}

/**
 * Exact case-sensitive SubTexture prefixes inside darnell_dd4d16f3.xml.
 * Note lowercase "darnell pose left" and "darnell laugh"!
 */
export const DARNELL_ANIM_PREFIXES: Record<DarnellAnimName, string> = {
  idle: 'Darnell Idle',
  singLEFT: 'darnell pose left',
  singDOWN: 'Darnell Pose Down',
  singUP: 'Darnell pose up',
  singRIGHT: 'Darnell pose right',
  flameLEFT: 'Left Flame Loop',
  flameDOWN: 'Down Flame Loop',
  flameUP: 'Up Flame Loop',
  flameRIGHT: 'Right Flame Loop',
  missLEFT: 'Darnell Gets Pissed',
  missDOWN: 'Darnell Gets Pissed',
  missUP: 'Darnell Gets Pissed',
  missRIGHT: 'Darnell Gets Pissed',
  hey: 'darnell laugh',
  laugh: 'darnell laugh',
  pissed: 'Darnell Gets Pissed',
  lightCan: 'Darnell lighting can',
  kickCan: 'Darnell can kick up',
  kneeCan: 'Darnell knee action',
};

/**
 * Exact pixel-measured foot anchor offsets in native Darnell cell space so
 * Idle, Singing, Flame loops, Laugh, Light Can, Kick Can, and Knee Action
 * stay locked cleanly to the sidewalk/asphalt without drifting or floating.
 */
export const DARNELL_ANIM_OFFSETS: Record<DarnellAnimName, { x: number; y: number }> = {
  idle: { x: 19, y: 1 },
  singLEFT: { x: 29, y: 1 },
  singDOWN: { x: 13, y: 1 },
  singUP: { x: -7, y: 2 },
  singRIGHT: { x: -10, y: 2 },
  flameLEFT: { x: -3, y: 2 },
  flameDOWN: { x: 15, y: 2 },
  flameUP: { x: 3, y: 2 },
  flameRIGHT: { x: 35, y: 2 },
  missLEFT: { x: 19, y: 1 },
  missDOWN: { x: 19, y: 1 },
  missUP: { x: 19, y: 1 },
  missRIGHT: { x: 19, y: 1 },
  hey: { x: 17, y: 1 },
  laugh: { x: 17, y: 1 },
  pissed: { x: 19, y: 1 },
  lightCan: { x: 170, y: 32 },
  kickCan: { x: 115, y: 2 },
  kneeCan: { x: 9, y: 4 },
};

export function getDarnellFrames(atlas: SpriteAtlas, anim: DarnellAnimName): AtlasFrame[] {
  const prefix = DARNELL_ANIM_PREFIXES[anim];
  return atlas.animations[prefix] ?? atlas.animations[DARNELL_ANIM_PREFIXES.idle] ?? [];
}

/**
 * Exact case-sensitive SubTexture prefixes inside Mom_Assets_new_332b5721.xml.
 * Visually verified on Mom_Assets_new_5b833fbd.png:
 *   - "Mom Left Pose" (647x851, 10f) is the wide arm-out RIGHT pose facing Pico.
 *   - "Mom Pose Left" (502x793, 15f) is the leaning-back LEFT pose.
 */
export const MOM_ANIM_PREFIXES: Record<MomAnimName, string> = {
  idle: 'Mom Idle',
  singLEFT: 'Mom Pose Left',
  singDOWN: 'MOM DOWN POSE',
  singUP: 'Mom Up Pose',
  singRIGHT: 'Mom Left Pose',
  missLEFT: 'Mom Pose Left',
  missDOWN: 'MOM DOWN POSE',
  missUP: 'Mom Up Pose',
  missRIGHT: 'Mom Left Pose',
  hey: 'Mom Up Pose',
};

/**
 * Pixel-measured boot midpoint & heel offsets in native Mom cell space so
 * Mom stays firmly planted on the limo roof across every pose.
 */
export const MOM_ANIM_OFFSETS: Record<MomAnimName, { x: number; y: number }> = {
  idle: { x: 36, y: 2 },
  singLEFT: { x: 79, y: 2 },
  singDOWN: { x: 36, y: 3 },
  singUP: { x: -52, y: 8 },
  singRIGHT: { x: 142, y: 2 },
  missLEFT: { x: 79, y: 2 },
  missDOWN: { x: 36, y: 3 },
  missUP: { x: -52, y: 8 },
  missRIGHT: { x: 142, y: 2 },
  hey: { x: -52, y: 8 },
};

export function getMomFrames(atlas: SpriteAtlas, anim: MomAnimName): AtlasFrame[] {
  const prefix = MOM_ANIM_PREFIXES[anim];
  return atlas.animations[prefix] ?? atlas.animations[MOM_ANIM_PREFIXES.idle] ?? [];
}

/**
 * Exact SubTexture prefixes inside Pico_Shooting_80c30092.xml (after stripping .png suffix).
 */
export type PicoShootingAnimName = 'hitCan' | 'reload' | 'shootHipFull';

export const PICO_SHOOTING_PREFIXES: Record<PicoShootingAnimName, string> = {
  hitCan: 'Pico Hit Can',
  reload: 'Pico Reload',
  shootHipFull: 'Pico Shoot Hip Full',
};

export const PICO_SHOOTING_OFFSETS: Record<PicoShootingAnimName, { x: number; y: number }> = {
  hitCan: { x: -24, y: 12 },
  reload: { x: -16, y: 8 },
  shootHipFull: { x: -86, y: 86 },
};

export function getPicoShootingFrames(
  atlas: SpriteAtlas,
  anim: PicoShootingAnimName
): AtlasFrame[] {
  return atlas.animations[PICO_SHOOTING_PREFIXES[anim]] ?? [];
}

/**
 * Exact SubTexture prefixes inside Pico_Intro_4280c68a.xml.
 */
export type PicoIntroAnimName = 'pissed' | 'cock' | 'shootReturn';

export const PICO_INTRO_PREFIXES: Record<PicoIntroAnimName, string> = {
  pissed: 'Pico Gets Pissed',
  cock: 'cutscene cock',
  shootReturn: 'shoot and return',
};

export const PICO_INTRO_OFFSETS: Record<PicoIntroAnimName, { x: number; y: number }> = {
  pissed: { x: -14, y: 10 },
  cock: { x: -16, y: 10 },
  shootReturn: { x: -86, y: 92 },
};

export function getPicoIntroFrames(
  atlas: SpriteAtlas,
  anim: PicoIntroAnimName
): AtlasFrame[] {
  return atlas.animations[PICO_INTRO_PREFIXES[anim]] ?? [];
}


