import type { Difficulty, RankGrade } from './types';

export type ResultsRankKey = 'PERFECT' | 'EXCELLENT' | 'GREAT' | 'GOOD' | 'LOSS';

export const RESULTS_HEADER_XML_URL = '/assets/aistudio/results_18f57110.xml';
export const RESULTS_HEADER_PNG_URL = '/assets/aistudio/results_efeea14b.png';
export const RESULTS_TOP_BAR_URL = '/assets/aistudio/topBarBlack_dcd3fc03.png';

export const RESULTS_SOUND_SYSTEM_XML_URL = '/assets/aistudio/soundSystem_0ee28fd4.xml';
export const RESULTS_SOUND_SYSTEM_PNG_URL = '/assets/aistudio/soundSystem_8f693da5.png';

export const RESULTS_SCORE_POPIN_XML_URL = '/assets/aistudio/scorePopin_aebe159a.xml';
export const RESULTS_SCORE_POPIN_PNG_URL = '/assets/aistudio/scorePopin_5e0a118e.png';

export const RESULTS_SCORE_DIGITS_XML_URL = '/assets/aistudio/score-digital-numbers_d8e4e715.xml';
export const RESULTS_SCORE_DIGITS_PNG_URL = '/assets/aistudio/score-digital-numbers_d79003ff.png';

export const RESULTS_RATINGS_POPIN_XML_URL = '/assets/aistudio/ratingsPopin_51dbad77.xml';
export const RESULTS_RATINGS_POPIN_PNG_URL = '/assets/aistudio/ratingsPopin_80e04798.png';

export const RESULTS_TALLIE_NUM_XML_URL = '/assets/aistudio/tallieNumber_d3b49bce.xml';
export const RESULTS_TALLIE_NUM_PNG_URL = '/assets/aistudio/tallieNumber_c6b2884c.png';

export const RESULTS_HIGHSCORE_XML_URL = '/assets/aistudio/highscoreNew_762aed64.xml';
export const RESULTS_HIGHSCORE_PNG_URL = '/assets/aistudio/highscoreNew_79c3c08b.png';

export const RESULTS_CLEAR_TEXT_URL = '/assets/aistudio/clearPercentText_6eb67601.png';
export const RESULTS_CLEAR_TEXT_SMALL_URL = '/assets/aistudio/clearPercentTextSmall_e5bab270.png';

export const RESULTS_CLEAR_LEFT_XML_URL = '/assets/aistudio/clearPercentNumberLeft_6228c30a.xml';
export const RESULTS_CLEAR_LEFT_PNG_URL = '/assets/aistudio/clearPercentNumberLeft_f2e084c8.png';

export const RESULTS_CLEAR_RIGHT_XML_URL = '/assets/aistudio/clearPercentNumberRight_9c0700f2.xml';
export const RESULTS_CLEAR_RIGHT_PNG_URL = '/assets/aistudio/clearPercentNumberRight_0337cf75.png';

export const RESULTS_CLEAR_SMALL_XML_URL = '/assets/aistudio/clearPercentNumberSmall_bc4b2909.xml';
export const RESULTS_CLEAR_SMALL_PNG_URL = '/assets/aistudio/clearPercentNumberSmall_14a2ea82.png';

export const RESULTS_GF_GOOD_XML_URL = '/assets/aistudio/resultGirlfriendGOOD_f8c75809.xml';
export const RESULTS_GF_GOOD_PNG_URL = '/assets/aistudio/resultGirlfriendGOOD_6db8bd53.png';

export const RESULTS_DIFF_URLS: Record<Difficulty, string> = {
  easy: '/assets/aistudio/diff_easy_ac855f0f.png',
  normal: '/assets/aistudio/diff_normal_9fbe3723.png',
  hard: '/assets/aistudio/diff_hard_be01edbb.png',
  erect: '/assets/aistudio/diff_erect_692b7353.png',
  nightmare: '/assets/aistudio/diff_nightmare_e5aa7f58.png',
};

export const RESULTS_RANK_SCROLL_URLS: Record<ResultsRankKey, string> = {
  PERFECT: '/assets/aistudio/rankScrollPERFECT_d565301d.png',
  EXCELLENT: '/assets/aistudio/rankScrollEXCELLENT_b7231ce3.png',
  GREAT: '/assets/aistudio/rankScrollGREAT_7e95b617.png',
  GOOD: '/assets/aistudio/rankScrollGOOD_cf38bc8c.png',
  LOSS: '/assets/aistudio/rankScrollLOSS_d62cd97d.png',
};

export const RESULTS_RANK_TEXT_URLS: Record<ResultsRankKey, string> = {
  PERFECT: '/assets/aistudio/rankTextPERFECT_bd942b95.png',
  EXCELLENT: '/assets/aistudio/rankTextEXCELLENT_841ed017.png',
  GREAT: '/assets/aistudio/rankTextGREAT_5a85b450.png',
  GOOD: '/assets/aistudio/rankTextGOOD_d4b1e1d5.png',
  LOSS: '/assets/aistudio/rankTextLOSS_b92d2ec2.png',
};

export interface ResultsAtlasDef {
  animUrl: string;
  mapUrl: string;
  pngUrl: string;
  introLabel?: string;
  loopLabel?: string;
  /** Default sample frame to compute stable bounding box */
  boundsFrame: number;
}

export const RESULTS_BF_ATLASES: Record<ResultsRankKey, ResultsAtlasDef> = {
  PERFECT: {
    animUrl: '/assets/aistudio/Animation_041092c3.json',
    mapUrl: '/assets/aistudio/spritemap1_c81c494d.json',
    pngUrl: '/assets/aistudio/spritemap1_5cd0a34a.png',
    introLabel: 'INTRO',
    loopLabel: 'LOOP START',
    boundsFrame: 138,
  },
  EXCELLENT: {
    animUrl: '/assets/aistudio/Animation_6e5f7de5.json',
    mapUrl: '/assets/aistudio/spritemap1_f5c4ea1f.json',
    pngUrl: '/assets/aistudio/spritemap1_23677f23.png',
    boundsFrame: 60,
  },
  GREAT: {
    animUrl: '/assets/aistudio/Animation_a23d1649.json',
    mapUrl: '/assets/aistudio/spritemap1_efa988a3.json',
    pngUrl: '/assets/aistudio/spritemap1_c49804af.png',
    introLabel: 'INTRO',
    loopLabel: 'LOOP',
    boundsFrame: 18,
  },
  GOOD: {
    animUrl: '/assets/aistudio/Animation_372e1f35.json',
    mapUrl: '/assets/aistudio/spritemap1_18205602.json',
    pngUrl: '/assets/aistudio/spritemap1_75130e24.png',
    boundsFrame: 30,
  },
  LOSS: {
    animUrl: '/assets/aistudio/Animation_21bf0740.json',
    mapUrl: '/assets/aistudio/spritemap1_b15e3a53.json',
    pngUrl: '/assets/aistudio/spritemap1_dfb0ea91.png',
    introLabel: 'Intro',
    loopLabel: 'Loop Start',
    boundsFrame: 160,
  },
};

export const RESULTS_BF_HEARTS_ATLAS: ResultsAtlasDef = {
  animUrl: '/assets/aistudio/Animation_b3b2b526.json',
  mapUrl: '/assets/aistudio/spritemap1_4abe77f2.json',
  pngUrl: '/assets/aistudio/spritemap1_ac5eaed0.png',
  introLabel: 'INTRO',
  loopLabel: 'LOOP START',
  boundsFrame: 50,
};

export const RESULTS_BF_GREAT_GF_ATLAS: ResultsAtlasDef = {
  animUrl: '/assets/aistudio/Animation_d23f29c3.json',
  mapUrl: '/assets/aistudio/spritemap1_f635e1a6.json',
  pngUrl: '/assets/aistudio/spritemap1_92686335.png',
  introLabel: 'INTRO',
  loopLabel: 'LOOP',
  boundsFrame: 12,
};

export const RESULTS_PICO_ATLASES: Record<ResultsRankKey, ResultsAtlasDef> = {
  PERFECT: {
    animUrl: '/assets/aistudio/Animation_bedffa59.json',
    mapUrl: '/assets/aistudio/spritemap1_00998a82.json',
    pngUrl: '/assets/aistudio/spritemap1_4682db3b.png',
    introLabel: 'INTRO',
    loopLabel: 'LOOP START',
    boundsFrame: 100,
  },
  EXCELLENT: {
    // Uses Pico Great / celebratory pose if dedicated Pico Excellent isn't in bundle
    animUrl: '/assets/aistudio/Animation_93b0163c.json',
    mapUrl: '/assets/aistudio/spritemap1_e08db0d4.json',
    pngUrl: '/assets/aistudio/spritemap1_404d4c5b.png',
    introLabel: 'intro',
    loopLabel: 'loop',
    boundsFrame: 60,
  },
  GREAT: {
    animUrl: '/assets/aistudio/Animation_93b0163c.json',
    mapUrl: '/assets/aistudio/spritemap1_e08db0d4.json',
    pngUrl: '/assets/aistudio/spritemap1_404d4c5b.png',
    introLabel: 'intro',
    loopLabel: 'loop',
    boundsFrame: 60,
  },
  GOOD: {
    animUrl: '/assets/aistudio/Animation_1aa9d635.json',
    mapUrl: '/assets/aistudio/spritemap1_247ea4da.json',
    pngUrl: '/assets/aistudio/spritemap1_0faafa66.png',
    introLabel: 'intro',
    loopLabel: 'loop',
    boundsFrame: 60,
  },
  LOSS: {
    animUrl: '/assets/aistudio/Animation_82fb3872.json',
    mapUrl: '/assets/aistudio/spritemap1_b17c963d.json',
    pngUrl: '/assets/aistudio/spritemap1_688ca1ab.png',
    boundsFrame: 60,
  },
};

export const RESULTS_TICKLE_ATLAS: ResultsAtlasDef = {
  animUrl: '/assets/aistudio/Animation_d239e349.json',
  mapUrl: '/assets/aistudio/spritemap1_ea50cbd7.json',
  pngUrl: '/assets/aistudio/spritemap1_548b4e90.png',
  introLabel: 'INTRO',
  loopLabel: 'LOOP',
  boundsFrame: 24,
};

export function getResultsRankKey(rank: RankGrade, accuracy: number): ResultsRankKey {
  if (rank === 'S+' || accuracy >= 99.9) return 'PERFECT';
  if (rank === 'S' || accuracy >= 90) return 'EXCELLENT';
  if (rank === 'A' || accuracy >= 80) return 'GREAT';
  if (rank === 'B' || rank === 'C' || accuracy >= 60) return 'GOOD';
  return 'LOSS';
}

export function getResultsRankAccent(key: ResultsRankKey): string {
  switch (key) {
    case 'PERFECT':
      return '#facc15';
    case 'EXCELLENT':
      return '#38bdf8';
    case 'GREAT':
      return '#4ade80';
    case 'GOOD':
      return '#a78bfa';
    case 'LOSS':
      return '#fb7185';
  }
}

export function getResultsRankBackdrop(key: ResultsRankKey): { top: string; bottom: string } {
  switch (key) {
    case 'PERFECT':
      return { top: '#fecf3d', bottom: '#f59e0b' };
    case 'EXCELLENT':
      return { top: '#facc15', bottom: '#ea580c' };
    case 'GREAT':
      return { top: '#f9d423', bottom: '#d97706' };
    case 'GOOD':
      return { top: '#fbbf24', bottom: '#c2410c' };
    case 'LOSS':
      return { top: '#fb923c', bottom: '#9f1239' };
  }
}
