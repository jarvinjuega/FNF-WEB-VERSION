import type { AlbumId } from './types';

export const FREEPLAY_DJ_BF_ASSETS = {
  animUrl: '/assets/aistudio/Animation_09f726c9.json',
  mapUrl: '/assets/aistudio/spritemap1_165d9c63.json',
  pngUrl: '/assets/aistudio/spritemap1_e2b497ce.png',
};

export const FREEPLAY_DJ_PICO_ASSETS = {
  animUrl: '/assets/aistudio/Animation_f7a4d607.json',
  mapUrl: '/assets/aistudio/spritemap1_5b9fcbd1.json',
  pngUrl: '/assets/aistudio/spritemap1_a2da110c.png',
};

export const FREEPLAY_CARD_BF_ASSETS = {
  animUrl: '/assets/aistudio/Animation_f8bbc92e.json',
  mapUrl: '/assets/aistudio/spritemap1_37f54679.json',
  pngUrl: '/assets/aistudio/spritemap1_ddfec355.png',
};

export const FREEPLAY_CARD_PICO_ASSETS = {
  animUrl: '/assets/aistudio/Animation_12af799d.json',
  mapUrl: '/assets/aistudio/spritemap1_6644c15f.json',
  pngUrl: '/assets/aistudio/spritemap1_ba6cc290.png',
};

export const FREEPLAY_CAPSULE_BF = {
  xmlUrl: '/assets/aistudio/freeplayCapsule_6c20ebc8.xml',
  pngUrl: '/assets/aistudio/freeplayCapsule_161de24b.png',
};

export const FREEPLAY_CAPSULE_PICO = {
  xmlUrl: '/assets/aistudio/freeplayCapsule_pico_22d3fdd9.xml',
  pngUrl: '/assets/aistudio/freeplayCapsule_pico_e84c06f6.png',
};

export const FREEPLAY_PICO_BACKING = {
  topLoopXml: '/assets/aistudio/topLoop_9247d619.xml',
  topLoopPng: '/assets/aistudio/topLoop_fc4d987f.png',
  middleLoopPng: '/assets/aistudio/middleLoop_fed63854.png',
  lowerLoopPng: '/assets/aistudio/lowerLoop_bbc1b449.png',
  blueBarPng: '/assets/aistudio/blueBar_60d4bc79.png',
  glowPng: '/assets/aistudio/glow_fc639bf0.png',
};

export const FREEPLAY_ALBUM_ROLL_ASSETS = {
  animUrl: '/assets/aistudio/Animation_aca5f202.json',
  mapUrl: '/assets/aistudio/spritemap1_d0ed1aa9.json',
  pngUrl: '/assets/aistudio/spritemap1_09f9a9de.png',
};

export const FREEPLAY_ALBUMS: Record<
  Exclude<AlbumId, 'qt-vol2'>,
  { coverUrl: string; textXmlUrl: string; textPngUrl: string; rotatedText?: boolean }
> = {
  volume1: {
    coverUrl: '/assets/aistudio/volume1_a8f43b68.png',
    textXmlUrl: '/assets/aistudio/volume1-text_17df1215.xml',
    textPngUrl: '/assets/aistudio/volume1-text_715ef754.png',
  },
  volume2: {
    coverUrl: '/assets/aistudio/volume2_6a0a9b4d.png',
    textXmlUrl: '/assets/aistudio/volume2-text_8eaa5cce.xml',
    textPngUrl: '/assets/aistudio/volume2-text_f5967e60.png',
  },
  volume3: {
    coverUrl: '/assets/aistudio/volume3_bc7614a8.png',
    textXmlUrl: '/assets/aistudio/volume3-text_b39e4ea7.xml',
    textPngUrl: '/assets/aistudio/volume3-text_2c07e5ba.png',
  },
  volume4: {
    coverUrl: '/assets/aistudio/volume4_991883c0.png',
    textXmlUrl: '/assets/aistudio/volume4-text_36e47f16.xml',
    textPngUrl: '/assets/aistudio/volume4-text_e2960e2e.png',
  },
  expansion1: {
    coverUrl: '/assets/aistudio/expansion1_9209b20a.png',
    textXmlUrl: '/assets/aistudio/expansion1-text_0442f9d4.xml',
    textPngUrl: '/assets/aistudio/expansion1-text_8cec012a.png',
  },
  expansion2: {
    coverUrl: '/assets/aistudio/expansion2_a7e451c0.png',
    textXmlUrl: '/assets/aistudio/expansion2-text_c8a49b3e.xml',
    textPngUrl: '/assets/aistudio/expansion2-text_dca6962d.png',
  },
  spaghetti: {
    coverUrl: '/assets/aistudio/spaghetti_bb24b40b.png',
    textXmlUrl: '/assets/aistudio/spaghetti-text_c48d67ab.xml',
    textPngUrl: '/assets/aistudio/spaghetti-text_4df01ddb.png',
    rotatedText: true,
  },
};

export const GF_MENU_ASSETS = {
  animUrl: '/assets/aistudio/Animation_df0e37e7.json',
  mapUrl: '/assets/aistudio/spritemap1_ab739d49.json',
  pngUrl: '/assets/aistudio/spritemap1_cbfe8ddc.png',
};

export const NENE_ASSETS = {
  animUrl: '/assets/aistudio/Animation_0959d81b.json',
  mapUrl: '/assets/aistudio/spritemap1_fc130e95.json',
  pngUrl: '/assets/aistudio/spritemap1_16a643df.png',
};

export interface SimpleSubTexture {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  frameX: number;
  frameY: number;
  frameWidth: number;
  frameHeight: number;
  rotated: boolean;
}

export function parseSimpleSparrowMap(xmlText: string): SimpleSubTexture[] {
  const clean = xmlText.replace(/^\uFEFF/, '');
  const out: SimpleSubTexture[] = [];
  const re = /<SubTexture\b([^>]*?)\/?\s*>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean)) !== null) {
    const rawAttrs = m[1];
    const attrs: Record<string, string> = {};
    const are = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*"([^"]*)"/g;
    let am: RegExpExecArray | null;
    while ((am = are.exec(rawAttrs)) !== null) {
      attrs[am[1]] = am[2];
    }
    const name = attrs['name'];
    if (!name) continue;
    const width = Number(attrs['width'] ?? 0);
    const height = Number(attrs['height'] ?? 0);
    out.push({
      name,
      x: Number(attrs['x'] ?? 0),
      y: Number(attrs['y'] ?? 0),
      width,
      height,
      frameX: Number(attrs['frameX'] ?? 0),
      frameY: Number(attrs['frameY'] ?? 0),
      frameWidth: Number(attrs['frameWidth'] ?? width),
      frameHeight: Number(attrs['frameHeight'] ?? height),
      rotated: attrs['rotated'] === 'true',
    });
  }
  return out;
}
