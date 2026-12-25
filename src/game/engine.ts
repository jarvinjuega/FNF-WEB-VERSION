import { DEFAULT_TRACK_VOLUMES, FnFAudioEngine } from './audioEngine';
import { type CustomModRecord, getCustomMod } from './modStore';
import {
  type PsychChartJson,
  type PsychEventsJson,
  evaluateCameraEvents,
  evaluateCinematicEvents,
  parseChartJson,
  parsePsychEvents,
  songTimeToBeat,
} from './chartParser';
import {
  ParticlePool,
  type RatingPopup,
  type RealNoteAtlas,
  buildRealNoteAtlas,
  drawArrowShape,
  drawRatingPopup,
  drawSustainTail,
} from './noteRenderer';
import {
  GHOST_MISS_HEALTH_DELTA,
  JUDGMENT_HEALTH_DELTA,
  JUDGMENT_SCORES,
  MAX_HEALTH,
  START_HEALTH,
  applyHealthDelta,
  calculateAccuracy,
  calculateRank,
  collectMissedNotes,
  computeEffectiveScrollPxPerMs,
  findBestNoteHit,
  isPlayerDead,
  laneToBfMissAnim,
  laneToBfSingAnim,
  laneToPicoMissAnim,
  laneToPicoSingAnim,
  stepSideHolds,
} from './rules';
import {
  BF_ANIM_OFFSETS,
  PICO_ANIM_OFFSETS,
  getBfFrames,
  getPicoResolvedFrames,
  getSparrowDrawRect,
  parseSparrowXml,
} from './sparrowParser';
import {
  drawDarnellSprite,
} from './darnellRenderer';
import {
  type LimoStageAtlases,
  type LimoStageImages,
  LimoStageState,
  getLimoStageMetrics,
  renderLimoStageBackground,
  renderLimoStageForeground,
} from './limoStageRenderer';
import { drawMomSprite } from './momRenderer';
import { drawDadSprite } from './dadRenderer';
import {
  type MainStageErectAssets,
  clearMainStageErectCaches,
  drawMainStageErectBackground,
  drawMainStageErectForeground,
} from './mainStageErectRenderer';
import {
  drawPicoNeneDeathSprite,
  drawPicoNeneSprite,
} from './picoNeneRenderer';
import { NENE_ASSETS, parseSimpleSparrowMap } from './freeplayAssets';
import {
  QT_STAGE_IMAGE_URLS,
  QT_STAGE_XML_URLS,
  type QtStageAssets,
  drawKbSprite,
  drawQtStageBackground,
  drawQtStageForeground,
} from './qtStageRenderer';
import {
  BLISSFUL_STAGE_IMAGE_URLS,
  BLISSFUL_STAGE_XML_URLS,
  type BlissfulStageAssets,
  createEmptyBlissfulStageAssets,
  drawBlissfulStageBackground,
  drawBlissfulStageForeground,
} from './blissfulStageRenderer';
import {
  BF_OBLITERATED_ATLAS_URLS,
  type BfQtSpecialAnimName,
  KB_DUO_ATLAS_URLS,
  KB_ERECT_INTRO_ATLAS_URLS,
  NENE_BLISSFUL_ATLAS_URLS,
  type NeneBlissfulAnimName,
  PICO_BLISSFUL_ATLAS_URLS,
  type PicoBlissfulAnimName,
  QT_DANCE_ATLAS_URLS,
  QT_V2_ATLAS_URLS,
  type QtCharacterAtlasBundle,
  type QtV2AnimName,
  createEmptyQtCharacterBundle,
  disposeQtCharacterBundle,
  drawBfQtSpecialAtlas,
  drawKbDuoAtlas,
  drawKbIntroAtlas,
  drawNeneBlissfulAtlas,
  drawPicoBlissfulAtlas,
  drawQtDanceAtlas,
  drawQtV2Atlas,
  loadSingleAnimateAtlas,
} from './qtCharacters';
import {
  BF_DARK_ATLAS_URLS,
  BF_FAKE_DEATH_ATLAS_URLS,
  type BfDarkAnimName,
  GF_DARK_ATLAS_URLS,
  type GfDarkAnimName,
  type SpookyCharacterBundle,
  type SpookyDarkAnimName,
  createEmptySpookyCharacterBundle,
  disposeSpookyCharacterBundle,
  drawBfDarkAtlas,
  drawBfFakeDeathAtlas,
  drawGfDarkAtlas,
  drawSpookyDarkSprite,
  loadSpookyDarkSparrow,
  loadStandardOrBtaAtlas,
} from './spookyCharacters';
import {
  drawSpookyMansionBackground,
  drawSpookyMansionForeground,
} from './spookyStageRenderer';
import { type NeneAnimLabel, drawNeneSprite } from './neneRenderer';
import { type GfAnimLabel, drawGfSprite, loadGfRenderer } from './gfRenderer';
import {
  type TankmanAtlasBundle,
  drawTankmanEndingFrame,
  drawTankmanSprite,
} from './tankmanRenderer';
import {
  type TankmanBattlefieldAssets,
  drawTankmanBattlefieldBackground,
  drawTankmanBattlefieldForeground,
} from './tankmanBattlefieldRenderer';
import {
  type Tank7StageAssets,
  createEmptyTank7Assets,
  drawBfHoldingGfSprite,
  drawGfTankmenSprite,
  drawTank7StageBackground,
  drawTank7StageForeground,
  loadTank7Assets,
} from './tank7StageRenderer';
import {
  type SpaghettiAnimState,
  type SpaghettiMemberId,
  type SpaghettiSingerMode,
  type SpaghettiStageBundle,
  createEmptySpaghettiBundle,
  createInitialSpaghettiAnimState,
  disposeSpaghettiBundle,
  drawSpaghettiPicoAllInOne,
  drawSpaghettiStageBackground,
  drawSpaghettiStageForeground,
  loadSpaghettiBundle,
  stepSpaghettiAnimState,
} from './spaghettiStageRenderer';
import {
  type GarcelloAnimState,
  type GarcelloStageBundle,
  createEmptyGarcelloBundle,
  createInitialGarcelloAnimState,
  disposeGarcelloBundle,
  drawGarcelloStageBackground,
  drawGarcelloStageCharacters,
  drawGarcelloStageForeground,
  loadGarcelloBundle,
  stepGarcelloAnimState,
  triggerGarcelloSing,
  triggerNervesEvent,
  triggerNervesPicoSing,
} from './garcelloStageRenderer';
import { type SrtCue, getActiveSrtText, parseSrt } from './srtParser';
import {
  STREET_STOP_LINE_LANE0,
  STREET_STOP_LINE_LANE1,
  type BulletTracer,
  type FlyingSprayCan,
  type HighwayCar,
  type PhillyStreetsAssets,
  type TrafficPhase,
  clearPhillyStreetsCaches,
  drawBulletTracer,
  drawFlyingSprayCan,
  drawPhillyRain,
  drawPhillyStreetsStage,
  getPhillyStreetsMetrics,
} from './phillyStreetsRenderer';
import {
  AnimateAtlasRenderer,
  type RawBtaAnimationJson,
  type RawSpritemapJson,
  parseAnimateAtlas,
  parseJsonWithBom,
} from './animateAtlas';
import { BlazinChoreographer } from './blazinRenderer';
import { drawBlazinStageBackground } from './blazinStageRenderer';
import { drawPicoFallback } from './picoFallback';
import {
  SONG_LIST,
  WEEKS,
  getSongConfig,
  getSongsForPlayableChar,
  isPicoSong,
  isValidSongId,
  normalizeDifficultyForSong,
} from './songs';
import { type PhillyStageAssets, clearStageCaches, drawPhillyStage } from './stageRenderer';
import {
  PICO_INTRO_OFFSETS,
  PICO_SHOOTING_OFFSETS,
  type PicoIntroAnimName,
  type PicoShootingAnimName,
  getPicoIntroFrames,
  getPicoShootingFrames,
} from './sparrowParser';
import type {
  ActiveModHudSummary,
  BfAnimName,
  CursorSkin,
  CutsceneState,
  DadAnimName,
  DarnellAnimName,
  DeathSubPhase,
  Difficulty,
  GameMode,
  GamePhase,
  GameSettings,
  HudSnapshot,
  Judgment,
  LaneIndex,
  LoadProgress,
  MomAnimName,
  OpponentCharId,
  ParsedChart,
  PicoAnimName,
  PicoNeneAnimName,
  PlayableCharFilter,
  PlayerCharId,
  PlayerStats,
  RawChartEvent,
  RawChartJson,
  RankGrade,
  RatingCounts,
  ScrollDirection,
  SongId,
  SpriteAtlas,
  StageId,
  TankmanAnimName,
  TrackVolumes,
  WeekId,
} from './types';

const BEST_SCORE_STORAGE_PREFIX = 'blammed-erect-best-v1:';
const SONG_RANKS_STORAGE_KEY = 'blammed-erect-song-ranks-v1';
const SETTINGS_STORAGE_KEY = 'blammed-erect-settings-v4';

const RANK_PRIORITY: Record<RankGrade, number> = {
  'S+': 7,
  S: 6,
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  F: 1,
};

const BF_XML_URL = '/assets/aistudio/BOYFRIEND_500af873.xml';
const BF_PNG_URL = '/assets/aistudio/BOYFRIEND_5186ed54.png';
const PICO_XML_URL = '/assets/aistudio/Pico_FNF_assetss_ca616e41.xml';
const PICO_PNG_URL = '/assets/aistudio/Pico_FNF_assetss_f209cddb.png';
const PICO_SHOOTING_XML_URL = '/assets/aistudio/Pico_Shooting_80c30092.xml';
const PICO_SHOOTING_PNG_URL = '/assets/aistudio/Pico_Shooting_5fa16b4b.png';
const PICO_INTRO_XML_URL = '/assets/aistudio/Pico_Intro_4280c68a.xml';
const PICO_INTRO_PNG_URL = '/assets/aistudio/Pico_Intro_addaa431.png';
const PICO_BLAZIN_ANIM_URL = '/assets/aistudio/Animation_8896a6bb.json';
const PICO_BLAZIN_MAP_URL = '/assets/aistudio/spritemap1_8506c8b6.json';
const PICO_BLAZIN_PNG_URL = '/assets/aistudio/spritemap1_12d7b4d0.png';
const DARNELL_BLAZIN_ANIM_URL = '/assets/aistudio/Animation_8696d537.json';
const DARNELL_BLAZIN_MAP_URL = '/assets/aistudio/spritemap1_76d15d07.json';
const DARNELL_BLAZIN_PNG_URL = '/assets/aistudio/spritemap1_a31e3a97.png';
const PICO_DEATH_ANIM_URL = '/assets/aistudio/Animation_43c03f07.json';
const PICO_DEATH_MAP_URL = '/assets/aistudio/spritemap1_5de0d697.json';
const PICO_DEATH_PNG_URL = '/assets/aistudio/spritemap1_b57b38a8.png';
const DARNELL_XML_URL = '/assets/aistudio/darnell_dd4d16f3.xml';
const DARNELL_PNG_URL = '/assets/aistudio/darnell_c9ce8f30.png';
const MOM_XML_URL = '/assets/aistudio/Mom_Assets_new_332b5721.xml';
const MOM_PNG_URL = '/assets/aistudio/Mom_Assets_new_5b833fbd.png';
const DAD_ANIM_URL = '/assets/aistudio/Animation_ac2f23c5.json';
const DAD_MAP_URL = '/assets/aistudio/spritemap1_83f5737e.json';
const DAD_PNG_URL = '/assets/aistudio/spritemap1_b444e7a3.png';

// Stress (Pico Mix) — Tankman Battlefield, Pico holding Nene, Tankman, Death, Ending, Subtitles
const STRESS_BG_URL = '/assets/aistudio/bg_ae3d233b.png';
const STRESS_BRICKS_URL = '/assets/aistudio/bricksGround_07cd9236.png';
const PICO_NENE_ANIM_URL = '/assets/aistudio/Animation_921377c9.json';
const PICO_NENE_MAP_URL = '/assets/aistudio/spritemap1_011f1306.json';
const PICO_NENE_PNG_URL = '/assets/aistudio/spritemap1_58a797a8.png';
const PICO_NENE_DEATH_ANIM_URL = '/assets/aistudio/Animation_30968b71.json';
const PICO_NENE_DEATH_MAP_URL = '/assets/aistudio/spritemap1_a3e48fe3.json';
const PICO_NENE_DEATH_PNG_URL = '/assets/aistudio/spritemap1_a4a188a5.png';
const TANKMAN_BASIC_ANIM_URL = '/assets/aistudio/Animation_6a45c074.json';
const TANKMAN_BASIC_MAP_URL = '/assets/aistudio/spritemap1_86086810.json';
const TANKMAN_BASIC_PNG_URL = '/assets/aistudio/spritemap1_01c15b7c.png';
const TANKMAN_BLOODY_ANIM_URL = '/assets/aistudio/Animation_f1156894.json';
const TANKMAN_BLOODY_MAP_URL = '/assets/aistudio/spritemap1_4d74c494.json';
const TANKMAN_BLOODY_PNG_URL = '/assets/aistudio/spritemap1_c6322c69.png';
const TANKMAN_WEEK7_ANIM_URL = '/assets/aistudio/Animation_97fe5116.json';
const TANKMAN_WEEK7_MAP_URL = '/assets/aistudio/spritemap1_35d6fc71.json';
const TANKMAN_WEEK7_PNG_URL = '/assets/aistudio/spritemap1_95eef31d.png';
const TANKMAN_ENDING_ANIM_URL = '/assets/aistudio/Animation_e5a4ee52.json';
const TANKMAN_ENDING_MAP_URL = '/assets/aistudio/spritemap1_08e2a538.json';
const TANKMAN_ENDING_PNG_URL = '/assets/aistudio/spritemap1_52001e8f.png';
const STRESS_LYRICS_SRT_URL = '/assets/aistudio/song-lyrics-pico_19d79183.srt';
const STRESS_END_SRT_URL = '/assets/aistudio/end-cutscene-pico_5e94f477.srt';
const PLAYABLE_CHAR_STORAGE_KEY = 'fnf-playable-char-v1';

const NOTES_PNG_URL = '/assets/aistudio/images_c41aa519.png';

const MAIN_STAGE_ERECT_IMAGE_URLS: Record<
  Exclude<keyof MainStageErectAssets, 'crowdAtlas'>,
  string
> = {
  bg: '/assets/aistudio/bg_306f1065.png',
  crowdImg: '/assets/aistudio/crowd_54181bbf.png',
  server: '/assets/aistudio/server_8b816234.png',
  lights: '/assets/aistudio/lights_fd8db80f.png',
  lightAbove: '/assets/aistudio/lightAbove_7d3bdddb.png',
  brightLightSmall: '/assets/aistudio/brightLightSmall_493d14f1.png',
  lightred: '/assets/aistudio/lightred_db4a5ab1.png',
  lightgreen: '/assets/aistudio/lightgreen_1ee51e99.png',
  orangeLight: '/assets/aistudio/orangeLight_2219005e.png',
};
const MAIN_STAGE_ERECT_CROWD_XML_URL = '/assets/aistudio/crowd_a62c2742.xml';

const LIMO_IMAGE_URLS: Record<keyof LimoStageImages, string> = {
  sunset: '/assets/aistudio/limoSunset_e538343f.png',
  mistBack: '/assets/aistudio/mistBack_40b21211.png',
  mistMid: '/assets/aistudio/mistMid_ef17a79e.png',
  mistFront: '/assets/aistudio/mistFront_481b4229.png',
  shootingStarImg: '/assets/aistudio/shooting_star_2adac42b.png',
  bgLimoImg: '/assets/aistudio/bgLimo_fa79f3cb.png',
  limoDriveImg: '/assets/aistudio/limoDrive_8d1b8091.png',
};

const LIMO_XML_URLS: Record<keyof LimoStageAtlases, string> = {
  shootingStar: '/assets/aistudio/shooting_star_454bb365.xml',
  bgLimo: '/assets/aistudio/bgLimo_da9c6eca.xml',
  limoDrive: '/assets/aistudio/limoDrive_4ed8de92.xml',
};

const STAGE_URLS: Record<keyof PhillyStageAssets, string> = {
  sky: '/assets/aistudio/sky_07bb8171.png',
  city: '/assets/aistudio/city_8bdd1791.png',
  win: '/assets/aistudio/win_dd3ece97.png',
  behindTrain: '/assets/aistudio/behindTrain_ae3b74d9.png',
  train: '/assets/aistudio/train_895c6bca.png',
  street: '/assets/aistudio/street_c759bd4b.png',
};

const STREETS_IMAGE_URLS: Record<
  Exclude<keyof PhillyStreetsAssets, 'trafficAtlas' | 'carsAtlas' | 'paperAtlas'>,
  string
> = {
  skybox: '/assets/aistudio/phillySkybox_1fd63925.png',
  skyline: '/assets/aistudio/phillySkyline_b6364658.png',
  foregroundCity: '/assets/aistudio/phillyForegroundCity_4ce69131.png',
  construction: '/assets/aistudio/phillyConstruction_fa446cdf.png',
  smog: '/assets/aistudio/phillySmog_7f5441b4.png',
  highway: '/assets/aistudio/phillyHighway_61608f17.png',
  highwayLights: '/assets/aistudio/phillyHighwayLights_8b2e036d.png',
  highwayLightsLightmap: '/assets/aistudio/phillyHighwayLights_lightmap_381a9685.png',
  foreground: '/assets/aistudio/phillyForeground_8462309f.png',
  puddle: '/assets/aistudio/puddle_91fef4d3.png',
  trafficImg: '/assets/aistudio/phillyTraffic_d112fef0.png',
  trafficLightmap: '/assets/aistudio/phillyTraffic_lightmap_07f3dcba.png',
  carsImg: '/assets/aistudio/phillyCars_314558f1.png',
  mistBack: '/assets/aistudio/mistBack_578aa79b.png',
  mistMid: '/assets/aistudio/mistMid_026439d7.png',
  mistFront: '/assets/aistudio/mistFront_e239d369.png',
  paperImg: '/assets/aistudio/paper_fa16d473.png',
};

const PHILLY_TRAFFIC_XML_URL = '/assets/aistudio/phillyTraffic_b6205d95.xml';
const PHILLY_CARS_XML_URL = '/assets/aistudio/phillyCars_eb4e34d5.xml';
const PHILLY_PAPER_XML_URL = '/assets/aistudio/paper_6cdb24ad.xml';

const KEY_TO_LANE_WASD: Record<string, LaneIndex> = {
  KeyA: 0,
  KeyS: 1,
  KeyW: 2,
  KeyD: 3,
};

const KEY_TO_LANE_ARROWS: Record<string, LaneIndex> = {
  ArrowLeft: 0,
  ArrowDown: 1,
  ArrowUp: 2,
  ArrowRight: 3,
};

const KEY_TO_LANE_ALL: Record<string, LaneIndex> = {
  ...KEY_TO_LANE_ARROWS,
  ...KEY_TO_LANE_WASD,
};

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  songId: 'blammed-erect',
  gameMode: '1p',
  difficulty: 'erect',
  scrollDirection: 'upscroll',
  scrollSpeedMultiplier: 1.0,
  noteOffsetMs: 0,
  ghostTapping: true,
  botplay: false,
  noFail: false,
  cameraZoomEnabled: true,
  flashingLights: true,
  hitsounds: false,
  middleScroll: false,
  flipIcons: true,
  cursorSkin: 'fnf',
  muted: false,
  trackVolumes: { ...DEFAULT_TRACK_VOLUMES },
};

function emptyRatings(): RatingCounts {
  return { sick: 0, good: 0, bad: 0, shit: 0, miss: 0 };
}

interface InternalSideState {
  score: number;
  scoreFloat: number;
  combo: number;
  maxCombo: number;
  misses: number;
  ratings: RatingCounts;
  lastJudgment: Judgment | null;
  ratingPopup: RatingPopup | null;
  heldLanes: boolean[];
  receptorConfirm: number[];
}

function createSideState(): InternalSideState {
  return {
    score: 0,
    scoreFloat: 0,
    combo: 0,
    maxCombo: 0,
    misses: 0,
    ratings: emptyRatings(),
    lastJudgment: null,
    ratingPopup: null,
    heldLanes: [false, false, false, false],
    receptorConfirm: [0, 0, 0, 0],
  };
}

function toPlayerStats(s: InternalSideState): PlayerStats {
  const accuracy = calculateAccuracy(s.ratings);
  const rank = calculateRank(accuracy, s.misses);
  return {
    score: s.score,
    combo: s.combo,
    maxCombo: s.maxCombo,
    misses: s.misses,
    accuracy,
    rank,
    ratings: { ...s.ratings },
    lastJudgment: s.lastJudgment,
  };
}

interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onHealthFrame: (health: number, ghostHealth: number, beatBounce: number, isLow: boolean) => void;
}

export class FnFGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private audio = new FnFAudioEngine();
  private particles = new ParticlePool();

  private rafId: number | null = null;
  private lastFrameTime = 0;
  private disposed = false;

  // Viewport logical CSS pixels
  private viewW = 1280;
  private viewH = 720;
  private dpr = 1;
  private resizeObserver: ResizeObserver | null = null;

  // Assets
  private bfAtlas: SpriteAtlas | null = null;
  private bfImg: HTMLImageElement | null = null;
  private bfFrameCache = new Map<string, HTMLCanvasElement>();

  private picoAtlas: SpriteAtlas | null = null;
  private picoImg: HTMLImageElement | null = null;
  private picoFrameCache = new Map<string, HTMLCanvasElement>();

  private picoShootingAtlas: SpriteAtlas | null = null;
  private picoShootingImg: HTMLImageElement | null = null;
  private picoShootingCache = new Map<string, HTMLCanvasElement>();
  private picoShootingAnim: PicoShootingAnimName | null = null;
  private picoShootingTime = 0;

  private picoIntroAtlas: SpriteAtlas | null = null;
  private picoIntroImg: HTMLImageElement | null = null;
  private picoIntroCache = new Map<string, HTMLCanvasElement>();
  private picoIntroStage: PicoIntroAnimName = 'pissed';
  private picoIntroTime = 0;
  private picoIntroAssetsLoaded = false;

  private picoBlazinRenderer: AnimateAtlasRenderer | null = null;
  private darnellBlazinRenderer: AnimateAtlasRenderer | null = null;
  private blazinAssetsLoaded = false;
  private blazin = new BlazinChoreographer();

  private picoDeathRenderer: AnimateAtlasRenderer | null = null;
  private picoDeathLoadingPromise: Promise<void> | null = null;
  private picoDeathTime = 0;

  private activeMod: CustomModRecord | null = null;
  private activeModDifficulty: Difficulty | null = null;
  private phaseEnteredAt = 0;
  private songEndHandled = false;

  private darnellAtlas: SpriteAtlas | null = null;
  private darnellImg: HTMLImageElement | null = null;
  private darnellFrameCache = new Map<string, HTMLCanvasElement>();

  private momAtlas: SpriteAtlas | null = null;
  private momImg: HTMLImageElement | null = null;
  private momFrameCache = new Map<string, HTMLCanvasElement>();

  private dadRenderer: AnimateAtlasRenderer | null = null;
  private neneRenderer: AnimateAtlasRenderer | null = null;
  private neneAnimTime = 0;
  private neneKnifeActive = false;
  private gfMenuRenderer: AnimateAtlasRenderer | null = null;
  private gfMenuLoadingPromise: Promise<void> | null = null;
  private gfAnimTime = 0;
  private mainStageErectAssets: MainStageErectAssets = {
    bg: null,
    crowdImg: null,
    crowdAtlas: null,
    server: null,
    lights: null,
    lightAbove: null,
    brightLightSmall: null,
    lightred: null,
    lightgreen: null,
    orangeLight: null,
  };
  private mainStageErectLoaded = false;
  private mainStageErectLoadingPromise: Promise<void> | null = null;

  // QT Alley Erect (Obliterated Erect) stage & KB state
  private qtStageAssets: QtStageAssets = {
    sky: null,
    bgBuildings2: null,
    bgBuilding: null,
    storeInterior: null,
    storeBg: null,
    lampAndBuilding: null,
    signBetterCallSahur: null,
    mainGround: null,
    car: null,
    mistBack: null,
    mistMid: null,
    mistFront: null,
    overlayAdd: null,
    tvScreensImg: null,
    tvScreensFrames: [],
    tvLightsImg: null,
    tvLightsFrames: [],
    posterImg: null,
    posterFrames: [],
    paperImg: null,
    paperFrames: [],
    flowerImg: null,
    flowerFrames: [],
    grassImg: null,
    grassFrames: [],
    windImg: null,
    windFrames: [],
  };
  private qtStageLoaded = false;
  private qtStageLoadingPromise: Promise<void> | null = null;
  private blissfulStageAssets: BlissfulStageAssets = createEmptyBlissfulStageAssets();
  private blissfulStageLoaded = false;
  private blissfulStageLoadingPromise: Promise<void> | null = null;
  private qtChars: QtCharacterAtlasBundle = createEmptyQtCharacterBundle();
  private kbAnim: 'idle' | 'singLEFT' | 'singDOWN' | 'singUP' | 'singRIGHT' = 'idle';
  private kbAnimTime = 0;
  private kbAnimLoop = false;
  private kbHoldTimer = 0;
  private kbIntroTime = 0;
  private sawWarning = 0;
  private sawToggle = false;
  private bfHurtToggle = false;
  private bfQtSpecialAnim: BfQtSpecialAnimName | null = null;
  private bfQtSpecialTime = 0;
  private bfQtSpecialTimer = 0;
  private bfQtSpecialLoop = false;
  private qtAnim: QtV2AnimName = 'idle';
  private qtAnimTime = 0;
  private qtAnimLoop = false;
  private qtHoldTimer = 0;
  private qtActionLock = 0;
  private qtDanceShowTimer = 0;
  private qtDanceTime = 0;
  private picoBlissfulAnim: PicoBlissfulAnimName | null = null;
  private picoBlissfulTime = 0;
  private picoBlissfulTimer = 0;
  private picoBlissfulLoop = false;
  private neneBlissfulAnim: NeneBlissfulAnimName = 'huh';
  private neneBlissfulTime = 0;
  private neneBlissfulLoop = false;

  // Stress (Pico Mix) assets & state
  private stressStageAssets: TankmanBattlefieldAssets = { bg: null, bricks: null };
  private picoNeneRenderer: AnimateAtlasRenderer | null = null;
  private picoNeneDeathRenderer: AnimateAtlasRenderer | null = null;
  private tankmanAtlases: TankmanAtlasBundle = {
    basic: null,
    bloody: null,
    week7: null,
    ending: null,
  };
  private stressAssetsLoaded = false;
  private stressAssetsLoadingPromise: Promise<void> | null = null;
  private tank7Assets: Tank7StageAssets = createEmptyTank7Assets();
  private tank7Loaded = false;
  private tank7LoadingPromise: Promise<void> | null = null;
  private spaghettiBundle: SpaghettiStageBundle = createEmptySpaghettiBundle();
  private spaghettiLoaded = false;
  private spaghettiLoadingPromise: Promise<void> | null = null;
  private spaghettiAnim: SpaghettiAnimState = createInitialSpaghettiAnimState(false);
  private garcelloBundle: GarcelloStageBundle = createEmptyGarcelloBundle();
  private garcelloLoaded = false;
  private garcelloLoadingPromise: Promise<void> | null = null;
  private garcelloAnim: GarcelloAnimState = createInitialGarcelloAnimState();
  private songRanks: Partial<Record<SongId, RankGrade>> = {};
  private stressLyricsCues: SrtCue[] = [];
  private stressEndCues: SrtCue[] = [];
  private stressEndingTime = 0;
  private stressEndingSubtitle = '';
  private pendingSongCutsceneSongId: SongId | null = null;
  private playableChar: PlayableCharFilter = 'bf';

  private noteAtlas: RealNoteAtlas | null = null;
  private stageAssets: PhillyStageAssets = {
    sky: null,
    city: null,
    win: null,
    behindTrain: null,
    train: null,
    street: null,
  };
  private streetsAssets: PhillyStreetsAssets = {
    skybox: null,
    skyline: null,
    foregroundCity: null,
    construction: null,
    smog: null,
    highway: null,
    highwayLights: null,
    highwayLightsLightmap: null,
    foreground: null,
    puddle: null,
    trafficImg: null,
    trafficLightmap: null,
    trafficAtlas: null,
    carsImg: null,
    carsAtlas: null,
    mistBack: null,
    mistMid: null,
    mistFront: null,
    paperImg: null,
    paperAtlas: null,
  };
  private streetsAssetsLoaded = false;
  private limoImages: LimoStageImages = {
    sunset: null,
    mistBack: null,
    mistMid: null,
    mistFront: null,
    shootingStarImg: null,
    bgLimoImg: null,
    limoDriveImg: null,
  };
  private limoAtlases: LimoStageAtlases = {
    shootingStar: null,
    bgLimo: null,
    limoDrive: null,
  };
  private limoAssetsLoaded = false;
  private limoState = new LimoStageState();
  private chartsCache: Record<string, RawChartJson | PsychChartJson> = {};
  private eventsCache: Partial<Record<SongId, RawChartEvent[]>> = {};
  private chart: ParsedChart | null = null;
  private baseAssetsReady = false;
  private isStartingSong = false;
  private loadProgress: LoadProgress = { loaded: 0, total: 10, label: 'Preparando escenario...' };
  private loadError: string | null = null;
  private pendingAutostart = false;

  // Settings (persisted in localStorage)
  private settings: GameSettings = {
    ...DEFAULT_GAME_SETTINGS,
    trackVolumes: { ...DEFAULT_TRACK_VOLUMES },
  };

  // State machine
  private phase: GamePhase = 'title';
  private deathSubPhase: DeathSubPhase = 'dies';
  private useFakeDeath = false;
  private fakeDeathTime = 0;
  private spookyChars: SpookyCharacterBundle = createEmptySpookyCharacterBundle();
  private spookyAssetsLoaded = false;
  private spookyAssetsLoadingPromise: Promise<void> | null = null;
  private bfFakeDeathLoadingPromise: Promise<void> | null = null;
  private spookyDarkAnim: SpookyDarkAnimName = 'idle';
  private spookyDarkAnimTime = 0;
  private spookyDarkAnimLoop = false;
  private spookyDarkHoldTimer = 0;
  private bfDarkAnim: BfDarkAnimName = 'idle';
  private bfDarkAnimTime = 0;
  private bfDarkAnimLoop = false;
  private bfDarkHoldTimer = 0;
  private gfDarkAnim: GfDarkAnimName = 'idle';
  private gfDarkAnimTime = 0;
  private gfDarkAnimLoop = true;
  private gfDarkFearTimer = 0;
  private spookyLightningAlpha = 0;
  private spookyLightningCooldown = 3.5;
  private activeWeekId: WeekId | null = null;
  private activeWeekStep = 0;
  private activeCutscene: CutsceneState | null = null;
  private weekCompleted = false;
  private activeSpeaker: 'player' | 'opponent' | 'both' | null = null;
  private lastPlayerSingMs = -9999;
  private lastOpponentSingMs = -9999;

  // Run stats (p1 = opponent left side, p2 = player right side)
  private p1: InternalSideState = createSideState();
  private p2: InternalSideState = createSideState();
  private bestScore = 0;
  private isNewHighScore = false;
  private health = START_HEALTH;
  private ghostHealth = START_HEALTH;

  // Time & Beat tracking
  private titleClockMs = 0;
  private songTimeMs = 0;
  private countdownActive = false;
  private countdownRemainingMs = 0;
  private countdownLastTick: '3' | '2' | '1' | 'go' | null = null;
  private countdownGoBannerMs = 0;
  private startupGraceMs = 0;
  private lastBeatInt = -1;
  private beatBounce = 0;
  private cameraBopScale = 0;
  private cameraZoom = 1.0;
  private cameraFocusX = 0; // -1 (opponent) .. +1 (player)
  private screenShake = 0;

  // Philly Rooftop stage effects
  private lightIndex = 0;
  private lightAlpha = 0.6;
  private trainProgress = -1;
  private trainCooldownBeats = 8;

  // Philly Streets (2Hot / Darnell Erect / 2Hot BF Mix) stage effects
  private trafficPhase: TrafficPhase = 'green';
  private trafficAnimTime = 0;
  private trafficTimerSec = 0;
  private cars: HighwayCar[] = [
    { id: 0, variant: 0, lane: 1, progress: 0.08, speed: 0.28, currentSpeed: 0.28, braking: false },
    { id: 1, variant: 2, lane: 0, progress: 0.72, speed: 0.24, currentSpeed: 0.24, braking: false },
    { id: 2, variant: 1, lane: 1, progress: -0.22, speed: 0.30, currentSpeed: 0.30, braking: false },
    { id: 3, variant: 3, lane: 0, progress: 1.06, speed: 0.26, currentSpeed: 0.26, braking: false },
  ];
  private sprayCan: FlyingSprayCan = {
    active: false,
    startX: 0,
    startY: 0,
    targetX: 0,
    targetY: 0,
    progress: 0,
    shot: false,
    explodeTimer: 0,
  };
  private bulletTracer: BulletTracer = {
    active: false,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
    life: 0,
    maxLife: 0.22,
  };

  // Cinematic 2Hot (BF Mix) director state
  private nextEventIdx = 0;
  private activeLyric = '';
  private lyricPop = 0;
  private letterboxAmount = 0;
  private stormIntensity = 0;
  private lightningFlash = 0;
  private lightningCooldownSec = 4.2;
  private camFlashAlpha = 0;
  private splitScreenTimer = 0;

  // Boyfriend animation state (24fps Sparrow playback)
  private bfAnim: BfAnimName = 'idle';
  private bfAnimTime = 0;
  private bfAnimLoop = false;
  private bfHoldTimer = 0;
  private bfIsMissAnim = false;
  private deathConfirmFlash = 0;
  private deathConfirmTimer = 0;
  private deathSpotlightAlpha = 0;

  // Pico animation state (24fps Sparrow v2 playback)
  private picoAnim: PicoAnimName = 'idle';
  private picoAnimTime = 0;
  private picoAnimLoop = false;
  private picoHoldTimer = 0;
  private picoActionLockTimer = 0;
  private picoIsMissAnim = false;
  private picoShootToggle = false;

  // Darnell animation state (2Hot opponent — real Sparrow v2 playback)
  private darnellAnim: DarnellAnimName = 'idle';
  private darnellAnimTime = 0;
  private darnellAnimLoop = false;
  private darnellHoldTimer = 0;
  private darnellActionLockTimer = 0;
  private darnellIsMissAnim = false;

  // Mom animation state (M.I.L.F Pico opponent — real Sparrow v2 playback)
  private momAnim: MomAnimName = 'idle';
  private momAnimTime = 0;
  private momAnimLoop = false;
  private momHoldTimer = 0;
  private momIsMissAnim = false;

  // Dad animation state (DadBattle Erect opponent — real Animate TextureAtlas playback)
  private dadAnim: DadAnimName = 'idle';
  private dadAnimTime = 0;
  private dadAnimLoop = false;
  private dadHoldTimer = 0;

  // Pico holding Nene animation state (Stress Pico Mix player)
  private picoNeneAnim: PicoNeneAnimName = 'idle';
  private picoNeneAnimTime = 0;
  private picoNeneAnimLoop = false;
  private picoNeneHoldTimer = 0;
  private picoNeneIsMiss = false;
  private picoNeneActionLock = 0;

  // Tankman animation state (Stress Pico Mix opponent)
  private tankmanAnim: TankmanAnimName = 'idle';
  private tankmanAnimTime = 0;
  private tankmanAnimLoop = false;
  private tankmanHoldTimer = 0;
  private tankmanActionLock = 0;
  private tankmanBloody = false;

  // Throttling React HUD pushes
  private lastHudPushTime = 0;
  private hudDirty = true;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.callbacks = callbacks;

    this.loadSettings();
    this.loadSongRanks();
    this.audio.setActiveSong(this.settings.songId);
    this.bestScore = this.readBestScore(this.settings.songId, this.settings.difficulty);
    this.syncBodyDataset();
    this.setupResize();
    this.bindEvents();
    this.audio.startMenuMusic();
    this.startLoop();

    void this.preloadBaseAssets();
  }

  private loadSettings(): void {
    try {
      const saved = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as Partial<GameSettings>;
      if (isValidSongId(parsed.songId)) {
        this.settings.songId = parsed.songId;
      }
      const savedChar = window.localStorage.getItem(PLAYABLE_CHAR_STORAGE_KEY);
      if (savedChar === 'bf' || savedChar === 'pico') {
        this.playableChar = savedChar;
      } else {
        this.playableChar = 'bf';
      }
      // Ensure active song on Title/Freeplay respects the default character filter
      if (
        this.playableChar === 'bf' &&
        isPicoSong(getSongConfig(this.settings.songId).playerChar)
      ) {
        this.settings.songId = 'blammed-erect';
      } else if (
        this.playableChar === 'pico' &&
        !isPicoSong(getSongConfig(this.settings.songId).playerChar)
      ) {
        this.settings.songId = 'stress-pico';
      }
      if (parsed.gameMode === '1p' || parsed.gameMode === '2p') {
        this.settings.gameMode = parsed.gameMode;
      }
      if (
        parsed.difficulty === 'easy' ||
        parsed.difficulty === 'normal' ||
        parsed.difficulty === 'hard' ||
        parsed.difficulty === 'erect' ||
        parsed.difficulty === 'nightmare'
      ) {
        this.settings.difficulty = normalizeDifficultyForSong(
          this.settings.songId,
          parsed.difficulty
        );
      }
      if (parsed.scrollDirection === 'upscroll' || parsed.scrollDirection === 'downscroll') {
        this.settings.scrollDirection = parsed.scrollDirection;
      }
      if (typeof parsed.scrollSpeedMultiplier === 'number' && Number.isFinite(parsed.scrollSpeedMultiplier)) {
        this.settings.scrollSpeedMultiplier = Math.max(0.75, Math.min(1.75, parsed.scrollSpeedMultiplier));
      }
      if (typeof parsed.noteOffsetMs === 'number' && Number.isFinite(parsed.noteOffsetMs)) {
        this.settings.noteOffsetMs = Math.max(-150, Math.min(150, Math.round(parsed.noteOffsetMs)));
      }
      if (typeof parsed.ghostTapping === 'boolean') this.settings.ghostTapping = parsed.ghostTapping;
      if (typeof parsed.botplay === 'boolean') this.settings.botplay = parsed.botplay;
      if (typeof parsed.noFail === 'boolean') this.settings.noFail = parsed.noFail;
      if (typeof parsed.cameraZoomEnabled === 'boolean') this.settings.cameraZoomEnabled = parsed.cameraZoomEnabled;
      if (typeof parsed.flashingLights === 'boolean') this.settings.flashingLights = parsed.flashingLights;
      if (typeof parsed.hitsounds === 'boolean') this.settings.hitsounds = parsed.hitsounds;
      if (typeof parsed.middleScroll === 'boolean') this.settings.middleScroll = parsed.middleScroll;
      if (typeof parsed.flipIcons === 'boolean') this.settings.flipIcons = parsed.flipIcons;
      if (parsed.cursorSkin === 'fnf' || parsed.cursorSkin === 'kevin' || parsed.cursorSkin === 'michael') {
        this.settings.cursorSkin = parsed.cursorSkin;
      }
      if (typeof parsed.muted === 'boolean') {
        this.settings.muted = parsed.muted;
        this.audio.setMuted(parsed.muted);
      }
      if (parsed.trackVolumes && typeof parsed.trackVolumes === 'object') {
        const merged: TrackVolumes = { ...DEFAULT_TRACK_VOLUMES };
        const rawVols = parsed.trackVolumes as Partial<Record<keyof TrackVolumes, unknown>>;
        for (const key of Object.keys(DEFAULT_TRACK_VOLUMES) as Array<keyof TrackVolumes>) {
          const v = rawVols[key];
          if (typeof v === 'number' && Number.isFinite(v)) {
            merged[key] = Math.max(0, Math.min(1, v));
          }
        }
        this.settings.trackVolumes = merged;
        this.audio.setTrackVolumes(this.settings.trackVolumes);
      }
    } catch {
      // Ignore storage access errors
    }
  }

  private saveSettings(): void {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Ignore
    }
  }

  private readBestScore(songId: SongId, diff: Difficulty): number {
    try {
      const key =
        songId === 'blammed-erect'
          ? BEST_SCORE_STORAGE_PREFIX + diff
          : `${BEST_SCORE_STORAGE_PREFIX}${songId}:${diff}`;
      const raw = window.localStorage.getItem(key);
      const n = Number(raw);
      return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
    } catch {
      return 0;
    }
  }

  private saveBestScore(songId: SongId, diff: Difficulty, val: number): void {
    try {
      const key =
        songId === 'blammed-erect'
          ? BEST_SCORE_STORAGE_PREFIX + diff
          : `${BEST_SCORE_STORAGE_PREFIX}${songId}:${diff}`;
      window.localStorage.setItem(key, String(Math.round(val)));
    } catch {
      // Ignore
    }
  }

  private loadSongRanks(): void {
    try {
      const raw = window.localStorage.getItem(SONG_RANKS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const next: Partial<Record<SongId, RankGrade>> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (
          isValidSongId(k) &&
          typeof v === 'string' &&
          v in RANK_PRIORITY
        ) {
          next[k] = v as RankGrade;
        }
      }
      this.songRanks = next;
    } catch {
      // Ignore storage access errors
    }
  }

  private saveSongRank(songId: SongId, rank: RankGrade): void {
    const prev = this.songRanks[songId];
    if (prev && RANK_PRIORITY[prev] >= RANK_PRIORITY[rank]) {
      return;
    }
    this.songRanks[songId] = rank;
    try {
      window.localStorage.setItem(SONG_RANKS_STORAGE_KEY, JSON.stringify(this.songRanks));
    } catch {
      // Ignore storage access errors
    }
  }

  private setupResize(): void {
    const updateSize = () => {
      const rect = this.canvas.getBoundingClientRect();
      this.viewW = Math.max(320, rect.width || window.innerWidth);
      this.viewH = Math.max(240, rect.height || window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.viewW * this.dpr);
      this.canvas.height = Math.round(this.viewH * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    };
    updateSize();
    this.resizeObserver = new ResizeObserver(updateSize);
    this.resizeObserver.observe(this.canvas);
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('pointerdown', this.handleFirstGesture, { passive: true });
    window.addEventListener('blur', this.clearHeldInputs);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private handleFirstGesture = (): void => {
    if (
      this.phase === 'title' ||
      this.phase === 'weekSelect' ||
      this.phase === 'songSelect' ||
      this.phase === 'charSelect'
    ) {
      this.audio.unlockMenuMusic();
    }
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearHeldInputs();
    }
  };

  private clearHeldInputs = (): void => {
    this.p1.heldLanes = [false, false, false, false];
    this.p2.heldLanes = [false, false, false, false];
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    // Allow form controls and open modals (like ModsModal / OptionsModal) to handle keys normally
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLSelectElement ||
      e.target instanceof HTMLTextAreaElement ||
      (e.target instanceof HTMLElement && Boolean(e.target.closest('[data-testid="mods-modal"]')))
    ) {
      return;
    }
    if (
      document.querySelector('[data-testid="mods-modal"]') &&
      (this.phase === 'title' || this.phase === 'songSelect' || this.phase === 'weekSelect')
    ) {
      return;
    }

    if (e.repeat) {
      if (KEY_TO_LANE_ALL[e.code] !== undefined) e.preventDefault();
      return;
    }

    if (e.code === 'KeyM') {
      this.toggleMute();
      return;
    }

    if (this.phase === 'title') {
      // TitleScreen owns Arrow/WASD/Enter/Space navigation so STORY MODE, CREDITS & OPTIONS work properly.
      return;
    }

    if (this.phase === 'weekSelect') {
      if (e.code === 'Escape') {
        e.preventDefault();
        this.returnToTitle();
      } else if (e.code === 'Enter') {
        e.preventDefault();
        this.startWeek('weekend-1');
      }
      return;
    }

    if (this.phase === 'picoIntro') {
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        this.finishPicoIntro(false);
      }
      return;
    }

    if (this.phase === 'charSelect') {
      if (e.code === 'Escape' || e.code === 'Tab') {
        e.preventDefault();
        this.closeCharSelect();
      }
      return;
    }

    if (this.phase === 'tankmanEnding') {
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        this.finishTankmanEnding();
      }
      return;
    }

    if (this.phase === 'songSelect') {
      // SongSelect owns full keyboard navigation (songs, difficulties, DJ confirm animation, Tab, Esc).
      return;
    }

    if (this.phase === 'death') {
      if (
        (this.deathSubPhase === 'loop' || (this.useFakeDeath && this.deathSubPhase === 'dies')) &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        this.confirmDeathRetry();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        this.returnToTitle();
      }
      return;
    }

    if (this.phase === 'victory') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (this.activeWeekId && !this.weekCompleted) {
          this.advanceWeekStep();
        } else {
          void this.startSong();
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        this.returnToTitle();
      }
      return;
    }

    if (this.phase === 'paused') {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        void this.resumeSong();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        void this.startSong();
      }
      return;
    }

    if (this.phase === 'playing') {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        this.pauseSong();
        return;
      }
      if (e.code === 'KeyR') {
        e.preventDefault();
        void this.startSong();
        return;
      }

      if (this.settings.gameMode === '2p') {
        // 2-Player Mode: WASD -> P1 (Pico, left), Arrows -> P2 (Boyfriend, right)
        const p1Lane = KEY_TO_LANE_WASD[e.code];
        if (p1Lane !== undefined) {
          e.preventDefault();
          this.pressLane(p1Lane, 'opponent');
          return;
        }
        const p2Lane = KEY_TO_LANE_ARROWS[e.code];
        if (p2Lane !== undefined) {
          e.preventDefault();
          this.pressLane(p2Lane, 'player');
          return;
        }
      } else {
        // 1-Player Mode: Both WASD and Arrows -> Boyfriend (right)
        const lane = KEY_TO_LANE_ALL[e.code];
        if (lane !== undefined) {
          e.preventDefault();
          this.pressLane(lane, 'player');
        }
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    if (this.settings.gameMode === '2p') {
      const p1Lane = KEY_TO_LANE_WASD[e.code];
      if (p1Lane !== undefined) {
        this.releaseLane(p1Lane, 'opponent');
        return;
      }
      const p2Lane = KEY_TO_LANE_ARROWS[e.code];
      if (p2Lane !== undefined) {
        this.releaseLane(p2Lane, 'player');
        return;
      }
      return;
    }

    const lane = KEY_TO_LANE_ALL[e.code];
    if (lane !== undefined) {
      this.releaseLane(lane, 'player');
    }
  };

  public requestAutostart(songId?: SongId): void {
    if (isValidSongId(songId)) {
      this.playableChar = isPicoSong(getSongConfig(songId).playerChar) ? 'pico' : 'bf';
      this.selectSong(songId);
    }
    this.pendingAutostart = true;
    if (this.baseAssetsReady && (this.phase === 'title' || this.phase === 'songSelect')) {
      void this.startSong();
    }
  }

  private loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(() => resolve(img));
        } else {
          resolve(img);
        }
      };
      img.onerror = () => reject(new Error(`No se pudo cargar imagen: ${url}`));
      img.src = url;
    });
  }

  private async preloadBaseAssets(): Promise<void> {
    if (this.baseAssetsReady) return;
    this.loadError = null;
    let loaded = 0;
    const total = 8;

    const bump = (label: string) => {
      loaded = Math.min(total, loaded + 1);
      this.loadProgress = { loaded, total, label };
      this.hudDirty = true;
      this.pushHud(true);
    };

    try {
      const stagePromise = Promise.all(
        (Object.keys(STAGE_URLS) as Array<keyof PhillyStageAssets>).map((key) =>
          this.loadImage(STAGE_URLS[key])
            .then((img) => {
              this.stageAssets[key] = img;
            })
            .catch(() => {})
        )
      ).then(() => bump('Escenario Philly listo'));

      const notesPromise = this.loadImage(NOTES_PNG_URL)
        .then((img) => {
          this.noteAtlas = buildRealNoteAtlas(img);
          bump('Notas cargadas');
        })
        .catch(() => bump('Notas listas'));

      const bfXmlPromise = fetch(BF_XML_URL)
        .then((r) => {
          if (!r.ok) throw new Error('Error al leer BOYFRIEND XML');
          return r.text();
        })
        .then((txt) => {
          this.bfAtlas = parseSparrowXml(txt);
          bump('Animaciones XML de BF cargadas');
        });

      const bfPngPromise = this.loadImage(BF_PNG_URL).then((img) => {
        this.bfImg = img;
        bump('Sprites de Boyfriend cargados');
      });

      const picoXmlPromise = fetch(PICO_XML_URL)
        .then((r) => {
          if (!r.ok) throw new Error('Error al leer Pico XML');
          return r.text();
        })
        .then((txt) => {
          this.picoAtlas = parseSparrowXml(txt);
          bump('Animaciones XML de Pico cargadas');
        })
        .catch(() => bump('Animaciones de Pico omitidas'));

      const picoPngPromise = this.loadImage(PICO_PNG_URL)
        .then((img) => {
          this.picoImg = img;
          bump('Sprites de Pico listos');
        })
        .catch(() => bump('Sprites de Pico listos'));

      const chartPromise = this.ensureChartLoaded('blammed-erect').then(() =>
        bump('Charts listos')
      );

      await Promise.all([
        stagePromise,
        notesPromise,
        bfXmlPromise,
        bfPngPromise,
        picoXmlPromise,
        picoPngPromise,
        chartPromise,
      ]);

      this.baseAssetsReady = true;
      this.loadProgress = { loaded: total, total, label: 'Listo' };
      this.hudDirty = true;
      this.pushHud(true);

      if (this.pendingAutostart) {
        this.pendingAutostart = false;
        if (!this.isStartingSong && this.phase !== 'playing') {
          void this.startSong();
        }
      }
    } catch (err) {
      this.loadError = err instanceof Error ? err.message : 'Error cargando archivos del juego';
      if (this.phase === 'loading') {
        this.phase = 'songSelect';
      }
      this.syncBodyDataset();
      this.pushHud(true);
    }
  }

  private getChartCacheKey(songId: SongId, difficulty?: Difficulty): string {
    const song = getSongConfig(songId);
    if (song.chartUrlByDifficulty && difficulty) {
      const url = song.chartUrlByDifficulty[difficulty] ?? song.chartUrl;
      return `${songId}:${url}`;
    }
    return songId;
  }

  private async ensureChartLoaded(
    songId: SongId,
    difficulty?: Difficulty
  ): Promise<RawChartJson | PsychChartJson> {
    const song = getSongConfig(songId);
    const effDiff = difficulty ?? song.defaultDifficulty;
    const key = this.getChartCacheKey(songId, effDiff);
    const cached = this.chartsCache[key];

    const eventsTask =
      song.eventsUrl && !this.eventsCache[songId]
        ? fetch(song.eventsUrl)
            .then((r) => (r.ok ? r.json() : null))
            .then((evJson: PsychEventsJson | null) => {
              this.eventsCache[songId] = parsePsychEvents(evJson);
            })
            .catch(() => {
              this.eventsCache[songId] = [];
            })
        : Promise.resolve();

    if (cached) {
      await eventsTask;
      return cached;
    }

    const targetUrl = (song.chartUrlByDifficulty && song.chartUrlByDifficulty[effDiff]) || song.chartUrl;
    const [res] = await Promise.all([fetch(targetUrl), eventsTask]);
    if (!res.ok) {
      throw new Error(`Error al leer chart de ${song.title} (${res.status}).`);
    }
    const json = (await res.json()) as RawChartJson | PsychChartJson;
    this.chartsCache[key] = json;
    return json;
  }

  private async ensureStreetsAssetsLoaded(): Promise<void> {
    if (this.streetsAssetsLoaded) return;
    const imgTasks = (
      Object.keys(STREETS_IMAGE_URLS) as Array<keyof typeof STREETS_IMAGE_URLS>
    ).map((key) =>
      this.loadImage(STREETS_IMAGE_URLS[key])
        .then((img) => {
          this.streetsAssets[key] = img;
        })
        .catch(() => {})
    );

    const trafficXmlTask = fetch(PHILLY_TRAFFIC_XML_URL)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('traffic xml 404'))))
      .then((txt) => {
        this.streetsAssets.trafficAtlas = parseSparrowXml(txt);
      })
      .catch(() => {});

    const carsXmlTask = fetch(PHILLY_CARS_XML_URL)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('cars xml 404'))))
      .then((txt) => {
        this.streetsAssets.carsAtlas = parseSparrowXml(txt);
      })
      .catch(() => {});

    const paperXmlTask = fetch(PHILLY_PAPER_XML_URL)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('paper xml 404'))))
      .then((txt) => {
        this.streetsAssets.paperAtlas = parseSparrowXml(txt);
      })
      .catch(() => {});

    const darnellXmlTask = fetch(DARNELL_XML_URL)
      .then((r) => {
        if (!r.ok) throw new Error('Error al leer Darnell XML');
        return r.text();
      })
      .then((txt) => {
        this.darnellAtlas = parseSparrowXml(txt);
      })
      .catch(() => {});

    const darnellPngTask = this.loadImage(DARNELL_PNG_URL)
      .then((img) => {
        this.darnellImg = img;
      })
      .catch(() => {});

    const picoShootXmlTask = fetch(PICO_SHOOTING_XML_URL)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('pico shoot xml 404'))))
      .then((txt) => {
        this.picoShootingAtlas = parseSparrowXml(txt);
      })
      .catch(() => {});

    const picoShootPngTask = this.loadImage(PICO_SHOOTING_PNG_URL)
      .then((img) => {
        this.picoShootingImg = img;
      })
      .catch(() => {});

    const neneTask = Promise.all([
      fetch(NENE_ASSETS.animUrl)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('nene anim 404'))))
        .then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
      fetch(NENE_ASSETS.mapUrl)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('nene map 404'))))
        .then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
      this.loadImage(NENE_ASSETS.pngUrl),
    ])
      .then(([anim, map, img]) => {
        if (!this.disposed) {
          this.neneRenderer = new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img);
        }
      })
      .catch(() => {});

    await Promise.all([
      ...imgTasks,
      trafficXmlTask,
      carsXmlTask,
      paperXmlTask,
      darnellXmlTask,
      darnellPngTask,
      picoShootXmlTask,
      picoShootPngTask,
      neneTask,
    ]);
    this.streetsAssetsLoaded = true;
  }

  private async ensurePicoIntroLoaded(): Promise<void> {
    if (this.picoIntroAssetsLoaded) return;
    await Promise.all([
      this.ensureStreetsAssetsLoaded(),
      fetch(PICO_INTRO_XML_URL)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('pico intro xml 404'))))
        .then((txt) => {
          this.picoIntroAtlas = parseSparrowXml(txt);
        })
        .catch(() => {}),
      this.loadImage(PICO_INTRO_PNG_URL)
        .then((img) => {
          this.picoIntroImg = img;
        })
        .catch(() => {}),
    ]);
    this.picoIntroAssetsLoaded = true;
  }

  private async ensureBlazinAssetsLoaded(): Promise<void> {
    if (this.blazinAssetsLoaded) return;
    await Promise.all([
      this.ensureStreetsAssetsLoaded(),
      Promise.all([
        fetch(PICO_BLAZIN_ANIM_URL).then((r) => r.text()).then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
        fetch(PICO_BLAZIN_MAP_URL).then((r) => r.text()).then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
        this.loadImage(PICO_BLAZIN_PNG_URL),
      ])
        .then(([anim, map, img]) => {
          this.picoBlazinRenderer = new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img);
        })
        .catch(() => {}),
      Promise.all([
        fetch(DARNELL_BLAZIN_ANIM_URL).then((r) => r.text()).then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
        fetch(DARNELL_BLAZIN_MAP_URL).then((r) => r.text()).then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
        this.loadImage(DARNELL_BLAZIN_PNG_URL),
      ])
        .then(([anim, map, img]) => {
          this.darnellBlazinRenderer = new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img);
        })
        .catch(() => {}),
    ]);
    this.blazinAssetsLoaded = true;
  }

  private async ensureLimoAssetsLoaded(): Promise<void> {
    if (this.limoAssetsLoaded) return;

    const imgTasks = (Object.keys(LIMO_IMAGE_URLS) as Array<keyof LimoStageImages>).map((key) =>
      this.loadImage(LIMO_IMAGE_URLS[key])
        .then((img) => {
          this.limoImages[key] = img;
        })
        .catch(() => {})
    );

    const xmlTasks = (Object.keys(LIMO_XML_URLS) as Array<keyof LimoStageAtlases>).map((key) =>
      fetch(LIMO_XML_URLS[key])
        .then((r) => {
          if (!r.ok) throw new Error(`Error al leer ${key} XML`);
          return r.text();
        })
        .then((txt) => {
          this.limoAtlases[key] = parseSparrowXml(txt);
        })
        .catch(() => {})
    );

    const momXmlTask = fetch(MOM_XML_URL)
      .then((r) => {
        if (!r.ok) throw new Error('Error al leer Mom XML');
        return r.text();
      })
      .then((txt) => {
        this.momAtlas = parseSparrowXml(txt);
      })
      .catch(() => {});

    const momPngTask = this.loadImage(MOM_PNG_URL)
      .then((img) => {
        this.momImg = img;
      })
      .catch(() => {});

    await Promise.all([...imgTasks, ...xmlTasks, momXmlTask, momPngTask]);
    this.limoAssetsLoaded = true;
  }

  private ensurePicoDeathLoaded(): Promise<void> {
    if (this.picoDeathRenderer) return Promise.resolve();
    if (this.picoDeathLoadingPromise) return this.picoDeathLoadingPromise;
    this.picoDeathLoadingPromise = Promise.all([
      fetch(PICO_DEATH_ANIM_URL)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('pico death anim 404'))))
        .then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
      fetch(PICO_DEATH_MAP_URL)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('pico death map 404'))))
        .then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
      this.loadImage(PICO_DEATH_PNG_URL),
    ])
      .then(([anim, map, img]) => {
        if (!this.disposed) {
          this.picoDeathRenderer = new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img);
        }
      })
      .catch(() => {
        this.picoDeathLoadingPromise = null;
      });
    return this.picoDeathLoadingPromise;
  }

  private ensureMainStageErectLoaded(): Promise<void> {
    if (this.mainStageErectLoaded) return Promise.resolve();
    if (this.mainStageErectLoadingPromise) return this.mainStageErectLoadingPromise;

    const imgTasks = (
      Object.keys(MAIN_STAGE_ERECT_IMAGE_URLS) as Array<
        Exclude<keyof MainStageErectAssets, 'crowdAtlas'>
      >
    ).map((key) =>
      this.loadImage(MAIN_STAGE_ERECT_IMAGE_URLS[key])
        .then((img) => {
          this.mainStageErectAssets[key] = img;
        })
        .catch(() => {})
    );

    const crowdXmlTask = fetch(MAIN_STAGE_ERECT_CROWD_XML_URL)
      .then((r) => {
        if (!r.ok) throw new Error('Error al leer crowd XML');
        return r.text();
      })
      .then((txt) => {
        this.mainStageErectAssets.crowdAtlas = parseSparrowXml(txt);
      })
      .catch(() => {});

    const dadTask = Promise.all([
      fetch(DAD_ANIM_URL)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('dad anim 404'))))
        .then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
      fetch(DAD_MAP_URL)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('dad map 404'))))
        .then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
      this.loadImage(DAD_PNG_URL),
    ])
      .then(([anim, map, img]) => {
        if (!this.disposed) {
          this.dadRenderer = new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img);
        }
      })
      .catch(() => {});

    this.mainStageErectLoadingPromise = Promise.all([...imgTasks, crowdXmlTask, dadTask]).then(
      () => {
        this.mainStageErectLoaded = true;
      }
    );
    return this.mainStageErectLoadingPromise;
  }

  private ensureQtStageLoaded(): Promise<void> {
    if (this.qtStageLoaded) return Promise.resolve();
    if (this.qtStageLoadingPromise) return this.qtStageLoadingPromise;

    const imgEntries = Object.entries(QT_STAGE_IMAGE_URLS) as Array<
      [keyof typeof QT_STAGE_IMAGE_URLS, string]
    >;
    const imgTasks = imgEntries.map(([key, url]) =>
      this.loadImage(url)
        .then((img) => {
          this.qtStageAssets[key] = img;
        })
        .catch(() => {})
    );

    const xmlEntries: Array<[keyof QtStageAssets, string]> = [
      ['tvScreensFrames', QT_STAGE_XML_URLS.tvScreens],
      ['tvLightsFrames', QT_STAGE_XML_URLS.tvLights],
      ['posterFrames', QT_STAGE_XML_URLS.poster],
      ['paperFrames', QT_STAGE_XML_URLS.paper],
      ['flowerFrames', QT_STAGE_XML_URLS.flower],
      ['grassFrames', QT_STAGE_XML_URLS.grass],
      ['windFrames', QT_STAGE_XML_URLS.wind],
    ];
    const xmlTasks = xmlEntries.map(([targetKey, url]) =>
      fetch(url)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('qt xml 404'))))
        .then((txt) => {
          (this.qtStageAssets[targetKey] as ReturnType<typeof parseSimpleSparrowMap>) =
            parseSimpleSparrowMap(txt);
        })
        .catch(() => {})
    );

    const charTasks: Array<Promise<void>> = [
      loadSingleAnimateAtlas(KB_DUO_ATLAS_URLS, (u) => this.loadImage(u))
        .then((r) => {
          if (!this.disposed) this.qtChars.kbDuo = r;
        })
        .catch(() => {}),
      loadSingleAnimateAtlas(KB_ERECT_INTRO_ATLAS_URLS, (u) => this.loadImage(u))
        .then((r) => {
          if (!this.disposed) this.qtChars.kbIntro = r;
        })
        .catch(() => {}),
      loadSingleAnimateAtlas(BF_OBLITERATED_ATLAS_URLS, (u) => this.loadImage(u))
        .then((r) => {
          if (!this.disposed) this.qtChars.bfSpecial = r;
        })
        .catch(() => {}),
      loadSingleAnimateAtlas(QT_V2_ATLAS_URLS, (u) => this.loadImage(u))
        .then((r) => {
          if (!this.disposed) this.qtChars.qtV2 = r;
        })
        .catch(() => {}),
      loadSingleAnimateAtlas(QT_DANCE_ATLAS_URLS, (u) => this.loadImage(u))
        .then((r) => {
          if (!this.disposed) this.qtChars.qtDance = r;
        })
        .catch(() => {}),
      loadSingleAnimateAtlas(PICO_BLISSFUL_ATLAS_URLS, (u) => this.loadImage(u))
        .then((r) => {
          if (!this.disposed) this.qtChars.picoBlissful = r;
        })
        .catch(() => {}),
      loadSingleAnimateAtlas(NENE_BLISSFUL_ATLAS_URLS, (u) => this.loadImage(u))
        .then((r) => {
          if (!this.disposed) this.qtChars.neneBlissful = r;
        })
        .catch(() => {}),
    ];

    this.qtStageLoadingPromise = Promise.all([...imgTasks, ...xmlTasks, ...charTasks]).then(() => {
      this.qtStageLoaded = true;
    });
    return this.qtStageLoadingPromise;
  }

  private ensureBlissfulStageLoaded(): Promise<void> {
    if (this.blissfulStageLoaded) return Promise.resolve();
    if (this.blissfulStageLoadingPromise) return this.blissfulStageLoadingPromise;

    const imgEntries = Object.entries(BLISSFUL_STAGE_IMAGE_URLS) as Array<
      [keyof typeof BLISSFUL_STAGE_IMAGE_URLS, string]
    >;
    const imgTasks = imgEntries.map(([key, url]) =>
      this.loadImage(url)
        .then((img) => {
          this.blissfulStageAssets[key] = img;
        })
        .catch(() => {})
    );

    const xmlEntries: Array<[keyof BlissfulStageAssets, string]> = [
      ['starsFrames', BLISSFUL_STAGE_XML_URLS.stars],
      ['flowerFrames', BLISSFUL_STAGE_XML_URLS.flower],
      ['grassFrames', BLISSFUL_STAGE_XML_URLS.grass],
      ['posterFrames', BLISSFUL_STAGE_XML_URLS.poster],
    ];
    const xmlTasks = xmlEntries.map(([targetKey, url]) =>
      fetch(url)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error('blissful xml 404'))))
        .then((txt) => {
          (this.blissfulStageAssets[targetKey] as ReturnType<typeof parseSimpleSparrowMap>) =
            parseSimpleSparrowMap(txt);
        })
        .catch(() => {})
    );

    this.blissfulStageLoadingPromise = Promise.all([...imgTasks, ...xmlTasks]).then(() => {
      this.blissfulStageLoaded = true;
    });
    return this.blissfulStageLoadingPromise;
  }

  private ensureBfFakeDeathLoaded(): Promise<void> {
    if (this.spookyChars.bfFakeDeath) return Promise.resolve();
    if (this.bfFakeDeathLoadingPromise) return this.bfFakeDeathLoadingPromise;
    this.bfFakeDeathLoadingPromise = loadStandardOrBtaAtlas(BF_FAKE_DEATH_ATLAS_URLS, (u) =>
      this.loadImage(u)
    )
      .then((r) => {
        if (!this.disposed) this.spookyChars.bfFakeDeath = r;
      })
      .catch(() => {
        this.bfFakeDeathLoadingPromise = null;
      });
    return this.bfFakeDeathLoadingPromise;
  }

  private ensureSpookyAssetsLoaded(): Promise<void> {
    if (this.spookyAssetsLoaded) return Promise.resolve();
    if (this.spookyAssetsLoadingPromise) return this.spookyAssetsLoadingPromise;

    this.spookyAssetsLoadingPromise = Promise.all([
      loadStandardOrBtaAtlas(BF_DARK_ATLAS_URLS, (u) => this.loadImage(u))
        .then((r) => {
          if (!this.disposed) this.spookyChars.bfDark = r;
        })
        .catch(() => {}),
      loadStandardOrBtaAtlas(GF_DARK_ATLAS_URLS, (u) => this.loadImage(u))
        .then((r) => {
          if (!this.disposed) this.spookyChars.gfDark = r;
        })
        .catch(() => {}),
      loadSpookyDarkSparrow((u) => this.loadImage(u))
        .then(({ atlas, img }) => {
          if (!this.disposed) {
            this.spookyChars.spookyAtlas = atlas;
            this.spookyChars.spookyImg = img;
          }
        })
        .catch(() => {}),
      this.ensureBfFakeDeathLoaded(),
    ]).then(() => {
      this.spookyAssetsLoaded = true;
    });
    return this.spookyAssetsLoadingPromise;
  }

  private ensureStressAssetsLoaded(): Promise<void> {
    if (this.stressAssetsLoaded) return Promise.resolve();
    if (this.stressAssetsLoadingPromise) return this.stressAssetsLoadingPromise;

    const loadAtlas = (animUrl: string, mapUrl: string, pngUrl: string) =>
      Promise.all([
        fetch(animUrl)
          .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`404 ${animUrl}`))))
          .then((t) => parseJsonWithBom<RawBtaAnimationJson>(t)),
        fetch(mapUrl)
          .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`404 ${mapUrl}`))))
          .then((t) => parseJsonWithBom<RawSpritemapJson>(t)),
        this.loadImage(pngUrl),
      ]).then(([anim, map, img]) => new AnimateAtlasRenderer(parseAnimateAtlas(anim, map), img));

    const bgTask = this.loadImage(STRESS_BG_URL)
      .then((img) => {
        this.stressStageAssets.bg = img;
      })
      .catch(() => {});
    const bricksTask = this.loadImage(STRESS_BRICKS_URL)
      .then((img) => {
        this.stressStageAssets.bricks = img;
      })
      .catch(() => {});

    const picoNeneTask = loadAtlas(PICO_NENE_ANIM_URL, PICO_NENE_MAP_URL, PICO_NENE_PNG_URL)
      .then((r) => {
        if (!this.disposed) this.picoNeneRenderer = r;
      })
      .catch(() => {});
    const picoNeneDeathTask = loadAtlas(
      PICO_NENE_DEATH_ANIM_URL,
      PICO_NENE_DEATH_MAP_URL,
      PICO_NENE_DEATH_PNG_URL
    )
      .then((r) => {
        if (!this.disposed) this.picoNeneDeathRenderer = r;
      })
      .catch(() => {});
    const tankBasicTask = loadAtlas(
      TANKMAN_BASIC_ANIM_URL,
      TANKMAN_BASIC_MAP_URL,
      TANKMAN_BASIC_PNG_URL
    )
      .then((r) => {
        if (!this.disposed) this.tankmanAtlases.basic = r;
      })
      .catch(() => {});
    const tankBloodyTask = loadAtlas(
      TANKMAN_BLOODY_ANIM_URL,
      TANKMAN_BLOODY_MAP_URL,
      TANKMAN_BLOODY_PNG_URL
    )
      .then((r) => {
        if (!this.disposed) this.tankmanAtlases.bloody = r;
      })
      .catch(() => {});
    const tankWeek7Task = loadAtlas(
      TANKMAN_WEEK7_ANIM_URL,
      TANKMAN_WEEK7_MAP_URL,
      TANKMAN_WEEK7_PNG_URL
    )
      .then((r) => {
        if (!this.disposed) this.tankmanAtlases.week7 = r;
      })
      .catch(() => {});
    const tankEndingTask = loadAtlas(
      TANKMAN_ENDING_ANIM_URL,
      TANKMAN_ENDING_MAP_URL,
      TANKMAN_ENDING_PNG_URL
    )
      .then((r) => {
        if (!this.disposed) this.tankmanAtlases.ending = r;
      })
      .catch(() => {});

    const lyricsTask = fetch(STRESS_LYRICS_SRT_URL)
      .then((r) => (r.ok ? r.text() : ''))
      .then((t) => {
        if (t) this.stressLyricsCues = parseSrt(t);
      })
      .catch(() => {});
    const endSrtTask = fetch(STRESS_END_SRT_URL)
      .then((r) => (r.ok ? r.text() : ''))
      .then((t) => {
        if (t) this.stressEndCues = parseSrt(t);
      })
      .catch(() => {});

    this.stressAssetsLoadingPromise = Promise.all([
      bgTask,
      bricksTask,
      picoNeneTask,
      picoNeneDeathTask,
      tankBasicTask,
      tankBloodyTask,
      tankWeek7Task,
      tankEndingTask,
      lyricsTask,
      endSrtTask,
    ]).then(() => {
      this.stressAssetsLoaded = true;
    });
    return this.stressAssetsLoadingPromise;
  }

  private ensureGfMenuLoaded(): Promise<void> {
    if (this.gfMenuRenderer) return Promise.resolve();
    if (this.gfMenuLoadingPromise) return this.gfMenuLoadingPromise;
    this.gfMenuLoadingPromise = loadGfRenderer()
      .then((r) => {
        if (this.disposed) {
          r.dispose();
          return;
        }
        this.gfMenuRenderer = r;
      })
      .catch(() => {
        this.gfMenuLoadingPromise = null;
      });
    return this.gfMenuLoadingPromise;
  }

  private ensureTank7AssetsLoaded(): Promise<void> {
    if (this.tank7Loaded) return Promise.resolve();
    if (this.tank7LoadingPromise) return this.tank7LoadingPromise;
    this.tank7LoadingPromise = loadTank7Assets((url) => this.loadImage(url))
      .then((assets) => {
        if (!this.disposed) {
          this.tank7Assets = assets;
          this.tank7Loaded = true;
        }
      })
      .catch(() => {
        this.tank7LoadingPromise = null;
      });
    return this.tank7LoadingPromise;
  }

  private ensureSpaghettiAssetsLoaded(): Promise<void> {
    if (this.spaghettiLoaded) return Promise.resolve();
    if (this.spaghettiLoadingPromise) return this.spaghettiLoadingPromise;
    this.spaghettiLoadingPromise = loadSpaghettiBundle((url) => this.loadImage(url))
      .then((bundle) => {
        if (this.disposed) {
          disposeSpaghettiBundle(bundle);
          return;
        }
        this.spaghettiBundle = bundle;
        this.spaghettiLoaded = true;
      })
      .catch(() => {
        this.spaghettiLoadingPromise = null;
      });
    return this.spaghettiLoadingPromise;
  }

  private ensureGarcelloAssetsLoaded(): Promise<void> {
    if (this.garcelloLoaded) return Promise.resolve();
    if (this.garcelloLoadingPromise) return this.garcelloLoadingPromise;
    this.garcelloLoadingPromise = loadGarcelloBundle((url) => this.loadImage(url))
      .then((bundle) => {
        if (this.disposed) {
          disposeGarcelloBundle(bundle);
          return;
        }
        this.garcelloBundle = bundle;
        this.garcelloLoaded = true;
      })
      .catch(() => {
        this.garcelloLoadingPromise = null;
      });
    return this.garcelloLoadingPromise;
  }

  private ensureStageAndCharAssets(
    stage: StageId,
    opponentChar: OpponentCharId
  ): Promise<unknown> | void {
    const tasks: Array<Promise<unknown>> = [];
    if (stage === 'philly-streets' && !this.streetsAssetsLoaded) {
      tasks.push(this.ensureStreetsAssetsLoaded());
    } else if (stage === 'philly-blazin' && !this.blazinAssetsLoaded) {
      tasks.push(this.ensureBlazinAssetsLoaded());
    } else if (stage === 'limo' && !this.limoAssetsLoaded) {
      tasks.push(this.ensureLimoAssetsLoaded());
    } else if (stage === 'main-stage-erect' && !this.mainStageErectLoaded) {
      tasks.push(this.ensureMainStageErectLoaded());
    } else if (stage === 'qt-stage' && !this.qtStageLoaded) {
      tasks.push(this.ensureQtStageLoaded());
    } else if (stage === 'blissful-stage' && !this.blissfulStageLoaded) {
      tasks.push(this.ensureBlissfulStageLoaded());
    } else if (stage === 'spooky-mansion-erect' && !this.spookyAssetsLoaded) {
      tasks.push(this.ensureSpookyAssetsLoaded());
    } else if (stage === 'tankman-battlefield-erect' && !this.stressAssetsLoaded) {
      tasks.push(this.ensureStressAssetsLoaded());
    } else if (stage === 'tankman-battlefield') {
      if (!this.tank7Loaded) tasks.push(this.ensureTank7AssetsLoaded());
      if (!this.stressAssetsLoaded) tasks.push(this.ensureStressAssetsLoaded());
    } else if (stage === 'spaghetti-truck' && !this.spaghettiLoaded) {
      tasks.push(this.ensureSpaghettiAssetsLoaded());
    } else if (stage === 'garcello-alley' && !this.garcelloLoaded) {
      tasks.push(this.ensureGarcelloAssetsLoaded());
    }
    if (opponentChar === 'dad' && !this.mainStageErectLoaded) {
      tasks.push(this.ensureMainStageErectLoaded());
    } else if (opponentChar === 'darnell' && !this.streetsAssetsLoaded) {
      tasks.push(this.ensureStreetsAssetsLoaded());
    } else if (opponentChar === 'mom' && !this.limoAssetsLoaded) {
      tasks.push(this.ensureLimoAssetsLoaded());
    } else if (opponentChar === 'tankman' && !this.stressAssetsLoaded) {
      tasks.push(this.ensureStressAssetsLoaded());
    } else if ((opponentChar === 'kb' || opponentChar === 'qt') && !this.qtStageLoaded) {
      tasks.push(this.ensureQtStageLoaded());
    } else if (opponentChar === 'spooky-dark' && !this.spookyAssetsLoaded) {
      tasks.push(this.ensureSpookyAssetsLoaded());
    } else if (opponentChar === 'garcello' && !this.garcelloLoaded) {
      tasks.push(this.ensureGarcelloAssetsLoaded());
    }
    if (tasks.length === 1) return tasks[0];
    if (tasks.length > 1) return Promise.all(tasks);
  }

  private clearModState(): void {
    this.activeMod = null;
    this.activeModDifficulty = null;
    this.audio.clearCustomMod();
  }

  public clearActiveModIfDeleted(modId: string): void {
    if (this.activeMod?.id !== modId) return;
    this.audio.stopDeathLoop();
    this.audio.stopSong();
    this.clearModState();
    this.loadError = null;
    if (this.phase === 'playing' || this.phase === 'paused' || this.phase === 'victory' || this.phase === 'death') {
      this.phase = 'songSelect';
      this.syncBodyDataset();
    }
    this.pushHud(true);
  }

  private getActiveStage(): StageId {
    return this.activeMod ? this.activeMod.stage : getSongConfig(this.settings.songId).stage;
  }

  private getActiveOpponent(): OpponentCharId {
    return this.activeMod
      ? this.activeMod.opponentChar
      : getSongConfig(this.settings.songId).opponentChar;
  }

  private getActivePlayer(): PlayerCharId {
    return this.activeMod
      ? this.activeMod.playerChar
      : getSongConfig(this.settings.songId).playerChar;
  }

  private getActiveBpm(): number {
    return this.activeMod ? this.activeMod.bpm : getSongConfig(this.settings.songId).bpm;
  }

  private getEffectiveDifficulty(): Difficulty {
    return this.activeMod && this.activeModDifficulty
      ? this.activeModDifficulty
      : this.settings.difficulty;
  }

  private isPhillyStreets(): boolean {
    return this.getActiveStage() === 'philly-streets';
  }

  private isBlazin(): boolean {
    return this.getActiveStage() === 'philly-blazin';
  }

  private is2HotBfMix(): boolean {
    return !this.activeMod && this.settings.songId === '2hot-bf-mix';
  }

  private isMilfPico(): boolean {
    return this.getActiveStage() === 'limo';
  }

  private isMainStageErect(): boolean {
    return this.getActiveStage() === 'main-stage-erect';
  }

  private isQtStage(): boolean {
    return this.getActiveStage() === 'qt-stage';
  }

  private isBlissfulStage(): boolean {
    return this.getActiveStage() === 'blissful-stage';
  }

  private isSpookyStage(): boolean {
    return this.getActiveStage() === 'spooky-mansion-erect';
  }

  private isTankmanBattlefield(): boolean {
    return this.getActiveStage() === 'tankman-battlefield-erect';
  }

  private isTank7Stage(): boolean {
    return this.getActiveStage() === 'tankman-battlefield';
  }

  private isSpaghettiStage(): boolean {
    return this.getActiveStage() === 'spaghetti-truck';
  }

  private isSpaghettiSong(): boolean {
    return !this.activeMod && this.settings.songId === 'spaghetti';
  }

  private isSpaghettiPico(): boolean {
    return !this.activeMod && this.settings.songId === 'spaghetti-pico';
  }

  private isAnySpaghettiSong(): boolean {
    return this.isSpaghettiSong() || this.isSpaghettiPico();
  }

  private isGarcelloStage(): boolean {
    return this.getActiveStage() === 'garcello-alley';
  }

  private isNervesPico(): boolean {
    return !this.activeMod && this.settings.songId === 'nerves-pico';
  }

  private triggerSpaghettiSing(lane: LaneIndex, holdSec: number, kind?: string, isMiss = false): void {
    const dir = lane === 0 ? 'left' : lane === 1 ? 'down' : lane === 2 ? 'up' : 'right';
    const st = this.spaghettiAnim;
    const setMember = (id: SpaghettiMemberId, label: string) => {
      const m = st.members[id];
      m.label = label;
      m.time = 0;
      m.loop = false;
      m.holdTimer = Math.max(0.32, holdSec);
    };

    if (this.isSpaghettiPico()) {
      const isAlt = kind === 'Alt Animation' || kind === '-alt';
      const picoSingLabels = ['Pico NOTE LEFT', 'Pico Down Note', 'pico Up note', 'Pico Note Right'] as const;
      const picoAltLabels = ['Pico Left Alt', 'Pico Down Alt', 'Pico Up Alt', 'Pico Right Alt'] as const;
      const picoMissLabels = ['Pico NOTE LEFT miss', 'Pico Down Note MISS', 'pico Up note miss', 'Pico Note Right Miss'] as const;
      st.picoLabel = isMiss
        ? picoMissLabels[lane]
        : kind === 'hey'
        ? 'Pico HEY!!'
        : isAlt
        ? picoAltLabels[lane]
        : picoSingLabels[lane];
      st.picoTime = 0;
      st.picoLoop = false;
      st.picoHoldTimer = Math.max(0.32, holdSec);

      // sakura_97031435.lua: mirror player (Pico) hits on standalone Sakura whenever !isSakuraBusy or SakuraNote
      if (kind === 'SakuraNote' || !st.isSakuraBusy) {
        setMember('sakura', isMiss ? `${dir} miss` : dir);
      }

      const singer = st.activeSinger;
      if (singer === 'all') {
        setMember('yunjin', isMiss ? `${dir} miss` : dir);
        setMember('kazuha', isMiss ? `${dir} miss` : dir);
        setMember('chaewon', isMiss ? `${dir} miss` : dir);
        setMember('eunchae', isMiss ? `${dir} miss` : dir);
        setMember('sakura', isMiss ? `${dir} miss` : dir);
      } else if (
        singer === 'yunjin' ||
        singer === 'kazuha' ||
        singer === 'chaewon' ||
        singer === 'eunchae' ||
        singer === 'sakura'
      ) {
        setMember(singer, isMiss ? `${dir} miss` : dir);
      }
      return;
    }

    if (kind === 'sakura-joint') {
      setMember('sakura', isMiss ? `joint ${dir} miss` : `joint ${dir}`);
      return;
    }
    if (kind === 'sakura-bf1') {
      setMember('sakura', isMiss ? `joint ${dir} miss` : `bf ${dir} a`);
      return;
    }
    if (kind === 'sakura-bf2') {
      setMember('sakura', isMiss ? `joint ${dir} miss` : `bf ${dir} b`);
      return;
    }

    const singer = st.activeSinger;
    if (singer === 'all') {
      setMember('yunjin', isMiss ? `${dir} miss` : dir);
      setMember('kazuha', isMiss ? `${dir} miss` : dir);
      setMember('chaewon', isMiss ? `${dir} miss` : dir);
      setMember('eunchae', isMiss ? `${dir} miss` : dir);
      setMember('sakura', isMiss ? `joint ${dir} miss` : `sakura ${dir}`);
    } else if (singer === 'sakura') {
      setMember('sakura', isMiss ? `joint ${dir} miss` : `sakura ${dir}`);
    } else if (singer === 'bf') {
      st.bfAltToggle = !st.bfAltToggle;
      setMember('sakura', isMiss ? `joint ${dir} miss` : `bf ${dir} ${st.bfAltToggle ? 'b' : 'a'}`);
    } else if (
      singer === 'yunjin' ||
      singer === 'kazuha' ||
      singer === 'chaewon' ||
      singer === 'eunchae'
    ) {
      setMember(singer, isMiss ? `${dir} miss` : dir);
    } else {
      // Default: drive the combined Sakura+BF sprite so every player note animates BF
      st.bfAltToggle = !st.bfAltToggle;
      setMember('sakura', isMiss ? `joint ${dir} miss` : `bf ${dir} ${st.bfAltToggle ? 'b' : 'a'}`);
    }
  }

  private isPicoHoldingNene(): boolean {
    return this.getActivePlayer() === 'pico-holding-nene';
  }

  private isStressPico(): boolean {
    return !this.activeMod && this.settings.songId === 'stress-pico';
  }

  private isPicoPlayer(): boolean {
    const p = this.getActivePlayer();
    return p === 'pico' || p === 'pico-holding-nene';
  }

  // ---------------------------------------------------------------------------
  // Public Controls (called by UI buttons, options panel & touch pads)
  // ---------------------------------------------------------------------------

  public openWeekSelect(): void {
    this.audio.playMenuClick();
    this.audio.stopDeathLoop();
    this.audio.stopSong();
    this.audio.startMenuMusic();
    this.audio.setMenuMusicDucked(false);
    this.clearModState();
    this.loadError = null;
    this.activeWeekId = null;
    this.activeCutscene = null;
    this.weekCompleted = false;
    this.phase = 'weekSelect';
    this.phaseEnteredAt = performance.now();
    void this.ensureStreetsAssetsLoaded();
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public startWeek(weekId: WeekId): void {
    const week = WEEKS.find((w) => w.id === weekId);
    if (!week) return;
    this.audio.playMenuClick();
    this.audio.stopDeathLoop();
    this.audio.stopSong();
    this.audio.stopSongPreview();
    this.audio.stopMenuMusic();
    this.clearModState();
    this.loadError = null;
    this.activeWeekId = week.id;
    this.activeWeekStep = 0;
    this.weekCompleted = false;
    // Defer heavy asset decoding until after the intro cutscene finishes to avoid video lag
    this.runCurrentWeekStep();
  }

  public finishCutscene(): void {
    // Guard strictly so duplicate onEnded + keypress events never skip 2 steps!
    if (this.phase !== 'cutscene') return;
    this.activeCutscene = null;
    if (this.pendingSongCutsceneSongId) {
      const targetId = this.pendingSongCutsceneSongId;
      this.pendingSongCutsceneSongId = null;
      void this.startSong(targetId, false, true);
      return;
    }
    if (this.activeWeekId) {
      this.activeWeekStep += 1;
      this.runCurrentWeekStep();
    } else {
      this.openSongSelect();
    }
  }

  public finishTankmanEnding(): void {
    if (this.phase !== 'tankmanEnding') return;
    this.stressEndingSubtitle = '';
    this.phase = 'victory';
    this.phaseEnteredAt = performance.now();
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public finishPicoIntro(fromAutoOrClick = true): void {
    if (this.phase !== 'picoIntro') return;
    // Brief cooldown against lingering Enter/Space/Esc keydown from cutscene skip
    if (!fromAutoOrClick && performance.now() - this.phaseEnteredAt < 500) return;
    if (this.activeWeekId) {
      this.activeWeekStep += 1;
      this.runCurrentWeekStep();
    } else {
      void this.startSong('darnell', false, true);
    }
  }

  public advanceWeekStep(): void {
    if (!this.activeWeekId) {
      this.openSongSelect();
      return;
    }
    this.activeWeekStep += 1;
    this.runCurrentWeekStep();
  }

  private runCurrentWeekStep(): void {
    const week = WEEKS.find((w) => w.id === this.activeWeekId);
    if (!week || this.activeWeekStep >= week.steps.length) {
      this.weekCompleted = true;
      this.phase = 'victory';
      this.phaseEnteredAt = performance.now();
      this.syncBodyDataset();
      this.pushHud(true);
      return;
    }

    const step = week.steps[this.activeWeekStep];
    if (step.type === 'cutscene') {
      this.audio.stopSong();
      this.audio.stopSongPreview();
      this.audio.stopMenuMusic();
      this.activeCutscene = {
        videoUrl: step.videoUrl,
        title: step.title,
        subtitle: step.subtitle,
      };
      this.phase = 'cutscene';
      this.phaseEnteredAt = performance.now();
      this.syncBodyDataset();
      this.pushHud(true);
      return;
    }

    if (step.type === 'picoIntro') {
      this.audio.stopSong();
      this.audio.stopSongPreview();
      this.audio.stopMenuMusic();
      this.clearModState();
      this.settings.songId = 'darnell';
      this.picoIntroStage = 'pissed';
      this.picoIntroTime = 0;
      this.phase = 'picoIntro';
      this.phaseEnteredAt = performance.now();
      void this.ensurePicoIntroLoaded();
      this.syncBodyDataset();
      this.pushHud(true);
      return;
    }

    if (step.type === 'song') {
      void this.startSong(step.songId, true, true);
    }
  }

  public openCharSelect(): void {
    this.audio.playMenuClick();
    this.audio.startMenuMusic();
    this.audio.setMenuMusicDucked(false);
    this.phase = 'charSelect';
    this.phaseEnteredAt = performance.now();
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public closeCharSelect(): void {
    this.audio.playMenuClick();
    this.phase = 'songSelect';
    this.phaseEnteredAt = performance.now();
    this.audio.playSongPreview(this.settings.songId);
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public setPlayableChar(char: PlayableCharFilter): void {
    this.audio.playMenuClick();
    this.playableChar = char;
    try {
      window.localStorage.setItem(PLAYABLE_CHAR_STORAGE_KEY, char);
    } catch {
      // ignore storage errors
    }
    const list = getSongsForPlayableChar(char);
    if (list.length > 0 && !list.some((s) => s.id === this.settings.songId)) {
      this.selectSong(list[0].id);
    }
    this.phase = 'songSelect';
    this.phaseEnteredAt = performance.now();
    this.audio.playSongPreview(this.settings.songId);
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public openSongSelect(): void {
    this.audio.playMenuClick();
    this.audio.stopDeathLoop();
    this.audio.stopSong();
    this.clearModState();
    this.pendingSongCutsceneSongId = null;
    this.loadError = null;
    this.activeWeekId = null;
    this.activeCutscene = null;
    this.weekCompleted = false;
    // Keep selected song consistent with the active playable character filter
    const filtered = getSongsForPlayableChar(this.playableChar);
    if (filtered.length > 0 && !filtered.some((s) => s.id === this.settings.songId)) {
      this.settings.songId = filtered[0].id;
      this.settings.difficulty = normalizeDifficultyForSong(
        filtered[0].id,
        this.settings.difficulty
      );
      this.audio.setActiveSong(filtered[0].id);
      this.bestScore = this.readBestScore(filtered[0].id, this.settings.difficulty);
    }
    this.phase = 'songSelect';
    this.phaseEnteredAt = performance.now();
    this.audio.playSongPreview(this.settings.songId);
    void this.ensureStageAndCharAssets(this.getActiveStage(), this.getActiveOpponent());
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public selectSong(songId: SongId): void {
    const wasMod = Boolean(this.activeMod);
    this.clearModState();
    if (!wasMod && this.settings.songId === songId) return;
    this.audio.playMenuClick();
    const nextDiff = normalizeDifficultyForSong(songId, this.settings.difficulty);
    this.settings = {
      ...this.settings,
      songId,
      difficulty: nextDiff,
    };
    this.audio.setActiveSong(songId);
    this.bestScore = this.readBestScore(songId, nextDiff);
    if (this.phase === 'songSelect') {
      this.audio.playSongPreview(songId);
    }
    const cfg = getSongConfig(songId);
    void this.ensureStageAndCharAssets(cfg.stage, cfg.opponentChar);
    this.saveSettings();
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public setCursorSkin(skin: CursorSkin): void {
    this.updateSettings({ cursorSkin: skin });
  }

  public updateSettings(patch: Partial<GameSettings>): void {
    if (
      patch.songId !== undefined ||
      patch.gameMode !== undefined ||
      patch.difficulty !== undefined ||
      patch.scrollDirection !== undefined ||
      patch.cursorSkin !== undefined
    ) {
      this.audio.playMenuClick();
    }
    const targetSongId = patch.songId ?? this.settings.songId;
    const rawDiff = patch.difficulty ?? this.settings.difficulty;
    const normalizedDiff = normalizeDifficultyForSong(targetSongId, rawDiff);

    this.settings = {
      ...this.settings,
      ...patch,
      songId: targetSongId,
      difficulty: normalizedDiff,
      trackVolumes: patch.trackVolumes
        ? { ...this.settings.trackVolumes, ...patch.trackVolumes }
        : this.settings.trackVolumes,
    };

    if (patch.songId !== undefined) {
      this.clearModState();
      this.audio.setActiveSong(targetSongId);
      const cfg = getSongConfig(targetSongId);
      void this.ensureStageAndCharAssets(cfg.stage, cfg.opponentChar);
    }
    if (patch.difficulty !== undefined || patch.songId !== undefined) {
      this.bestScore = this.readBestScore(this.settings.songId, this.settings.difficulty);
      const cacheKey = this.getChartCacheKey(this.settings.songId, this.settings.difficulty);
      const rawChart = this.chartsCache[cacheKey];
      if (rawChart && (this.phase === 'title' || this.phase === 'songSelect')) {
        this.chart = parseChartJson(
          rawChart,
          this.settings.difficulty,
          getSongConfig(this.settings.songId).bpm,
          this.eventsCache[this.settings.songId]
        );
      }
    }
    if (patch.muted !== undefined) {
      this.audio.setMuted(patch.muted);
    }
    if (patch.trackVolumes !== undefined) {
      this.audio.setTrackVolumes(this.settings.trackVolumes);
    }
    if (patch.gameMode !== undefined) {
      document.body.dataset.gameMode = patch.gameMode;
    }
    if (patch.cursorSkin !== undefined) {
      document.body.dataset.cursorSkin = patch.cursorSkin;
    }

    this.saveSettings();
    this.pushHud(true);
  }

  public setGameMode(mode: GameMode): void {
    this.updateSettings({ gameMode: mode });
  }

  public setDifficulty(diff: Difficulty): void {
    this.updateSettings({ difficulty: diff });
  }

  public setScrollDirection(dir: ScrollDirection): void {
    this.updateSettings({ scrollDirection: dir });
  }

  public setGhostTapping(enabled: boolean): void {
    this.audio.playMenuClick();
    this.updateSettings({ ghostTapping: enabled });
  }

  public setTrackVolume(id: keyof TrackVolumes, val: number): void {
    const clamped = Math.max(0, Math.min(1, val));
    this.updateSettings({
      trackVolumes: { ...this.settings.trackVolumes, [id]: clamped },
    });
  }

  public toggleMute(): void {
    this.updateSettings({ muted: !this.settings.muted });
  }

  public resetDefaultOptions(): void {
    this.audio.playMenuClick();
    this.settings = {
      ...DEFAULT_GAME_SETTINGS,
      songId: this.settings.songId,
      difficulty: this.settings.difficulty,
      gameMode: this.settings.gameMode,
      trackVolumes: { ...DEFAULT_TRACK_VOLUMES },
    };
    this.audio.setMuted(false);
    this.audio.setTrackVolumes(this.settings.trackVolumes);
    document.body.dataset.cursorSkin = this.settings.cursorSkin;
    this.saveSettings();
    this.pushHud(true);
  }

  public async startCustomMod(modId: string): Promise<void> {
    if (this.isStartingSong) return;
    this.isStartingSong = true;
    try {
      const mod = await getCustomMod(modId);
      if (!mod) throw new Error('No se encontró ese mod en el navegador.');
      this.audio.stopDeathLoop();
      this.audio.stopSong();
      this.audio.stopMenuMusic();
      this.clearModState();
      this.pendingSongCutsceneSongId = null;
      this.tankmanBloody = false;
      this.stressEndingSubtitle = '';
      this.activeMod = mod;
      const diff = mod.difficulties.includes(this.settings.difficulty)
        ? this.settings.difficulty
        : mod.defaultDifficulty;
      this.activeModDifficulty = diff;
      this.activeWeekId = null;
      this.weekCompleted = false;
      this.phase = 'loading';
      this.phaseEnteredAt = performance.now();
      this.loadError = null;
      this.loadProgress = { loaded: 1, total: 4, label: `Cargando mod ${mod.title}...` };
      this.syncBodyDataset();
      this.pushHud(true);

      await this.audio.resumeContext();
      if (!this.baseAssetsReady) await this.preloadBaseAssets();
      const stageTask = this.ensureStageAndCharAssets(mod.stage, mod.opponentChar);
      if (stageTask) await stageTask;
      if (mod.playerChar === 'pico-holding-nene') {
        await this.ensureStressAssetsLoaded();
      } else if (mod.playerChar === 'pico' && mod.stage !== 'philly-blazin') {
        void this.ensurePicoDeathLoaded();
      } else if (mod.playerChar === 'bf') {
        void this.ensureGfMenuLoaded();
      }

      // Clone chartJson defensively so parsing or mutating never corrupts stored mod objects
      const safeChart = parseChartJson(mod.chartJson, diff, mod.bpm);
      if (safeChart.notes.length === 0) {
        throw new Error(`El chart de "${mod.title}" no contiene notas jugables.`);
      }
      this.chart = safeChart;
      const fallbackDurMs = Math.max(20000, this.chart.lastNoteTimeMs + 3000);

      await this.audio.loadCustomModTracks(
        mod.id,
        {
          inst: mod.instBlob,
          player: mod.playerVoicesBlob,
          opponent: mod.opponentVoicesBlob,
        },
        fallbackDurMs,
        (p) => {
          this.loadProgress = { loaded: p.loaded, total: p.total, label: p.label };
          this.hudDirty = true;
          this.pushHud(true);
        }
      );

      this.resetRunState();
      this.beginCountdownPreRoll();
      this.phase = 'playing';
      this.phaseEnteredAt = performance.now();
      this.lastFrameTime = performance.now();
      this.syncBodyDataset();
      this.pushHud(true);
    } catch (err) {
      this.audio.stopSong();
      this.clearModState();
      this.audio.setActiveSong(this.settings.songId);
      this.loadError = err instanceof Error ? err.message : 'Error iniciando mod.';
      this.phase = 'songSelect';
      this.syncBodyDataset();
      this.pushHud(true);
    } finally {
      this.isStartingSong = false;
    }
  }

  private resetRunState(): void {
    this.p1 = createSideState();
    this.p2 = createSideState();
    this.isNewHighScore = false;
    this.kbAnim = 'idle';
    this.kbAnimTime = 0;
    this.kbAnimLoop = false;
    this.kbHoldTimer = 0;
    this.kbIntroTime = 0;
    this.sawWarning = 0;
    this.sawToggle = false;
    this.bfHurtToggle = false;
    this.bfQtSpecialAnim = null;
    this.bfQtSpecialTime = 0;
    this.bfQtSpecialTimer = 0;
    this.bfQtSpecialLoop = false;
    this.qtAnim = 'idle';
    this.qtAnimTime = 0;
    this.qtAnimLoop = false;
    this.qtHoldTimer = 0;
    this.qtActionLock = 0;
    this.qtDanceShowTimer = 0;
    this.qtDanceTime = 0;
    this.picoBlissfulAnim = null;
    this.picoBlissfulTime = 0;
    this.picoBlissfulTimer = 0;
    this.picoBlissfulLoop = false;
    this.neneBlissfulAnim = 'huh';
    this.neneBlissfulTime = 0;
    this.neneBlissfulLoop = false;
    this.health = START_HEALTH;
    this.ghostHealth = START_HEALTH;
    this.songTimeMs = 0;
    this.countdownActive = false;
    this.countdownRemainingMs = 0;
    this.countdownLastTick = null;
    this.countdownGoBannerMs = 0;
    this.startupGraceMs = 0;
    this.songEndHandled = false;
    this.lastBeatInt = -1;
    this.beatBounce = 0;
    this.cameraBopScale = 0;
    this.cameraZoom = 0.96;
    this.cameraFocusX = this.settings.gameMode === '2p' ? 0 : -0.35;
    this.screenShake = 0;
    this.lightIndex = 0;
    this.lightAlpha = 0.85;
    this.trainProgress = -1;
    this.trainCooldownBeats = 16;
    this.trafficPhase = 'green';
    this.trafficAnimTime = 2;
    this.trafficTimerSec = 0;
    this.nextEventIdx = 0;
    this.activeLyric = '';
    this.lyricPop = 0;
    this.letterboxAmount = 0;
    this.stormIntensity = 0;
    this.lightningFlash = 0;
    this.lightningCooldownSec = 4.2;
    this.camFlashAlpha = 0;
    this.splitScreenTimer = 0;
    this.sprayCan = {
      active: false,
      startX: 0,
      startY: 0,
      targetX: 0,
      targetY: 0,
      progress: 0,
      shot: false,
      explodeTimer: 0,
    };
    this.bulletTracer.active = false;
    this.picoActionLockTimer = 0;
    this.darnellActionLockTimer = 0;
    this.picoShootingAnim = null;
    this.picoShootingTime = 0;
    this.activeSpeaker = null;
    this.lastPlayerSingMs = -9999;
    this.lastOpponentSingMs = -9999;
    this.blazin.reset();
    this.deathConfirmFlash = 0;
    this.deathSpotlightAlpha = 0;
    this.picoDeathTime = 0;
    this.picoNeneActionLock = 0;
    this.tankmanActionLock = 0;
    this.tankmanBloody = false;
    this.stressEndingTime = 0;
    this.stressEndingSubtitle = '';
    this.spaghettiAnim = createInitialSpaghettiAnimState(
      this.isAnySpaghettiSong(),
      this.isSpaghettiPico()
    );
    this.garcelloAnim = createInitialGarcelloAnimState();
    this.clearHeldInputs();
    this.particles.clear();
    this.playBfAnim('idle', false, 0, false);
    this.playPicoAnim('idle', false, 0, false);
    this.playDarnellAnim('idle', 0, false);
    this.playMomAnim('idle', 0, false);
    this.playDadAnim('idle', 0, false);
    this.playPicoNeneAnim('idle', 0, false, false);
    this.playTankmanAnim('idle', 0, false);
  }

  public async startSong(
    songIdOverride?: SongId,
    keepWeekContext = false,
    skipIntroCutscene = false
  ): Promise<void> {
    if (this.isStartingSong) return;
    if (this.activeMod && songIdOverride === undefined) {
      await this.startCustomMod(this.activeMod.id);
      return;
    }
    this.clearModState();
    if (!keepWeekContext && songIdOverride === undefined && this.phase === 'songSelect') {
      this.activeWeekId = null;
      this.weekCompleted = false;
    }
    if (songIdOverride && songIdOverride !== this.settings.songId) {
      this.selectSong(songIdOverride);
    }
    const song = getSongConfig(this.settings.songId);

    // Stop looping main menu music & Freeplay preview before cutscene or song playback
    this.audio.stopSongPreview();
    this.audio.stopMenuMusic();

    // If this song has an intro cutscene (e.g. Stress Pico Mix STREESENTER.mp4), play it first
    if (!skipIntroCutscene && !keepWeekContext && song.introCutscene) {
      this.audio.stopDeathLoop();
      this.audio.stopSong();
      this.pendingSongCutsceneSongId = song.id;
      this.activeCutscene = {
        videoUrl: song.introCutscene.videoUrl,
        title: song.introCutscene.title,
        subtitle: song.introCutscene.subtitle,
      };
      this.phase = 'cutscene';
      this.phaseEnteredAt = performance.now();
      // Defer heavy atlas decoding until after cutscene completes so video stays silky smooth
      this.syncBodyDataset();
      this.pushHud(true);
      return;
    }

    this.isStartingSong = true;
    try {
      await this.audio.resumeContext();
      this.audio.stopDeathLoop();
      this.audio.setActiveSong(song.id);

      const diffForChart = normalizeDifficultyForSong(song.id, this.settings.difficulty);
      const chartCacheKey = this.getChartCacheKey(song.id, diffForChart);
      const needLoad =
        !this.baseAssetsReady ||
        !this.audio.isLoaded(song.id) ||
        !this.chartsCache[chartCacheKey] ||
        (song.eventsUrl && !this.eventsCache[song.id]) ||
        (song.stage === 'philly-streets' && !this.streetsAssetsLoaded) ||
        (song.stage === 'philly-blazin' && !this.blazinAssetsLoaded) ||
        (song.stage === 'limo' && !this.limoAssetsLoaded) ||
        (song.stage === 'main-stage-erect' && !this.mainStageErectLoaded) ||
        (song.stage === 'qt-stage' && !this.qtStageLoaded) ||
        (song.stage === 'blissful-stage' && !this.blissfulStageLoaded) ||
        (song.stage === 'spooky-mansion-erect' && !this.spookyAssetsLoaded) ||
        (song.stage === 'tankman-battlefield' && !this.tank7Loaded) ||
        (song.stage === 'spaghetti-truck' && !this.spaghettiLoaded) ||
        (song.stage === 'garcello-alley' && !this.garcelloLoaded) ||
        ((song.opponentChar === 'kb' || song.opponentChar === 'qt') && !this.qtStageLoaded) ||
        (song.opponentChar === 'spooky-dark' && !this.spookyAssetsLoaded) ||
        (song.opponentChar === 'garcello' && !this.garcelloLoaded) ||
        ((song.stage === 'tankman-battlefield-erect' ||
          song.stage === 'tankman-battlefield' ||
          song.playerChar === 'pico-holding-nene' ||
          song.opponentChar === 'tankman') &&
          !this.stressAssetsLoaded);

      if (needLoad) {
        this.phase = 'loading';
        this.phaseEnteredAt = performance.now();
        this.loadError = null;
        this.loadProgress = { loaded: 1, total: 5, label: `Cargando ${song.title}...` };
        this.syncBodyDataset();
        this.pushHud(true);

        if (!this.baseAssetsReady) {
          await this.preloadBaseAssets();
        }
        const tasks: Array<Promise<unknown>> = [
          this.ensureChartLoaded(song.id, diffForChart),
          this.audio.loadSongTracks(song.id, (p) => {
            this.loadProgress = {
              loaded: 1 + p.loaded,
              total: p.total + 2,
              label: p.label,
            };
            this.hudDirty = true;
            this.pushHud(true);
          }),
        ];
        const stageTask = this.ensureStageAndCharAssets(song.stage, song.opponentChar);
        if (stageTask) tasks.push(stageTask);
        if (song.playerChar === 'pico-holding-nene') {
          tasks.push(this.ensureStressAssetsLoaded());
        } else if (song.playerChar === 'pico' && song.stage !== 'philly-blazin') {
          tasks.push(this.ensurePicoDeathLoaded());
        } else if (song.playerChar === 'bf' || song.playerChar === 'bf-holding-gf') {
          void this.ensureBfFakeDeathLoaded();
          if (song.playerChar === 'bf') {
            tasks.push(this.ensureGfMenuLoaded());
          }
        }
        await Promise.all(tasks);
      } else if (song.playerChar === 'pico' && song.stage !== 'philly-blazin') {
        void this.ensurePicoDeathLoaded();
      } else if (song.playerChar === 'bf' || song.playerChar === 'bf-holding-gf') {
        void this.ensureBfFakeDeathLoaded();
        if (song.playerChar === 'bf' && !this.gfMenuRenderer) {
          void this.ensureGfMenuLoaded();
        }
      }

      const rawChart = this.chartsCache[chartCacheKey];
      if (!rawChart) {
        throw new Error(`No se encontró el chart de ${song.title}`);
      }
      this.settings.difficulty = diffForChart;
      this.chart = parseChartJson(rawChart, diffForChart, song.bpm, this.eventsCache[song.id]);

      this.resetRunState();
      this.beginCountdownPreRoll();
      this.phase = 'playing';
      this.phaseEnteredAt = performance.now();
      this.lastFrameTime = performance.now();
      this.syncBodyDataset();
      this.pushHud(true);

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    } catch (err) {
      this.loadError = err instanceof Error ? err.message : `No se pudo iniciar ${song.title}`;
      this.phase = 'songSelect';
      this.phaseEnteredAt = performance.now();
      this.syncBodyDataset();
      this.pushHud(true);
    } finally {
      this.isStartingSong = false;
    }
  }

  public pauseSong(): void {
    if (this.phase !== 'playing') return;
    if (!this.countdownActive) {
      this.audio.pauseSong();
    }
    this.clearHeldInputs();
    this.phase = 'paused';
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public async resumeSong(): Promise<void> {
    if (this.phase !== 'paused') return;
    this.phase = 'playing';
    this.lastFrameTime = performance.now();
    this.syncBodyDataset();
    this.pushHud(true);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (!this.countdownActive) {
      await this.audio.resumeSong();
    }
  }

  private beginCountdownPreRoll(): void {
    // 1.4s smooth beat-synced ready countdown so stage/notes appear calmly with zero frame-1 lag or instant death.
    this.countdownActive = true;
    this.countdownRemainingMs = 1400;
    this.countdownLastTick = null;
    this.countdownGoBannerMs = 0;
    this.startupGraceMs = 450;
    this.songTimeMs = -1400;
  }

  public returnToTitle(): void {
    this.audio.stopDeathLoop();
    this.audio.stopSong();
    this.audio.startMenuMusic();
    this.audio.setMenuMusicDucked(false);
    this.clearModState();
    this.pendingSongCutsceneSongId = null;
    this.stressEndingSubtitle = '';
    this.tankmanBloody = false;
    this.clearHeldInputs();
    this.particles.clear();
    this.p1.ratingPopup = null;
    this.p2.ratingPopup = null;
    this.deathSpotlightAlpha = 0;
    this.deathConfirmFlash = 0;
    this.phase = 'title';
    this.playBfAnim('idle', false, 0, false);
    this.playPicoAnim('idle', false, 0, false);
    this.playDarnellAnim('idle', 0, false);
    this.playMomAnim('idle', 0, false);
    this.playDadAnim('idle', 0, false);
    this.playPicoNeneAnim('idle', 0, false, false);
    this.playTankmanAnim('idle', 0, false);
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public triggerDeath(): void {
    if (this.phase === 'death') return;
    this.health = 0;
    this.ghostHealth = 0;
    this.clearHeldInputs();
    this.audio.playDeathSfx();

    this.phase = 'death';
    this.phaseEnteredAt = performance.now();
    this.deathSubPhase = 'dies';
    this.deathConfirmFlash = 0;
    this.deathConfirmTimer = 0;
    this.deathSpotlightAlpha = 0;
    this.picoDeathTime = 0;
    this.fakeDeathTime = 0;
    this.useFakeDeath = !this.isPicoPlayer() && !this.isBlazin() && Math.random() < 0.30;
    this.p2.ratingPopup = null;

    if (this.isBlazin()) {
      this.blazin.triggerDeath('dies');
    } else if (this.isPicoHoldingNene()) {
      void this.ensureStressAssetsLoaded();
      this.playPicoNeneAnim('missDOWN', 99, true, false);
    } else if (this.isPicoPlayer()) {
      void this.ensurePicoDeathLoaded();
      this.playPicoAnim('missDOWN', false, 99, true);
    } else {
      if (this.useFakeDeath) {
        void this.ensureBfFakeDeathLoaded();
      }
      this.playBfAnim('dies', false, 99, false);
    }
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public confirmDeathRetry(): void {
    if (this.phase !== 'death' || this.deathSubPhase === 'confirm') return;
    this.deathSubPhase = 'confirm';
    this.deathConfirmFlash = this.settings.flashingLights ? 1.0 : 0.25;
    this.deathConfirmTimer = 1.65;
    this.picoDeathTime = 0;
    this.audio.playDeathConfirmSfx();
    if (this.isBlazin()) {
      this.blazin.triggerDeath('confirm');
    } else if (this.isPicoPlayer()) {
      this.playPicoAnim('hey', false, 99, false);
    } else {
      this.playBfAnim('deadConfirm', false, 99, false);
    }
    this.syncBodyDataset();
    this.pushHud(true);
  }

  public pressLane(lane: LaneIndex, side: 'player' | 'opponent' = 'player'): void {
    const isP1 = side === 'opponent';
    const state = isP1 ? this.p1 : this.p2;
    state.heldLanes[lane] = true;

    if (this.phase !== 'playing' || !this.chart) return;
    if (this.settings.gameMode === '1p' && isP1) return;
    if (this.settings.gameMode === '1p' && this.settings.botplay && !isP1) return;

    const chartTimeMs = this.songTimeMs + this.settings.noteOffsetMs;
    const match = findBestNoteHit(this.chart.notes, lane, chartTimeMs, side);
    const layout = this.getStrumLayout();
    const strumX = isP1 ? layout.oppX : layout.playerX;

    if (match) {
      const { note, judgment } = match;
      note.hit = true;
      if (note.l > 0) note.holding = true;

      state.receptorConfirm[lane] = 1.0;
      if (isP1) this.audio.setPicoMissDuck(false);
      else this.audio.setBfMissDuck(false);

      if (this.settings.hitsounds) {
        this.audio.playHitsound(isP1);
      }

      state.ratings[judgment]++;
      state.lastJudgment = judgment;
      state.scoreFloat += JUDGMENT_SCORES[judgment];
      state.score = Math.max(0, Math.round(state.scoreFloat));

      if (judgment === 'sick' || judgment === 'good') {
        state.combo++;
        if (state.combo > state.maxCombo) state.maxCombo = state.combo;
        this.particles.spawnBurst(
          strumX + (lane - 1.5) * layout.spacing,
          layout.receptorY,
          lane,
          judgment === 'sick' ? 16 : 10
        );
      } else if (judgment === 'bad') {
        state.combo = 0;
      } else {
        state.combo = 0;
        this.screenShake = Math.max(this.screenShake, 0.18);
      }

      const delta = JUDGMENT_HEALTH_DELTA[judgment];
      this.applySideHealth(side, delta);
      state.ratingPopup = { judgment, combo: state.combo, life: 0, maxLife: 0.72 };

      const holdSec = note.l > 0 ? note.l / 1000 + 0.25 : 0.42;
      this.triggerSingAnim(side, lane, holdSec, note.kind);

      this.hudDirty = true;
      if (this.canDie() && isPlayerDead(this.health)) {
        this.triggerDeath();
      }
    } else if (!this.settings.ghostTapping) {
      this.audio.playMissSfx();
      if (isP1) this.audio.setPicoMissDuck(true);
      else this.audio.setBfMissDuck(true);

      state.combo = 0;
      state.misses++;
      state.ratings.miss++;
      state.lastJudgment = 'miss';
      state.scoreFloat += JUDGMENT_SCORES.miss;
      state.score = Math.max(0, Math.round(state.scoreFloat));
      this.applySideHealth(side, GHOST_MISS_HEALTH_DELTA);
      this.screenShake = Math.max(this.screenShake, 0.36);
      state.ratingPopup = { judgment: 'miss', combo: 0, life: 0, maxLife: 0.65 };

      this.triggerMissAnim(side, lane, 0.42);

      this.hudDirty = true;
      if (this.canDie() && isPlayerDead(this.health)) {
        this.triggerDeath();
      }
    }
  }

  public releaseLane(lane: LaneIndex, side: 'player' | 'opponent' = 'player'): void {
    if (side === 'opponent') {
      this.p1.heldLanes[lane] = false;
    } else {
      this.p2.heldLanes[lane] = false;
    }
  }

  private canDie(): boolean {
    return this.settings.gameMode === '1p' && !this.settings.noFail && !this.settings.botplay;
  }

  private applySideHealth(side: 'player' | 'opponent', deltaForOwner: number): void {
    // In 2P duel: P2 (BF) pushes health toward 2.0, P1 (Pico) pulls health toward 0.0.
    // Clamp gently in 2P so both players finish the song and compete for highest score!
    const signedDelta = side === 'opponent' ? -deltaForOwner : deltaForOwner;
    if (this.settings.gameMode === '2p') {
      this.health = Math.max(0.06, Math.min(MAX_HEALTH - 0.06, this.health + signedDelta));
    } else if (!this.canDie()) {
      this.health = Math.max(0.06, Math.min(MAX_HEALTH, this.health + signedDelta));
    } else {
      this.health = applyHealthDelta(this.health, signedDelta);
    }
  }

  // ---------------------------------------------------------------------------
  // Animation Helpers
  // ---------------------------------------------------------------------------

  private playBfAnim(
    anim: BfAnimName,
    loop: boolean,
    holdSec: number,
    isMiss: boolean
  ): void {
    this.bfAnim = anim;
    this.bfAnimTime = 0;
    this.bfAnimLoop = loop;
    this.bfHoldTimer = holdSec;
    this.bfIsMissAnim = isMiss;
    document.body.dataset.bfAnim = anim;
  }

  private playPicoAnim(
    anim: PicoAnimName,
    loop: boolean,
    holdSec: number,
    isMiss: boolean
  ): void {
    this.picoAnim = anim;
    this.picoAnimTime = 0;
    this.picoAnimLoop = loop;
    this.picoHoldTimer = holdSec;
    this.picoIsMissAnim = isMiss;
    document.body.dataset.picoAnim = anim;
  }

  private playDarnellAnim(
    anim: DarnellAnimName,
    holdSec: number,
    isMiss: boolean,
    loop = false
  ): void {
    this.darnellAnim = anim;
    this.darnellAnimTime = 0;
    this.darnellAnimLoop = loop;
    this.darnellHoldTimer = holdSec;
    this.darnellIsMissAnim = isMiss;
  }

  private playMomAnim(
    anim: MomAnimName,
    holdSec: number,
    isMiss: boolean,
    loop = false
  ): void {
    this.momAnim = anim;
    this.momAnimTime = 0;
    this.momAnimLoop = loop;
    this.momHoldTimer = holdSec;
    this.momIsMissAnim = isMiss;
  }

  private playDadAnim(
    anim: DadAnimName,
    holdSec: number,
    loop = false
  ): void {
    this.dadAnim = anim;
    this.dadAnimTime = 0;
    this.dadAnimLoop = loop;
    this.dadHoldTimer = holdSec;
  }

  private playPicoNeneAnim(
    anim: PicoNeneAnimName,
    holdSec: number,
    isMiss: boolean,
    loop = false
  ): void {
    this.picoNeneAnim = anim;
    this.picoNeneAnimTime = 0;
    this.picoNeneAnimLoop = loop;
    this.picoNeneHoldTimer = holdSec;
    this.picoNeneIsMiss = isMiss;
  }

  private playTankmanAnim(
    anim: TankmanAnimName,
    holdSec: number,
    loop = false
  ): void {
    this.tankmanAnim = anim;
    this.tankmanAnimTime = 0;
    this.tankmanAnimLoop = loop;
    this.tankmanHoldTimer = holdSec;
  }

  private triggerSingAnim(
    side: 'player' | 'opponent',
    lane: LaneIndex,
    holdSec: number,
    kind?: string
  ): void {
    if (kind === 'No Animation' || kind === 'noanim') return;

    if (side === 'player') {
      this.lastPlayerSingMs = this.songTimeMs;
    } else {
      this.lastOpponentSingMs = this.songTimeMs;
    }

    if (this.isBlazin()) {
      const shake = this.blazin.triggerNoteKind(kind, side);
      if (shake > 0) this.screenShake = Math.max(this.screenShake, shake);
      return;
    }

    const opp = this.getActiveOpponent();
    const player = this.getActivePlayer();
    const charScaleBase = Math.max(0.45, Math.min(0.92, Math.min(this.viewW / 1400, this.viewH / 820)));

    if (side === 'opponent') {
      if (opp === 'darnell') {
        const m = getPhillyStreetsMetrics(this.viewW, this.viewH, this.cameraFocusX);
        if (kind === 'weekend-1-lightcan') {
          this.playDarnellAnim('lightCan', 0.56, false);
          this.darnellActionLockTimer = 0.48;
        } else if (kind === 'weekend-1-kickcan') {
          this.playDarnellAnim('kickCan', 0.56, false);
          this.darnellActionLockTimer = 0.44;
          this.sprayCan = {
            active: true,
            startX: m.canStartX,
            startY: m.canStartY,
            targetX: m.canTargetX,
            targetY: m.canTargetY,
            progress: 0,
            shot: false,
            explodeTimer: 0,
          };
        } else if (kind === 'weekend-1-kneecan') {
          this.playDarnellAnim('kneeCan', 0.52, false);
          this.darnellActionLockTimer = 0.34;
        } else if (kind === 'hey') {
          this.playDarnellAnim('hey', 0.5, false);
        } else if (this.darnellActionLockTimer <= 0) {
          this.playDarnellAnim(laneToBfSingAnim(lane), holdSec, false);
        }
      } else if (opp === 'tankman') {
        if (this.tankmanActionLock <= 0) {
          this.playTankmanAnim(laneToBfSingAnim(lane), holdSec, false);
        }
      } else if (opp === 'dad') {
        this.playDadAnim(laneToBfSingAnim(lane), holdSec, false);
      } else if (opp === 'kb') {
        const nextKb = laneToBfSingAnim(lane);
        this.kbAnim = nextKb;
        this.kbAnimTime = 0;
        this.kbAnimLoop = false;
        this.kbHoldTimer = holdSec;
      } else if (opp === 'qt') {
        if (this.qtDanceShowTimer > 0) {
          this.qtDanceShowTimer = 0;
        }
        if (this.qtAnim === 'dance' || this.qtAnim === 'pre dance') {
          this.qtActionLock = 0;
        }
        if (this.qtActionLock <= 0) {
          this.qtAnim = laneToBfSingAnim(lane);
          this.qtAnimTime = 0;
          this.qtAnimLoop = false;
          this.qtHoldTimer = holdSec;
        }
      } else if (opp === 'mom') {
        this.playMomAnim(laneToBfSingAnim(lane), holdSec, false);
      } else if (opp === 'spooky-dark') {
        this.spookyDarkAnim = kind === 'hey' ? 'cheer' : laneToBfSingAnim(lane);
        this.spookyDarkAnimTime = 0;
        this.spookyDarkAnimLoop = false;
        this.spookyDarkHoldTimer = holdSec;
      } else if (opp === 'garcello') {
        triggerGarcelloSing(this.garcelloAnim, lane, holdSec, kind === 'Alt Animation');
      } else {
        this.playPicoAnim(laneToPicoSingAnim(lane, true), false, holdSec, false);
      }
      return;
    }

    // Player side
    if (player === 'pico-holding-nene') {
      if (kind === 'hey') {
        this.playPicoNeneAnim('laughStart', 0.56, false, false);
      } else if (this.picoNeneActionLock <= 0) {
        this.playPicoNeneAnim(laneToBfSingAnim(lane), holdSec, false, false);
      }
    } else if (player === 'pico') {
      if (kind === 'weekend-1-cockgun') {
        this.audio.playCockGunSfx();
        this.picoShootingAnim = 'reload';
        this.picoShootingTime = 0;
        this.playPicoAnim('reload', false, 0.56, false);
        this.picoActionLockTimer = 0.42;
      } else if (kind === 'weekend-1-firegun') {
        const m = getPhillyStreetsMetrics(this.viewW, this.viewH, this.cameraFocusX);
        this.audio.playGunshotSfx();
        this.picoShootToggle = !this.picoShootToggle;
        this.picoShootingAnim = 'shootHipFull';
        this.picoShootingTime = 0;
        this.playPicoAnim(this.picoShootToggle ? 'shoot1' : 'shoot2', false, 0.52, false);
        this.picoActionLockTimer = 0.36;
        this.screenShake = Math.max(this.screenShake, 0.32);

        const burstX = m.fgX + m.fgW * 0.49;
        const burstY = m.groundY - 265 * charScaleBase;
        this.sprayCan = {
          active: true,
          startX: burstX,
          startY: burstY,
          targetX: burstX,
          targetY: burstY,
          progress: 0,
          shot: true,
          explodeTimer: 0.42,
        };
        this.bulletTracer.active = false;
      } else if (kind === 'hey') {
        this.picoShootingAnim = null;
        this.playPicoAnim('hey', false, 0.52, false);
      } else if (this.picoActionLockTimer <= 0) {
        this.picoShootingAnim = null;
        // Always return immediately to singing Sparrow sprite whenever Pico sings a note
        if (this.picoBlissfulAnim) {
          this.picoBlissfulAnim = null;
          this.picoBlissfulTimer = 0;
          this.picoBlissfulLoop = false;
        }
        this.playPicoAnim(laneToPicoSingAnim(lane, false), false, holdSec, false);
        if (this.isSpaghettiPico()) {
          this.triggerSpaghettiSing(lane, holdSec, kind, false);
        }
        if (this.isNervesPico()) {
          triggerNervesPicoSing(this.garcelloAnim, lane, holdSec, kind, false);
        }
      }
    } else {
      if (kind === 'weekend-1-cockgun') {
        this.playBfAnim('preAttack', false, 0.42, false);
      } else if (kind === 'weekend-1-firegun') {
        const m = getPhillyStreetsMetrics(this.viewW, this.viewH, this.cameraFocusX);
        this.audio.playGunshotSfx();
        this.playBfAnim('attack', false, 0.48, false);
        this.screenShake = Math.max(this.screenShake, 0.36);
        if (this.settings.flashingLights) {
          this.camFlashAlpha = Math.max(this.camFlashAlpha, 0.28);
        }
        const burstX = m.fgX + m.fgW * 0.49;
        const burstY = m.groundY - 255 * charScaleBase;
        this.sprayCan = {
          active: true,
          startX: burstX,
          startY: burstY,
          targetX: burstX,
          targetY: burstY,
          progress: 0,
          shot: true,
          explodeTimer: 0.45,
        };
      } else if (kind === 'hey') {
        this.playBfAnim('hey', false, 0.5, false);
      } else {
        // When BF hits a note in Obliterated Erect, return to singing Sparrow sprite
        if (
          this.bfQtSpecialAnim &&
          this.bfQtSpecialAnim !== 'obliterated intro' &&
          this.bfQtSpecialAnim !== 'dodge' &&
          this.bfQtSpecialAnim !== 'dodge back'
        ) {
          this.bfQtSpecialAnim = null;
          this.bfQtSpecialTimer = 0;
        }
        this.playBfAnim(laneToBfSingAnim(lane), false, holdSec, false);
        if (this.isSpaghettiSong()) {
          this.triggerSpaghettiSing(lane, holdSec, kind, false);
        }
        if (this.isSpookyStage() || this.getActiveOpponent() === 'spooky-dark') {
          this.bfDarkAnim = kind === 'hey' ? 'hey' : laneToBfSingAnim(lane);
          this.bfDarkAnimTime = 0;
          this.bfDarkAnimLoop = false;
          this.bfDarkHoldTimer = holdSec;
        }
      }
    }
  }

  private triggerMissAnim(
    side: 'player' | 'opponent',
    lane: LaneIndex,
    holdSec: number,
    kind?: string
  ): void {
    if (this.isBlazin()) {
      const shake = this.blazin.triggerMiss(kind);
      if (shake > 0) this.screenShake = Math.max(this.screenShake, shake);
      return;
    }
    const opp = this.getActiveOpponent();
    const player = this.getActivePlayer();

    if (side === 'opponent') {
      if (opp === 'darnell') {
        this.playDarnellAnim('pissed', holdSec, true);
      } else if (opp === 'tankman') {
        if (this.tankmanActionLock <= 0) {
          this.playTankmanAnim(laneToBfSingAnim(lane), Math.min(holdSec, 0.36), false);
        }
      } else if (opp === 'dad') {
        this.playDadAnim(laneToBfSingAnim(lane), Math.min(holdSec, 0.36), false);
      } else if (opp === 'mom') {
        this.playMomAnim(laneToBfMissAnim(lane), holdSec, true);
      } else {
        this.playPicoAnim(laneToPicoMissAnim(lane, true), false, holdSec, true);
      }
      return;
    }

    if (player === 'pico-holding-nene') {
      if (this.picoNeneActionLock <= 0) {
        this.playPicoNeneAnim(laneToBfMissAnim(lane), holdSec, true, false);
      }
    } else if (player === 'pico') {
      if (kind === 'weekend-1-firegun') {
        this.picoShootingAnim = 'hitCan';
        this.picoShootingTime = 0;
        this.playPicoAnim('hitSprayCan', false, 0.56, true);
        this.picoActionLockTimer = 0.52;
        if (opp === 'darnell') {
          this.playDarnellAnim('laugh', 0.60, false);
          this.darnellActionLockTimer = 0.46;
        }
      } else {
        this.picoShootingAnim = null;
        this.playPicoAnim(laneToPicoMissAnim(lane, false), false, holdSec, true);
        if (this.isSpaghettiPico()) {
          this.triggerSpaghettiSing(lane, holdSec, kind, true);
        }
        if (this.isNervesPico()) {
          triggerNervesPicoSing(this.garcelloAnim, lane, holdSec, kind, true);
        }
      }
    } else {
      if (kind === 'weekend-1-firegun') {
        this.playBfAnim('hit', false, 0.56, true);
        if (opp === 'darnell') {
          this.playDarnellAnim('laugh', 0.60, false);
          this.darnellActionLockTimer = 0.46;
        }
      } else {
        if (this.isQtStage() && this.settings.songId === 'obliterated-erect' && this.qtChars.bfSpecial) {
          this.bfHurtToggle = !this.bfHurtToggle;
          this.bfQtSpecialAnim = this.bfHurtToggle ? 'hurt' : 'hurt back';
          this.bfQtSpecialTime = 0;
          this.bfQtSpecialTimer = 0.72;
          this.bfQtSpecialLoop = false;
        }
        this.playBfAnim(laneToBfMissAnim(lane), false, holdSec, true);
        if (this.isSpaghettiSong()) {
          this.triggerSpaghettiSing(lane, holdSec, kind, true);
        }
        if (this.isSpookyStage() || this.getActiveOpponent() === 'spooky-dark') {
          this.bfDarkAnim = laneToBfMissAnim(lane);
          this.bfDarkAnimTime = 0;
          this.bfDarkAnimLoop = false;
          this.bfDarkHoldTimer = holdSec;
        }
      }
    }
  }

  private getFrameIndex(
    frameCount: number,
    animTime: number,
    loop: boolean,
    fps = 24
  ): number {
    if (frameCount <= 0) return 0;
    const rawIdx = Math.floor(animTime * fps);
    if (loop) return rawIdx % frameCount;
    return Math.min(frameCount - 1, rawIdx);
  }

  private syncBodyDataset(): void {
    const bodyState =
      this.phase === 'death' || this.phase === 'victory'
        ? 'gameover'
        : this.phase === 'loading'
        ? 'playing'
        : this.phase;
    document.body.dataset.state = bodyState;
    document.body.dataset.phase = this.phase;
    document.body.dataset.weekStep = this.activeWeekId ? String(this.activeWeekStep) : '';
    document.body.dataset.songId = this.settings.songId;
    document.body.dataset.gameMode = this.settings.gameMode;
    document.body.dataset.cursorSkin = this.settings.cursorSkin;
    document.body.dataset.deathStep = this.phase === 'death' ? this.deathSubPhase : '';
    document.body.dataset.bfAnim = this.bfAnim;
    document.body.dataset.picoAnim = this.picoAnim;
    document.body.dataset.health = this.health.toFixed(2);
    document.body.dataset.score = String(this.p2.score);
    document.body.dataset.p1Score = String(this.p1.score);
  }

  // ---------------------------------------------------------------------------
  // Main 60 FPS Simulation & Render Loop
  // ---------------------------------------------------------------------------

  private startLoop(): void {
    this.lastFrameTime = performance.now();
    const loop = (now: number) => {
      if (this.disposed) return;
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      // Pause background canvas rendering & simulation while a video cutscene plays to eliminate lag!
      if (this.phase !== 'cutscene') {
        this.update(dt, now);
        this.render(dt);
      }

      this.rafId = window.requestAnimationFrame(loop);
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  private update(dt: number, now: number): void {
    if (this.phase !== 'paused') {
      this.bfAnimTime += dt;
      this.picoAnimTime += dt;
      this.darnellAnimTime += dt;
      this.momAnimTime += dt;
      this.dadAnimTime += dt;
      this.neneAnimTime += dt;
      this.gfAnimTime += dt;
      this.picoNeneAnimTime += dt;
      this.tankmanAnimTime += dt;
      this.kbAnimTime += dt;
      this.kbIntroTime += dt;
      this.qtAnimTime += dt;
      this.qtDanceTime += dt;
      this.spookyDarkAnimTime += dt;
      this.bfDarkAnimTime += dt;
      this.gfDarkAnimTime += dt;
      if (this.gfDarkFearTimer > 0) {
        this.gfDarkFearTimer = Math.max(0, this.gfDarkFearTimer - dt);
        if (this.gfDarkFearTimer === 0 && this.gfDarkAnim === 'fear') {
          this.gfDarkAnim = 'idle';
          this.gfDarkAnimTime = 0;
          this.gfDarkAnimLoop = true;
        }
      }
      if (this.spookyDarkHoldTimer > 0) {
        this.spookyDarkHoldTimer = Math.max(0, this.spookyDarkHoldTimer - dt);
      }
      if (this.bfDarkHoldTimer > 0) {
        this.bfDarkHoldTimer = Math.max(0, this.bfDarkHoldTimer - dt);
      }
      if (this.spookyLightningAlpha > 0) {
        this.spookyLightningAlpha = Math.max(0, this.spookyLightningAlpha - dt * 1.9);
      }
      if (this.isSpookyStage() && this.phase === 'playing') {
        this.spookyLightningCooldown -= dt;
        if (this.spookyLightningCooldown <= 0) {
          this.spookyLightningCooldown = 5.5 + Math.random() * 5.0;
          this.spookyLightningAlpha = this.settings.flashingLights ? 1.0 : 0.35;
          this.gfDarkAnim = 'fear';
          this.gfDarkAnimTime = 0;
          this.gfDarkAnimLoop = true;
          this.gfDarkFearTimer = 1.1;
          this.bfDarkAnim = 'scared';
          this.bfDarkAnimTime = 0;
          this.bfDarkAnimLoop = false;
          this.bfDarkHoldTimer = 0.7;
        }
      }
      this.neneBlissfulTime += dt;
      if (!this.neneBlissfulLoop && this.neneBlissfulAnim === 'huh') {
        const huhLabel = this.qtChars.neneBlissful?.getLabel('huh');
        const huhFps = this.qtChars.neneBlissful?.atlas.framerate || 24;
        const huhDurSec = (huhLabel?.duration ?? 58) / huhFps;
        if (this.neneBlissfulTime >= huhDurSec) {
          this.neneBlissfulAnim = 'love';
          this.neneBlissfulTime = 0;
          this.neneBlissfulLoop = true;
        }
      }
      if (this.bfQtSpecialAnim) {
        this.bfQtSpecialTime += dt;
        if (this.bfQtSpecialTimer > 0) {
          this.bfQtSpecialTimer -= dt;
          if (this.bfQtSpecialTimer <= 0) {
            this.bfQtSpecialAnim = null;
          }
        }
      }
      if (this.picoBlissfulAnim) {
        this.picoBlissfulTime += dt;
        if (this.picoBlissfulTimer > 0) {
          this.picoBlissfulTimer -= dt;
          if (this.picoBlissfulTimer <= 0) {
            this.picoBlissfulAnim = null;
            this.picoBlissfulLoop = false;
          }
        }
      }
      if (this.qtActionLock > 0) {
        this.qtActionLock = Math.max(0, this.qtActionLock - dt);
        if (
          this.qtActionLock === 0 &&
          (this.qtAnim === 'dance' || this.qtAnim === 'pre dance' || this.qtAnim === 'hey')
        ) {
          this.qtAnim = 'idle';
          this.qtAnimTime = 0;
          this.qtAnimLoop = false;
        }
      }
      this.qtDanceShowTimer = Math.max(0, this.qtDanceShowTimer - dt);
      this.picoShootingTime += dt;
      if (this.picoActionLockTimer <= 0 && this.picoShootingAnim) {
        this.picoShootingAnim = null;
      }
      this.picoActionLockTimer = Math.max(0, this.picoActionLockTimer - dt);
      this.darnellActionLockTimer = Math.max(0, this.darnellActionLockTimer - dt);
      this.picoNeneActionLock = Math.max(0, this.picoNeneActionLock - dt);
      this.tankmanActionLock = Math.max(0, this.tankmanActionLock - dt);
      if (this.bulletTracer.active) {
        this.bulletTracer.life += dt;
        if (this.bulletTracer.life >= this.bulletTracer.maxLife) {
          this.bulletTracer.active = false;
        }
      }
      this.updateStreetsEnvironment(dt);
      if (this.isMilfPico()) {
        this.limoState.update(dt);
      }
      if (this.isBlazin()) {
        this.blazin.update(dt);
      }
    }

    const ghostRate = this.ghostHealth > this.health ? 3.2 : 10;
    this.ghostHealth += (this.health - this.ghostHealth) * Math.min(1, dt * ghostRate);

    this.beatBounce = Math.max(0, this.beatBounce - dt * 4.2);
    this.cameraBopScale = Math.max(0, this.cameraBopScale - dt * 4.8);
    this.screenShake = Math.max(0, this.screenShake - dt * 2.8);

    for (let i = 0; i < 4; i++) {
      this.p1.receptorConfirm[i] = Math.max(0, this.p1.receptorConfirm[i] - dt * 6.5);
      this.p2.receptorConfirm[i] = Math.max(0, this.p2.receptorConfirm[i] - dt * 6.5);
    }

    for (const s of [this.p1, this.p2]) {
      if (s.ratingPopup) {
        s.ratingPopup.life += dt;
        if (s.ratingPopup.life >= s.ratingPopup.maxLife) s.ratingPopup = null;
      }
    }

    if (this.phase === 'picoIntro') {
      this.titleClockMs += dt * 1000;
      if (this.picoIntroAssetsLoaded) {
        this.picoIntroTime += dt;
      }
      if (this.picoIntroAtlas) {
        const frames = getPicoIntroFrames(this.picoIntroAtlas, this.picoIntroStage);
        const dur = frames.length > 0 ? frames.length / 24 : 1.1;
        if (this.picoIntroTime >= dur) {
          if (this.picoIntroStage === 'pissed') {
            this.picoIntroStage = 'cock';
            this.picoIntroTime = 0;
            this.audio.playCockGunSfx();
          } else if (this.picoIntroStage === 'cock') {
            this.picoIntroStage = 'shootReturn';
            this.picoIntroTime = 0;
            this.audio.playGunshotSfx();
            this.screenShake = Math.max(this.screenShake, 0.35);
          } else {
            this.finishPicoIntro();
          }
        }
      } else if (
        (this.picoIntroAssetsLoaded && this.picoIntroTime >= 1.2) ||
        performance.now() - this.phaseEnteredAt >= 6000
      ) {
        this.finishPicoIntro();
      }
      return;
    }

    if (this.phase === 'tankmanEnding') {
      this.stressEndingTime += dt;
      const nextSub = getActiveSrtText(this.stressEndCues, this.stressEndingTime * 1000);
      if (nextSub !== this.stressEndingSubtitle) {
        this.stressEndingSubtitle = nextSub;
        this.hudDirty = true;
        this.pushHud(true);
      }
      const ending = this.tankmanAtlases.ending;
      const totalDur = ending ? ending.atlas.rootDuration / (ending.atlas.framerate || 24) : 1;
      if (this.stressEndingTime >= totalDur) {
        this.finishTankmanEnding();
      }
      return;
    }

    if (
      this.phase === 'title' ||
      this.phase === 'weekSelect' ||
      this.phase === 'songSelect' ||
      this.phase === 'charSelect' ||
      this.phase === 'loading'
    ) {
      this.titleClockMs += dt * 1000;
      const activeBpm = this.getActiveBpm();
      const beatInt = Math.floor(songTimeToBeat(this.titleClockMs, activeBpm));
      if (beatInt !== this.lastBeatInt) {
        this.lastBeatInt = beatInt;
        this.beatBounce = 1.0;
        if (beatInt % 4 === 0) {
          this.lightIndex = (this.lightIndex + 1) % 5;
          this.lightAlpha = 1.0;
        }
        if (beatInt % 2 === 0) {
          if (this.bfAnim === 'idle' || this.bfAnim === 'idleShaking') {
            this.playBfAnim('idle', false, 0, false);
          }
          if (this.picoAnim === 'idle' || this.picoAnim === 'idleShaking') {
            this.playPicoAnim('idle', false, 0, false);
          }
          if (this.darnellAnim === 'idle') {
            this.playDarnellAnim('idle', 0, false);
          }
          if (this.momAnim === 'idle') {
            this.playMomAnim('idle', 0, false);
          }
          if (this.dadAnim === 'idle') {
            this.playDadAnim('idle', 0, false);
          }
          if (this.picoNeneAnim === 'idle' && this.picoNeneActionLock <= 0) {
            this.playPicoNeneAnim('idle', 0, false, false);
          }
          if (this.tankmanAnim === 'idle' && this.tankmanActionLock <= 0) {
            this.playTankmanAnim('idle', 0, false);
          }
          if (this.isBlazin()) {
            this.blazin.onBeat(beatInt);
          }
        }
        this.trainCooldownBeats--;
        if (this.trainCooldownBeats <= 0 && this.trainProgress < 0) {
          this.trainProgress = 0;
          this.trainCooldownBeats = 28;
        }
      }
      this.lightAlpha = Math.max(0.28, this.lightAlpha - dt * 1.15);
      if (this.trainProgress >= 0) {
        this.trainProgress += dt * 0.65;
        if (this.trainProgress > 1.1) this.trainProgress = -1;
      }
      this.cameraFocusX += (0.28 - this.cameraFocusX) * Math.min(1, dt * 3);
      this.cameraZoom += (0.98 - this.cameraZoom) * Math.min(1, dt * 3);
      return;
    }

    if (this.phase === 'death') {
      this.deathSpotlightAlpha = Math.min(1, this.deathSpotlightAlpha + dt * 1.8);
      this.picoDeathTime += dt;
      if (this.deathSubPhase === 'dies') {
        if (this.isBlazin()) {
          if (this.blazin.pico.timeSec >= 44 / 24) {
            this.deathSubPhase = 'loop';
            this.blazin.triggerDeath('loop');
            this.audio.startDeathLoop();
            this.syncBodyDataset();
            this.pushHud(true);
          }
        } else if (this.isPicoHoldingNene()) {
          const introLabel = this.picoNeneDeathRenderer?.getLabel('intro');
          const introDur = introLabel ? introLabel.duration / (this.picoNeneDeathRenderer?.atlas.framerate || 24) : 1.7;
          if (this.picoDeathTime >= introDur) {
            this.deathSubPhase = 'loop';
            this.picoDeathTime = 0;
            this.audio.startDeathLoop();
            this.syncBodyDataset();
            this.pushHud(true);
          }
        } else if (this.isPicoPlayer()) {
          const introLabel = this.picoDeathRenderer?.getLabel('Death Intro');
          const introDur = introLabel ? introLabel.duration / (this.picoDeathRenderer?.atlas.framerate || 24) : 1.9;
          if (this.picoDeathTime >= introDur) {
            this.deathSubPhase = 'loop';
            this.picoDeathTime = 0;
            this.playPicoAnim('idleShaking', true, 99, false);
            this.audio.startDeathLoop();
            this.syncBodyDataset();
            this.pushHud(true);
          }
        } else if (this.useFakeDeath && this.spookyChars.bfFakeDeath) {
          this.fakeDeathTime += dt;
          const dur =
            Math.max(1, this.spookyChars.bfFakeDeath.atlas.rootDuration - 1) /
            (this.spookyChars.bfFakeDeath.atlas.framerate || 24);
          if (this.fakeDeathTime >= dur) {
            this.deathSubPhase = 'loop';
            this.audio.startDeathLoop();
            this.syncBodyDataset();
            this.pushHud(true);
          }
        } else if (this.bfAtlas) {
          const frames = getBfFrames(this.bfAtlas, 'dies');
          const duration = frames.length / 24;
          if (this.bfAnimTime >= duration) {
            this.deathSubPhase = 'loop';
            this.playBfAnim('deadLoop', true, 99, false);
            this.audio.startDeathLoop();
            this.syncBodyDataset();
            this.pushHud(true);
          }
        }
      } else if (this.deathSubPhase === 'confirm') {
        this.deathConfirmFlash = Math.max(0, this.deathConfirmFlash - dt * 1.35);
        this.deathConfirmTimer -= dt;
        if (this.deathConfirmTimer <= 0) {
          void this.startSong(undefined, Boolean(this.activeWeekId));
        }
      }
      return;
    }

    if (this.phase !== 'playing' || !this.chart) return;

    if (this.countdownActive) {
      this.countdownRemainingMs = Math.max(0, this.countdownRemainingMs - dt * 1000);
      this.songTimeMs = -this.countdownRemainingMs;

      const tick: '3' | '2' | '1' =
        this.countdownRemainingMs > 930
          ? '3'
          : this.countdownRemainingMs > 460
          ? '2'
          : '1';
      if (this.countdownLastTick !== tick) {
        this.countdownLastTick = tick;
        this.beatBounce = 0.85;
        this.audio.playCountdownTick(tick);
      }

      this.cameraFocusX += (0 - this.cameraFocusX) * Math.min(1, dt * 4.5);
      this.cameraZoom += (0.98 - this.cameraZoom) * Math.min(1, dt * 4.5);

      if (this.countdownRemainingMs <= 0) {
        this.countdownActive = false;
        this.countdownLastTick = 'go';
        this.countdownGoBannerMs = 420;
        this.songTimeMs = 0;
        this.startupGraceMs = 450;
        this.lastFrameTime = performance.now();
        this.beatBounce = 1.0;
        this.audio.playCountdownTick('go');
        if (this.activeMod) {
          void this.audio.startCustomMod(this.activeMod.id, 0);
        } else {
          void this.audio.startSong(0, this.settings.songId);
        }
      }
      this.callbacks.onHealthFrame(
        this.health,
        this.ghostHealth,
        this.beatBounce,
        this.health < 0.5
      );
      return;
    }

    if (this.countdownGoBannerMs > 0) {
      this.countdownGoBannerMs = Math.max(0, this.countdownGoBannerMs - dt * 1000);
    }
    if (this.startupGraceMs > 0) {
      this.startupGraceMs = Math.max(0, this.startupGraceMs - dt * 1000);
    }

    const rawAudioMs = this.audio.getSongTimeMs();
    // Guard against any huge single-frame jump right at song start so one stall can't cause instant Game Over.
    const maxStepMs = Math.max(85, dt * 1000 * 2.5);
    this.songTimeMs =
      this.startupGraceMs > 0 && rawAudioMs - this.songTimeMs > maxStepMs
        ? this.songTimeMs + maxStepMs
        : rawAudioMs;
    const chartTimeMs = this.songTimeMs + this.settings.noteOffsetMs;
    const beatInt = Math.floor(songTimeToBeat(this.songTimeMs, this.chart.bpm));

    const camState = evaluateCameraEvents(this.chart.events, this.songTimeMs);
    if (this.settings.cameraZoomEnabled) {
      const targetFocus =
        this.settings.gameMode === '2p'
          ? 0
          : camState.focusChar === 'center'
          ? 0
          : camState.focusChar === 'bf'
          ? 0.55
          : -0.55;
      const clampedZoom = this.isAnySpaghettiSong()
        ? Math.max(0.88, Math.min(1.28, camState.targetZoom))
        : camState.targetZoom;
      this.cameraFocusX += (targetFocus - this.cameraFocusX) * Math.min(1, dt * 4.2);
      this.cameraZoom += (clampedZoom - this.cameraZoom) * Math.min(1, dt * 4.2);
    } else {
      this.cameraFocusX += (0 - this.cameraFocusX) * Math.min(1, dt * 5);
      this.cameraZoom += (1.0 - this.cameraZoom) * Math.min(1, dt * 5);
    }

    if (beatInt !== this.lastBeatInt) {
      this.lastBeatInt = beatInt;
      this.beatBounce = 1.0;

      if (this.settings.cameraZoomEnabled && beatInt % Math.max(1, camState.bopRate) === 0) {
        this.cameraBopScale = Math.min(1.5, camState.bopIntensity * 0.85);
      }
      if (beatInt % 4 === 0) {
        this.lightIndex = (this.lightIndex + 1) % 5;
        this.lightAlpha = 1.0;
      }
      if (this.isAnySpaghettiSong()) {
        this.spaghettiAnim.gfRightBeat = !this.spaghettiAnim.gfRightBeat;
        this.spaghettiAnim.gfLabel = this.spaghettiAnim.gfRightBeat ? 'dance right' : 'dance left';
        this.spaghettiAnim.gfTime = 0;
      }

      this.trainCooldownBeats--;
      if (this.trainCooldownBeats <= 0 && this.trainProgress < 0) {
        this.trainProgress = 0;
        this.trainCooldownBeats = 32;
      }

      if (beatInt % 2 === 0) {
        if (this.isBlazin()) {
          this.blazin.onBeat(beatInt);
        }
        if (this.bfHoldTimer <= 0) {
          const bfIdle: BfAnimName = this.health < 0.5 ? 'idleShaking' : 'idle';
          this.playBfAnim(bfIdle, bfIdle === 'idleShaking', 0, false);
        }
        if (this.picoHoldTimer <= 0) {
          const picoIdle: PicoAnimName =
            (this.isPicoPlayer() ? this.health < 0.5 : this.health > 1.5) ? 'idleShaking' : 'idle';
          this.playPicoAnim(picoIdle, picoIdle === 'idleShaking', 0, false);
        }
        if (this.darnellHoldTimer <= 0) {
          this.playDarnellAnim('idle', 0, false);
        }
        if (this.momHoldTimer <= 0) {
          this.playMomAnim('idle', 0, false);
        }
        if (this.dadHoldTimer <= 0) {
          this.playDadAnim('idle', 0, false);
        }
        if (this.kbHoldTimer <= 0) {
          this.kbAnim = 'idle';
          this.kbAnimTime = 0;
          this.kbAnimLoop = false;
        }
        if (this.qtHoldTimer <= 0 && this.qtActionLock <= 0) {
          this.qtAnim = 'idle';
          this.qtAnimTime = 0;
          this.qtAnimLoop = false;
        }
        if (this.spookyDarkHoldTimer <= 0) {
          this.spookyDarkAnim = 'idle';
          this.spookyDarkAnimTime = 0;
          this.spookyDarkAnimLoop = false;
        }
        if (this.bfDarkHoldTimer <= 0) {
          this.bfDarkAnim = 'idle';
          this.bfDarkAnimTime = 0;
          this.bfDarkAnimLoop = false;
        }
      }
    }

    // Track active speaker from recent real note triggers (so camera & rim glow match who sings!)
    const pActive = this.songTimeMs - this.lastPlayerSingMs < 650;
    const oActive = this.songTimeMs - this.lastOpponentSingMs < 650;
    this.activeSpeaker = pActive && oActive ? 'both' : pActive ? 'player' : oActive ? 'opponent' : null;

    this.lightAlpha = Math.max(0.24, this.lightAlpha - dt * 1.35);
    if (this.trainProgress >= 0) {
      this.trainProgress += dt * 0.72;
      if (this.trainProgress > 1.1) this.trainProgress = -1;
    }

    // Hold timers for BF, Pico, Darnell & Mom animations
    if (this.bfHoldTimer > 0) {
      const anyHeld = !this.isPicoPlayer() && this.p2.heldLanes.some(Boolean);
      if (!anyHeld || this.bfIsMissAnim || this.bfAnim === 'hey') {
        this.bfHoldTimer -= dt;
        if (this.bfHoldTimer <= 0) {
          const bfIdle: BfAnimName = this.health < 0.5 ? 'idleShaking' : 'idle';
          this.playBfAnim(bfIdle, bfIdle === 'idleShaking', 0, false);
        }
      }
    }
    if (this.picoHoldTimer > 0) {
      const anyHeld = (this.isPicoPlayer() ? this.p2 : this.p1).heldLanes.some(Boolean);
      if (!anyHeld || this.picoIsMissAnim || this.picoAnim === 'hey') {
        this.picoHoldTimer -= dt;
        if (this.picoHoldTimer <= 0) {
          const picoIdle: PicoAnimName =
            (this.isPicoPlayer() ? this.health < 0.5 : this.health > 1.5) ? 'idleShaking' : 'idle';
          this.playPicoAnim(picoIdle, picoIdle === 'idleShaking', 0, false);
        }
      }
    }
    // Cinematic 2Hot (BF Mix) event director (lyrics, flashes, shakes, Round 2 storm, split screen)
    this.lyricPop = Math.max(0, this.lyricPop - dt * 6);
    this.camFlashAlpha = Math.max(0, this.camFlashAlpha - dt * 2.2);
    this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.8);
    if (this.splitScreenTimer > 0) {
      this.splitScreenTimer = Math.max(0, this.splitScreenTimer - dt);
    }
    if (this.is2HotBfMix() && this.chart) {
      const cine = evaluateCinematicEvents(this.chart.events, this.songTimeMs);
      if (cine.lyricText !== this.activeLyric) {
        this.activeLyric = cine.lyricText;
        if (cine.lyricText) this.lyricPop = 1.0;
      }
      const targetBars = cine.letterbox ? 1 : 0;
      this.letterboxAmount += (targetBars - this.letterboxAmount) * Math.min(1, dt * 6.5);
      const targetStorm = cine.round2Storm ? 1 : 0;
      this.stormIntensity += (targetStorm - this.stormIntensity) * Math.min(1, dt * 1.4);

      if (this.stormIntensity > 0.45) {
        this.lightningCooldownSec -= dt;
        if (this.lightningCooldownSec <= 0) {
          this.lightningFlash = 0.9;
          this.lightningCooldownSec = 3.2 + Math.random() * 3.6;
        }
      }

      // One-shot events triggered exactly once as song time crosses them
      while (this.nextEventIdx < this.chart.events.length) {
        const ev = this.chart.events[this.nextEventIdx];
        if (ev.t > this.songTimeMs) break;
        this.nextEventIdx++;
        if (ev.e === 'Flash Camera') {
          if (this.settings.flashingLights) this.camFlashAlpha = 0.92;
        } else if (ev.e === 'Screen Shake') {
          this.screenShake = Math.max(this.screenShake, 0.72);
        } else if (ev.e === 'Split Screen') {
          this.splitScreenTimer = 2.6;
          this.screenShake = Math.max(this.screenShake, 0.35);
        } else if (ev.e === 'Change Character' && String(ev.v?.value2 ?? '').includes('2hot')) {
          if (this.settings.flashingLights) this.camFlashAlpha = Math.max(this.camFlashAlpha, 0.65);
          this.lightningFlash = 1.0;
          this.screenShake = Math.max(this.screenShake, 0.55);
        } else if (ev.e === 'Play Animation') {
          const anim = String(ev.v?.value1 ?? '');
          const who = String(ev.v?.value2 ?? '');
          if (who === 'darnell') {
            if (anim === 'laughCutscene') {
              this.playDarnellAnim('laugh', 0.85, false);
              this.darnellActionLockTimer = 0.65;
            } else if (anim.includes('Piss')) {
              this.playDarnellAnim('pissed', 0.75, false);
              this.darnellActionLockTimer = 0.5;
            }
          } else if (who === 'bf') {
            if (anim === 'pre-attack') this.playBfAnim('preAttack', false, 0.45, false);
            else if (anim === 'attack') this.playBfAnim('attack', false, 0.55, false);
          }
        }
      }
    } else if (this.isStressPico() && this.chart) {
      while (this.nextEventIdx < this.chart.events.length) {
        const ev = this.chart.events[this.nextEventIdx];
        if (ev.t > this.songTimeMs) break;
        this.nextEventIdx++;
        if (ev.e === 'PlayAnimation') {
          const anim = String(ev.v?.anim ?? ev.v?.value1 ?? '');
          if (anim === 'redheadsAnim') {
            this.tankmanBloody = true;
            this.playTankmanAnim('redheads', 76 / 24, false);
            this.tankmanActionLock = 76 / 24;
            this.hudDirty = true;
          } else if (anim === 'knifeToss') {
            this.playPicoNeneAnim('neneKnife', 28 / 24, false, false);
            this.picoNeneActionLock = 28 / 24;
          } else if (anim === 'hehPrettyGood') {
            this.playTankmanAnim('prettyGoodBloody', 71 / 24, false);
            this.tankmanActionLock = 71 / 24;
          }
        } else if (ev.e === 'SetHealthIcon') {
          const iconId = String(ev.v?.id ?? '');
          if (iconId.includes('bloody')) {
            this.tankmanBloody = true;
            this.hudDirty = true;
          }
        }
      }
      this.activeLyric = getActiveSrtText(this.stressLyricsCues, this.songTimeMs);
      this.letterboxAmount = 0;
      this.stormIntensity = 0;
    } else if (this.settings.songId === 'lit-up-erect' && this.chart) {
      while (this.nextEventIdx < this.chart.events.length) {
        const ev = this.chart.events[this.nextEventIdx];
        if (ev.t > this.songTimeMs) break;
        this.nextEventIdx++;
        if (ev.e === 'PlayAnimation' && String(ev.v?.anim ?? '').toLowerCase() === 'cheer') {
          this.playPicoAnim('hey', false, 0.85, false);
        }
      }
      this.activeLyric = '';
      this.letterboxAmount = 0;
      this.stormIntensity = 0;
    } else if (this.settings.songId === 'obliterated-erect' && this.chart) {
      while (this.nextEventIdx < this.chart.events.length) {
        const ev = this.chart.events[this.nextEventIdx];
        if (ev.t > this.songTimeMs) break;
        this.nextEventIdx++;
        if (ev.e === 'sawKB') {
          this.sawWarning = 1.0;
          this.screenShake = Math.max(this.screenShake, 0.45);
          this.cameraBopScale = Math.max(this.cameraBopScale, 0.045);
          // Show real BF dodge atlas on sawblade attacks!
          if (this.qtChars.bfSpecial) {
            this.sawToggle = !this.sawToggle;
            this.bfQtSpecialAnim = this.sawToggle ? 'dodge' : 'dodge back';
            this.bfQtSpecialTime = 0;
            this.bfQtSpecialTimer = 0.62;
            this.bfQtSpecialLoop = false;
          }
        }
      }
      // Show BF Obliterated intro during opening & BF dance during instrumental breaks ("a veces")
      if (this.qtChars.bfSpecial) {
        if (this.songTimeMs < 5100 && !this.bfQtSpecialAnim) {
          this.bfQtSpecialAnim = 'obliterated intro';
          this.bfQtSpecialTime = Math.max(0, this.songTimeMs / 1000);
          this.bfQtSpecialTimer = Math.max(0.1, (5100 - this.songTimeMs) / 1000);
          this.bfQtSpecialLoop = false;
        } else if (
          this.songTimeMs > 9000 &&
          !this.bfQtSpecialAnim &&
          this.songTimeMs - this.lastPlayerSingMs > 2400 &&
          !this.p2.heldLanes.some(Boolean)
        ) {
          this.bfQtSpecialAnim = 'dance';
          this.bfQtSpecialTime = 0;
          this.bfQtSpecialTimer = 0;
          this.bfQtSpecialLoop = true;
        }
      }
      this.sawWarning = Math.max(0, this.sawWarning - dt * 1.4);
      this.activeLyric = '';
      this.letterboxAmount = 0;
      this.stormIntensity = 0;
    } else if (this.settings.songId === 'blissful-pico' && this.chart) {
      while (this.nextEventIdx < this.chart.events.length) {
        const ev = this.chart.events[this.nextEventIdx];
        if (ev.t > this.songTimeMs) break;
        this.nextEventIdx++;
        if (ev.e === 'PlayAnimation') {
          const target = String(ev.v?.target ?? '').toLowerCase();
          const anim = String(ev.v?.anim ?? '').toLowerCase();
          if (target === 'dad' || target === 'qt') {
            if (anim === 'qt_dance_show') {
              this.qtDanceShowTimer = 14.0;
              this.qtDanceTime = 0;
            } else if (anim === 'hi cutie') {
              this.qtAnim = 'hi cutie';
              this.qtAnimTime = 0;
              this.qtAnimLoop = false;
              this.qtActionLock = 3.1;
            } else if (anim === 'pre dance') {
              this.qtAnim = 'pre dance';
              this.qtAnimTime = 0;
              this.qtAnimLoop = false;
              this.qtActionLock = 1.65;
            } else if (anim === 'dance') {
              this.qtAnim = 'dance';
              this.qtAnimTime = 0;
              this.qtAnimLoop = true;
              this.qtActionLock = 3.6;
            } else if (anim === 'hey') {
              this.qtAnim = 'hey';
              this.qtAnimTime = 0;
              this.qtAnimLoop = false;
              this.qtActionLock = 0.7;
            } else if (anim === 'ew') {
              this.qtAnim = 'ew';
              this.qtAnimTime = 0;
              this.qtAnimLoop = false;
              this.qtActionLock = 2.6;
            } else if (anim === 'left angry') {
              this.qtAnim = 'left angry';
              this.qtAnimTime = 0;
              this.qtAnimLoop = false;
              this.qtActionLock = 1.0;
            }
          } else if (target === 'boyfriend' || target === 'pico' || target === 'player') {
            if (anim === 'blissful intro') {
              this.picoBlissfulAnim = 'blissful intro';
              this.picoBlissfulTime = 0;
              this.picoBlissfulTimer = 7.3;
              this.picoBlissfulLoop = false;
            } else if (anim === 'pre dance') {
              this.picoBlissfulAnim = 'pre dance';
              this.picoBlissfulTime = 0;
              this.picoBlissfulTimer = 3.4;
              this.picoBlissfulLoop = false;
            } else if (anim === 'dance') {
              this.picoBlissfulAnim = 'dance';
              this.picoBlissfulTime = 0;
              this.picoBlissfulTimer = 4.5;
              this.picoBlissfulLoop = true;
            } else if (anim === 'burp blissful') {
              this.picoBlissfulAnim = 'burp blissful';
              this.picoBlissfulTime = 0;
              this.picoBlissfulTimer = 1.0;
              this.picoBlissfulLoop = false;
            } else if (anim === 'cough') {
              this.picoBlissfulAnim = 'cough';
              this.picoBlissfulTime = 0;
              this.picoBlissfulTimer = 2.6;
              this.picoBlissfulLoop = false;
            }
          }
        }
      }
      this.sawWarning = Math.max(0, this.sawWarning - dt * 2.0);
      this.activeLyric = '';
      this.letterboxAmount = 0;
      this.stormIntensity = 0;
    } else if (this.settings.songId === 'blissful-erect' && this.chart) {
      while (this.nextEventIdx < this.chart.events.length) {
        const ev = this.chart.events[this.nextEventIdx];
        if (ev.t > this.songTimeMs) break;
        this.nextEventIdx++;
        if (ev.e === 'PlayAnimation') {
          const target = String(ev.v?.target ?? '').toLowerCase();
          const anim = String(ev.v?.anim ?? '').toLowerCase();
          if (target === 'dad' || target === 'qt') {
            if (anim === 'predance') {
              // "Follow me! Follow me!" / Caramelldansen section starts (189.08s)
              this.qtDanceShowTimer = 25.0;
              this.qtDanceTime = 0;
              this.qtActionLock = 0;
            } else if (anim === 'predance-erect') {
              // Continue QT's dance seamlessly into nerudance -> duck dance (201.91s)
              if (this.qtDanceShowTimer <= 0) {
                this.qtDanceTime = 12.83;
              }
              this.qtDanceShowTimer = 12.0;
              this.qtActionLock = 0;
            } else if (anim === 'cheer') {
              // Finish dance with QT's hey/cheer pose (213.16s) before resuming singing (216.51s)
              this.qtDanceShowTimer = 0;
              this.qtAnim = 'hey';
              this.qtAnimTime = 0;
              this.qtAnimLoop = false;
              this.qtActionLock = 1.1;
            }
          }
        }
      }
      this.sawWarning = Math.max(0, this.sawWarning - dt * 2.0);
      this.activeLyric = '';
      this.letterboxAmount = 0;
      this.stormIntensity = 0;
    } else if (this.isAnySpaghettiSong() && this.chart) {
      while (this.nextEventIdx < this.chart.events.length) {
        const ev = this.chart.events[this.nextEventIdx];
        if (ev.t > this.songTimeMs) break;
        this.nextEventIdx++;
        const v1 = String(ev.v?.value1 ?? '').trim().toLowerCase();
        if (ev.e === 'sserafimSing' || ev.e === 'sserafimSing-(Pico)') {
          let nextSinger: SpaghettiSingerMode = 'none';
          if (v1 === 'dad' || v1 === 'yunjin') nextSinger = 'yunjin';
          else if (v1 === 'kazuha') nextSinger = 'kazuha';
          else if (v1 === 'chaewon') nextSinger = 'chaewon';
          else if (v1 === 'eunchae') nextSinger = 'eunchae';
          else if (v1 === 'sakura') nextSinger = 'sakura';
          else if (v1 === 'all') nextSinger = 'all';
          else if (v1 === 'bf') nextSinger = 'bf';
          this.spaghettiAnim.activeSinger = nextSinger;
          this.spaghettiAnim.isSakuraBusy = v1 === 'sakura' || v1 === 'all';
        } else if (ev.e === 'sserafimKick') {
          this.spaghettiAnim.kickActive = true;
          if (this.spaghettiAnim.curStep >= 18) {
            this.spaghettiAnim.kickPhase = 'kick2';
          } else {
            this.spaghettiAnim.kickPhase = 'kick1';
          }
          this.spaghettiAnim.kickTime = 0;
          this.screenShake = Math.max(this.screenShake, 0.32);
        } else if (ev.e === 'sserafimShow') {
          this.spaghettiAnim.darkTarget = v1 === 'dark' ? 0.9 : 0;
          if (v1 === 'light') {
            this.spaghettiAnim.lightsBoost = 0.85;
            this.spaghettiAnim.pulseLightAlpha = 0.9;
          }
        } else if (ev.e === 'sserafimDark') {
          this.spaghettiAnim.darkTarget = this.spaghettiAnim.darkTarget > 0.3 ? 0 : 0.85;
        } else if (ev.e === 'sserafimPulseLights') {
          this.spaghettiAnim.pulseLightAlpha = 1.0;
          this.cameraBopScale = Math.max(this.cameraBopScale, 0.05);
        } else if (ev.e === 'sserafimLights') {
          this.spaghettiAnim.lightsBoost = this.spaghettiAnim.lightsBoost > 0.3 ? 0 : 1.0;
        } else if (ev.e === 'sserafimCover') {
          this.spaghettiAnim.coverDarkAlpha = 0.95;
        } else if (ev.e === 'sserafimFlash' || ev.e === 'Flash Camera') {
          if (this.settings.flashingLights) {
            this.spaghettiAnim.flashAlpha = 0.9;
          }
        } else if (ev.e === 'sserafimGuitarVibration') {
          this.screenShake = Math.max(this.screenShake, 0.65);
          this.cameraBopScale = Math.max(this.cameraBopScale, 0.08);
        } else if (ev.e === 'sserafimBeautiful' || ev.e === 'sserafimBeautiful-(Pico)') {
          if (v1 === 'dad' || v1 === 'yunjin') this.spaghettiAnim.beautifulTarget = 'yunjin';
          else if (v1 === 'kazuha') this.spaghettiAnim.beautifulTarget = 'kazuha';
          else if (v1 === 'chaewon') this.spaghettiAnim.beautifulTarget = 'chaewon';
          else if (v1 === 'eunchae') this.spaghettiAnim.beautifulTarget = 'eunchae';
          else if (v1 === 'sakura') this.spaghettiAnim.beautifulTarget = 'sakura';
          else this.spaghettiAnim.beautifulTarget = null;
          this.spaghettiAnim.isSakuraBusy = v1 === 'sakura' || v1 === 'all';
        } else if (ev.e === 'sserafimEnd') {
          this.spaghettiAnim.endFade = Math.max(this.spaghettiAnim.endFade, 0.45);
        }
      }
      stepSpaghettiAnimState(this.spaghettiAnim, dt, this.songTimeMs, this.chart.bpm);
      this.sawWarning = Math.max(0, this.sawWarning - dt * 2.0);
      this.activeLyric = '';
      this.letterboxAmount = 0;
      this.stormIntensity = 0;
    } else if (this.isNervesPico() && this.chart) {
      while (this.nextEventIdx < this.chart.events.length) {
        const ev = this.chart.events[this.nextEventIdx];
        if (ev.t > this.songTimeMs) break;
        this.nextEventIdx++;
        const v1 = String(ev.v?.value1 ?? '');
        const v2 = String(ev.v?.value2 ?? '');
        const fx = triggerNervesEvent(
          this.garcelloAnim,
          ev.e,
          v1,
          v2,
          this.settings.flashingLights
        );
        if (fx.bop) {
          this.cameraBopScale = Math.max(this.cameraBopScale, fx.bop);
        }
        if (fx.shake) {
          this.screenShake = Math.max(this.screenShake, fx.shake);
        }
      }
      stepGarcelloAnimState(this.garcelloAnim, dt);
      this.sawWarning = Math.max(0, this.sawWarning - dt * 2.0);
      this.activeLyric = '';
      this.letterboxAmount = 0;
      this.stormIntensity = 0;
    } else {
      this.sawWarning = Math.max(0, this.sawWarning - dt * 2.0);
      this.activeLyric = '';
      this.letterboxAmount = 0;
      this.stormIntensity = 0;
    }

    if (this.darnellHoldTimer > 0) {
      const anyHeld = this.isPhillyStreets() && this.p1.heldLanes.some(Boolean);
      if (!anyHeld || this.darnellIsMissAnim || this.darnellAnim === 'hey') {
        this.darnellHoldTimer -= dt;
        if (this.darnellHoldTimer <= 0) {
          this.playDarnellAnim('idle', 0, false);
        }
      }
    }
    if (this.momHoldTimer > 0) {
      const anyHeld = this.getActiveOpponent() === 'mom' && this.p1.heldLanes.some(Boolean);
      if (!anyHeld || this.momIsMissAnim || this.momAnim === 'hey') {
        this.momHoldTimer -= dt;
        if (this.momHoldTimer <= 0) {
          this.playMomAnim('idle', 0, false);
        }
      }
    }
    if (this.dadHoldTimer > 0) {
      const anyHeld = this.getActiveOpponent() === 'dad' && this.p1.heldLanes.some(Boolean);
      if (!anyHeld) {
        this.dadHoldTimer -= dt;
        if (this.dadHoldTimer <= 0) {
          this.playDadAnim('idle', 0, false);
        }
      }
    }
    if (this.kbHoldTimer > 0) {
      const anyHeld = this.getActiveOpponent() === 'kb' && this.p1.heldLanes.some(Boolean);
      if (!anyHeld) {
        this.kbHoldTimer -= dt;
        if (this.kbHoldTimer <= 0) {
          this.kbAnim = 'idle';
          this.kbAnimTime = 0;
          this.kbAnimLoop = false;
        }
      }
    }
    if (this.qtHoldTimer > 0 && this.qtActionLock <= 0) {
      const anyHeld = this.getActiveOpponent() === 'qt' && this.p1.heldLanes.some(Boolean);
      if (!anyHeld) {
        this.qtHoldTimer -= dt;
        if (this.qtHoldTimer <= 0) {
          this.qtAnim = 'idle';
          this.qtAnimTime = 0;
          this.qtAnimLoop = false;
        }
      }
    }
    if (this.picoNeneHoldTimer > 0 && this.picoNeneActionLock <= 0) {
      const anyHeld = this.isPicoHoldingNene() && this.p2.heldLanes.some(Boolean);
      if (!anyHeld || this.picoNeneIsMiss) {
        this.picoNeneHoldTimer -= dt;
        if (this.picoNeneHoldTimer <= 0) {
          this.playPicoNeneAnim('idle', 0, false, false);
        }
      }
    }
    if (this.tankmanHoldTimer > 0 && this.tankmanActionLock <= 0) {
      const anyHeld = this.getActiveOpponent() === 'tankman' && this.p1.heldLanes.some(Boolean);
      if (!anyHeld) {
        this.tankmanHoldTimer -= dt;
        if (this.tankmanHoldTimer <= 0) {
          this.playTankmanAnim('idle', 0, false);
        }
      }
    }

    const layout = this.getStrumLayout();
    const is2p = this.settings.gameMode === '2p';

    // 1P Mode: Auto-play opponent side (Pico in Blammed Erect, Darnell in 2Hot)
    if (!is2p) {
      for (let i = 0; i < this.chart.notes.length; i++) {
        const n = this.chart.notes[i];
        if (n.side !== 'opponent' || n.hit) continue;
        if (chartTimeMs >= n.t) {
          n.hit = true;
          this.p1.receptorConfirm[n.d] = 1.0;
          this.triggerSingAnim(
            'opponent',
            n.d,
            n.l > 0 ? n.l / 1000 + 0.18 : 0.38,
            n.kind
          );
        } else if (n.t > chartTimeMs + 50) {
          break;
        }
      }
    }

    // 1P Mode Botplay: Auto-play player side
    if (!is2p && this.settings.botplay) {
      for (let i = 0; i < this.chart.notes.length; i++) {
        const n = this.chart.notes[i];
        if (n.side !== 'player' || n.hit) continue;
        if (chartTimeMs >= n.t) {
          n.hit = true;
          if (n.l > 0) n.holding = true;
          this.p2.receptorConfirm[n.d] = 1.0;
          this.p2.ratings.sick++;
          this.p2.lastJudgment = 'sick';
          this.p2.scoreFloat += JUDGMENT_SCORES.sick;
          this.p2.score = Math.round(this.p2.scoreFloat);
          this.p2.combo++;
          if (this.p2.combo > this.p2.maxCombo) this.p2.maxCombo = this.p2.combo;
          this.applySideHealth('player', JUDGMENT_HEALTH_DELTA.sick);
          this.particles.spawnBurst(
            layout.playerX + (n.d - 1.5) * layout.spacing,
            layout.receptorY,
            n.d,
            12
          );
          this.p2.ratingPopup = { judgment: 'sick', combo: this.p2.combo, life: 0, maxLife: 0.55 };
          this.triggerSingAnim('player', n.d, n.l > 0 ? n.l / 1000 + 0.2 : 0.36, n.kind);
          this.hudDirty = true;
        } else if (n.t > chartTimeMs + 50) {
          break;
        }
      }
    }

    // Step sustain holds for player (P2)
    const p2HoldHeld = !is2p && this.settings.botplay ? [true, true, true, true] : this.p2.heldLanes;
    const p2HoldRes = stepSideHolds(this.chart.notes, p2HoldHeld, chartTimeMs, dt, 'player');
    if (p2HoldRes.scoreGain > 0 || p2HoldRes.healthGain > 0) {
      this.p2.scoreFloat += p2HoldRes.scoreGain;
      this.p2.score = Math.max(0, Math.round(this.p2.scoreFloat));
      this.applySideHealth('player', p2HoldRes.healthGain);
      this.hudDirty = true;
    }
    if (p2HoldRes.brokenNotes.length > 0) {
      this.applySideHealth('player', -0.04 * p2HoldRes.brokenNotes.length);
      this.audio.setBfMissDuck(true);
      this.triggerMissAnim('player', p2HoldRes.brokenNotes[0].d, 0.36);
      this.hudDirty = true;
    }

    // Step sustain holds for opponent (P1) in 2P mode
    if (is2p) {
      const p1HoldRes = stepSideHolds(this.chart.notes, this.p1.heldLanes, chartTimeMs, dt, 'opponent');
      if (p1HoldRes.scoreGain > 0 || p1HoldRes.healthGain > 0) {
        this.p1.scoreFloat += p1HoldRes.scoreGain;
        this.p1.score = Math.max(0, Math.round(this.p1.scoreFloat));
        this.applySideHealth('opponent', p1HoldRes.healthGain);
        this.hudDirty = true;
      }
      if (p1HoldRes.brokenNotes.length > 0) {
        this.applySideHealth('opponent', -0.04 * p1HoldRes.brokenNotes.length);
        this.audio.setPicoMissDuck(true);
        this.triggerMissAnim('opponent', p1HoldRes.brokenNotes[0].d, 0.36);
        this.hudDirty = true;
      }
    }

    // Collect newly missed notes for player (P2)
    if (is2p || !this.settings.botplay) {
      const p2Missed = collectMissedNotes(this.chart.notes, chartTimeMs, 'player');
      if (p2Missed.length > 0) {
        for (const mn of p2Missed) {
          this.p2.misses++;
          this.p2.ratings.miss++;
          this.p2.combo = 0;
          this.p2.lastJudgment = 'miss';
          this.p2.scoreFloat += JUDGMENT_SCORES.miss;
          this.applySideHealth('player', JUDGMENT_HEALTH_DELTA.miss);
          this.p2.ratingPopup = { judgment: 'miss', combo: 0, life: 0, maxLife: 0.65 };
          this.triggerMissAnim('player', mn.d, 0.48, mn.kind);
          if (this.startupGraceMs <= 0 && this.canDie() && isPlayerDead(this.health)) {
            this.p2.score = Math.max(0, Math.round(this.p2.scoreFloat));
            this.screenShake = Math.max(this.screenShake, 0.48);
            this.audio.playMissSfx();
            this.hudDirty = true;
            this.triggerDeath();
            return;
          }
        }
        this.p2.score = Math.max(0, Math.round(this.p2.scoreFloat));
        this.screenShake = Math.max(this.screenShake, 0.38);
        this.audio.playMissSfx();
        this.audio.setBfMissDuck(true);
        this.hudDirty = true;
      }
    }

    // Collect newly missed notes for opponent (P1) in 2P mode
    if (is2p) {
      const p1Missed = collectMissedNotes(this.chart.notes, chartTimeMs, 'opponent');
      if (p1Missed.length > 0) {
        for (const mn of p1Missed) {
          this.p1.misses++;
          this.p1.ratings.miss++;
          this.p1.combo = 0;
          this.p1.lastJudgment = 'miss';
          this.p1.scoreFloat += JUDGMENT_SCORES.miss;
          this.applySideHealth('opponent', JUDGMENT_HEALTH_DELTA.miss);
          this.p1.ratingPopup = { judgment: 'miss', combo: 0, life: 0, maxLife: 0.65 };
          this.triggerMissAnim('opponent', mn.d, 0.48);
        }
        this.p1.score = Math.max(0, Math.round(this.p1.scoreFloat));
        this.screenShake = Math.max(this.screenShake, 0.34);
        this.audio.playMissSfx();
        this.audio.setPicoMissDuck(true);
        this.hudDirty = true;
      }
    }

    if (this.startupGraceMs <= 0 && this.canDie() && isPlayerDead(this.health)) {
      this.triggerDeath();
      return;
    }

    this.callbacks.onHealthFrame(
      this.health,
      this.ghostHealth,
      this.beatBounce,
      this.health < 0.5
    );

    const endDuration = Math.max(
      this.audio.getDurationMs(this.settings.songId),
      this.chart.lastNoteTimeMs + 2500
    );
    if (!this.songEndHandled && this.songTimeMs >= endDuration && this.songTimeMs > 5000) {
      this.songEndHandled = true;
      this.audio.stopSong();
      this.audio.playVictoryFanfare();
      if (!this.activeMod && !is2p && !this.settings.botplay && !this.settings.noFail) {
        if (this.p2.score > this.bestScore) {
          this.isNewHighScore = this.p2.score > 0;
          this.bestScore = this.p2.score;
          this.saveBestScore(this.settings.songId, this.settings.difficulty, this.bestScore);
        }
        const p2RunStats = toPlayerStats(this.p2);
        this.saveSongRank(this.settings.songId, p2RunStats.rank);
      }
      if (this.activeWeekId) {
        const week = WEEKS.find((wk) => wk.id === this.activeWeekId);
        if (week && this.activeWeekStep + 1 < week.steps.length) {
          this.activeWeekStep += 1;
          this.runCurrentWeekStep();
          return;
        }
        this.weekCompleted = true;
      }
      if (this.isStressPico() && this.tankmanAtlases.ending) {
        this.stressEndingTime = 0;
        this.stressEndingSubtitle = getActiveSrtText(this.stressEndCues, 0);
        this.phase = 'tankmanEnding';
        this.phaseEnteredAt = performance.now();
        this.syncBodyDataset();
        this.pushHud(true);
        return;
      }
      this.phase = 'victory';
      this.phaseEnteredAt = performance.now();
      this.syncBodyDataset();
      this.pushHud(true);
      return;
    }

    if (this.hudDirty || now - this.lastHudPushTime > 120) {
      document.body.dataset.health = this.health.toFixed(2);
      document.body.dataset.score = String(this.p2.score);
      document.body.dataset.p1Score = String(this.p1.score);
      this.pushHud(false, now);
    }
  }

  private pushHud(force: boolean, now = performance.now()): void {
    if (!force && !this.hudDirty && now - this.lastHudPushTime < 100) return;
    this.hudDirty = false;
    this.lastHudPushTime = now;

    const p2Stats = toPlayerStats(this.p2);
    const p1Stats = toPlayerStats(this.p1);

    const activeModSummary: ActiveModHudSummary | null = this.activeMod
      ? {
          id: this.activeMod.id,
          title: this.activeMod.title,
          artist: this.activeMod.artist,
          bpm: this.activeMod.bpm,
          stage: this.activeMod.stage,
          playerChar: this.activeMod.playerChar,
          opponentChar: this.activeMod.opponentChar,
        }
      : null;

    this.callbacks.onHudUpdate({
      ...this.settings,
      difficulty: this.getEffectiveDifficulty(),
      trackVolumes: { ...this.settings.trackVolumes },
      phase: this.phase,
      deathSubPhase: this.deathSubPhase,
      activeWeekId: this.activeWeekId,
      activeWeekStep: this.activeWeekStep,
      activeCutscene: this.activeCutscene,
      activeMod: activeModSummary,
      weekCompleted: this.weekCompleted,
      score: p2Stats.score,
      bestScore: this.bestScore,
      isNewHighScore: this.isNewHighScore,
      combo: p2Stats.combo,
      maxCombo: p2Stats.maxCombo,
      misses: p2Stats.misses,
      health: this.health,
      accuracy: p2Stats.accuracy,
      rank: p2Stats.rank,
      songRanks: { ...this.songRanks },
      ratings: p2Stats.ratings,
      p1: p1Stats,
      p2: p2Stats,
      songTimeMs: this.songTimeMs,
      songDurationMs: this.audio.getDurationMs(this.settings.songId),
      lastJudgment: p2Stats.lastJudgment,
      bfAnim: this.bfAnim,
      picoAnim: this.picoAnim,
      playableChar: this.playableChar,
      tankmanBloody: this.tankmanBloody,
      endingSubtitle: this.stressEndingSubtitle,
      loadProgress: { ...this.loadProgress },
      loadError: this.loadError,
    });
  }

  // ---------------------------------------------------------------------------
  // Layout Math (Responsive across 1P, 2P, MiddleScroll, Desktop & Mobile)
  // ---------------------------------------------------------------------------

  private getStrumLayout() {
    const is2p = this.settings.gameMode === '2p';
    const isNarrow = this.viewW < 760;
    const isMiddle = !is2p && this.settings.middleScroll;

    let noteSize: number;
    if (is2p && isNarrow) {
      noteSize = Math.max(32, Math.min(44, this.viewW / 10.6));
    } else if (isNarrow) {
      noteSize = Math.max(46, Math.min(62, this.viewW / 6.2));
    } else {
      noteSize = Math.max(64, Math.min(84, this.viewW * 0.06));
    }

    const spacing = noteSize * 1.12;
    const receptorY =
      this.settings.scrollDirection === 'downscroll'
        ? this.viewH - (isNarrow ? 150 : 168)
        : isNarrow
        ? 92
        : 108;

    const oppX = is2p
      ? this.viewW * 0.25
      : isNarrow
      ? this.viewW * 0.16
      : this.viewW * 0.23;

    const playerX = isMiddle
      ? this.viewW * 0.5
      : is2p
      ? this.viewW * 0.75
      : isNarrow
      ? this.viewW * 0.5
      : this.viewW * 0.74;

    return { isNarrow, is2p, isMiddle, noteSize, spacing, receptorY, oppX, playerX };
  }

  // ---------------------------------------------------------------------------
  // Canvas2D Rendering
  // ---------------------------------------------------------------------------

  private updateStreetsEnvironment(dt: number): void {
    // Authentic 3-phase traffic light cycle: GREEN (6.2s) -> YELLOW (2.6s) -> RED (5.2s) -> GREEN
    this.trafficTimerSec += dt;
    this.trafficAnimTime += dt;
    const phaseDur =
      this.trafficPhase === 'green' ? 6.2 : this.trafficPhase === 'yellow' ? 2.6 : 5.2;
    if (this.trafficTimerSec >= phaseDur) {
      this.trafficTimerSec = 0;
      this.trafficAnimTime = 0;
      this.trafficPhase =
        this.trafficPhase === 'green'
          ? 'yellow'
          : this.trafficPhase === 'yellow'
          ? 'red'
          : 'green';
    }

    const mustStop = this.trafficPhase === 'yellow' || this.trafficPhase === 'red';
    const minGap = 0.25;

    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      let targetSpeed = car.speed;

      if (car.lane === 1) {
        // Driving LEFT -> RIGHT: stop before STREET_STOP_LINE_LANE1 when YELLOW or RED
        if (mustStop && car.progress <= STREET_STOP_LINE_LANE1 + 0.01) {
          const distToLine = STREET_STOP_LINE_LANE1 - car.progress;
          if (distToLine <= 0.015) {
            targetSpeed = 0;
            car.progress = Math.min(car.progress, STREET_STOP_LINE_LANE1);
          } else if (distToLine < 0.26) {
            targetSpeed = car.speed * Math.max(0.08, distToLine / 0.26);
          }
        }
        // Keep safe distance behind any car directly ahead in lane 1
        for (let j = 0; j < this.cars.length; j++) {
          if (i === j || this.cars[j].lane !== 1) continue;
          const gap = this.cars[j].progress - car.progress;
          if (gap > 0 && gap < minGap + 0.14) {
            targetSpeed = Math.min(targetSpeed, gap <= minGap ? 0 : this.cars[j].currentSpeed);
          }
        }

        car.braking = targetSpeed < car.currentSpeed - 0.015 || targetSpeed < 0.02;
        const accelRate = targetSpeed < car.currentSpeed ? 5.2 : 2.1;
        car.currentSpeed += (targetSpeed - car.currentSpeed) * Math.min(1, dt * accelRate);
        if (targetSpeed === 0 && car.currentSpeed < 0.01) car.currentSpeed = 0;
        car.progress += car.currentSpeed * dt;

        if (car.progress > 1.24) {
          car.progress = -0.26;
          car.variant = ((car.variant + 1) % 4) as 0 | 1 | 2 | 3;
        }
      } else {
        // Driving RIGHT -> LEFT: stop before STREET_STOP_LINE_LANE0 when YELLOW or RED
        if (mustStop && car.progress >= STREET_STOP_LINE_LANE0 - 0.01) {
          const distToLine = car.progress - STREET_STOP_LINE_LANE0;
          if (distToLine <= 0.015) {
            targetSpeed = 0;
            car.progress = Math.max(car.progress, STREET_STOP_LINE_LANE0);
          } else if (distToLine < 0.26) {
            targetSpeed = car.speed * Math.max(0.08, distToLine / 0.26);
          }
        }
        // Keep safe distance behind any car directly ahead in lane 0
        for (let j = 0; j < this.cars.length; j++) {
          if (i === j || this.cars[j].lane !== 0) continue;
          const gap = car.progress - this.cars[j].progress;
          if (gap > 0 && gap < minGap + 0.14) {
            targetSpeed = Math.min(targetSpeed, gap <= minGap ? 0 : this.cars[j].currentSpeed);
          }
        }

        car.braking = targetSpeed < car.currentSpeed - 0.015 || targetSpeed < 0.02;
        const accelRate = targetSpeed < car.currentSpeed ? 5.2 : 2.1;
        car.currentSpeed += (targetSpeed - car.currentSpeed) * Math.min(1, dt * accelRate);
        if (targetSpeed === 0 && car.currentSpeed < 0.01) car.currentSpeed = 0;
        car.progress -= car.currentSpeed * dt;

        if (car.progress < -0.24) {
          car.progress = 1.24;
          car.variant = ((car.variant + 2) % 4) as 0 | 1 | 2 | 3;
        }
      }
    }

    if (this.sprayCan.active) {
      if (this.sprayCan.shot) {
        this.sprayCan.explodeTimer -= dt;
        if (this.sprayCan.explodeTimer <= 0) {
          this.sprayCan.active = false;
        }
      } else {
        this.sprayCan.progress += dt * 1.45;
        if (this.sprayCan.progress >= 1.1) {
          this.sprayCan.active = false;
        }
      }
    }
  }

  private render(dt: number): void {
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;

    if (this.phase === 'tankmanEnding') {
      const metrics = drawTankmanBattlefieldBackground(ctx, {
        width: w,
        height: h,
        clockSec: this.titleClockMs * 0.001 + this.stressEndingTime,
        beatBounce: this.beatBounce * 0.25,
        assets: this.stressStageAssets,
      });
      const endScale = Math.max(0.55, Math.min(1.0, Math.min(w / 1240, h / 760)));
      drawTankmanEndingFrame(
        ctx,
        this.tankmanAtlases.ending,
        w * 0.5,
        metrics.groundY + 12,
        endScale,
        this.stressEndingTime
      );
      drawTankmanBattlefieldForeground(ctx, {
        width: w,
        height: h,
        assets: this.stressStageAssets,
      });
      return;
    }

    if (this.phase === 'death') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      if (this.deathSpotlightAlpha > 0.01) {
        const cx = w * 0.5;
        const groundY = h * 0.76;
        const glow = ctx.createRadialGradient(
          cx,
          groundY - 120,
          20,
          cx,
          groundY - 120,
          Math.min(w, h) * 0.52
        );
        const col =
          this.deathSubPhase === 'confirm'
            ? `rgba(56, 189, 248, ${0.32 * this.deathSpotlightAlpha})`
            : `rgba(88, 28, 135, ${0.22 * this.deathSpotlightAlpha})`;
        glow.addColorStop(0, col);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = `rgba(30, 58, 138, ${0.25 * this.deathSpotlightAlpha})`;
        ctx.beginPath();
        ctx.ellipse(cx, groundY - 4, Math.min(180, w * 0.22), 26, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const scale = Math.max(0.55, Math.min(1.02, Math.min(w / 920, h / 650)));
      if (this.isBlazin() && this.picoBlazinRenderer) {
        this.blazin.renderFighters(
          ctx,
          this.picoBlazinRenderer,
          this.darnellBlazinRenderer,
          w * 0.5 - 80 * scale,
          h * 0.78,
          scale * 0.9,
          true
        );
      } else if (this.isPicoHoldingNene() && this.picoNeneDeathRenderer) {
        const dScale = Math.max(0.5, Math.min(0.96, Math.min(w / 1040, h / 740)));
        drawPicoNeneDeathSprite(
          ctx,
          this.picoNeneDeathRenderer,
          w * 0.5,
          h * 0.80,
          dScale,
          this.deathSubPhase,
          this.picoDeathTime
        );
      } else if (this.isPicoPlayer() && this.picoDeathRenderer) {
        const dScale = Math.max(0.45, Math.min(0.85, Math.min(w / 1080, h / 780)));
        const labelName =
          this.deathSubPhase === 'confirm'
            ? 'Death Confirm'
            : this.deathSubPhase === 'loop'
            ? 'Death Loop'
            : 'Death Intro';
        this.picoDeathRenderer.drawLabelAtOrigin(
          ctx,
          labelName,
          this.picoDeathTime,
          this.deathSubPhase === 'loop',
          w * 0.5 - 310 * dScale,
          h * 0.56 - 260 * dScale,
          dScale,
          1
        );
      } else if (this.isPicoPlayer()) {
        // Fallback while Pico Death atlas finishes loading
        this.drawPicoSprite(ctx, w * 0.5, h * 0.87, scale * 0.86, false);
      } else if (this.useFakeDeath && this.spookyChars.bfFakeDeath && this.deathSubPhase !== 'confirm') {
        drawBfFakeDeathAtlas(
          ctx,
          this.spookyChars.bfFakeDeath,
          w * 0.5,
          h * 0.77,
          scale,
          this.fakeDeathTime
        );
      } else {
        this.drawBoyfriendSprite(ctx, w * 0.5, h * 0.77, scale);
      }

      if (this.deathConfirmFlash > 0.01) {
        ctx.fillStyle = `rgba(224, 242, 254, ${this.deathConfirmFlash * 0.72})`;
        ctx.fillRect(0, 0, w, h);
      }
      return;
    }

    ctx.save();

    const shakeX =
      this.screenShake > 0
        ? (Math.random() * 2 - 1) * this.screenShake * this.screenShake * 20
        : 0;
    const shakeY =
      this.screenShake > 0
        ? (Math.random() * 2 - 1) * this.screenShake * this.screenShake * 16
        : 0;
    const isMenu =
      this.phase === 'title' ||
      this.phase === 'songSelect' ||
      this.phase === 'charSelect' ||
      this.phase === 'loading';
    const totalZoom =
      (isMenu ? 1.0 : this.cameraZoom) +
      (this.settings.cameraZoomEnabled ? this.cameraBopScale * 0.045 : 0);
    const focusOffsetX = -this.cameraFocusX * (w * 0.025);

    ctx.translate(w * 0.5 + shakeX, h * 0.5 + shakeY);
    ctx.scale(totalZoom, totalZoom);
    ctx.translate(-w * 0.5 + focusOffsetX, -h * 0.5);

    const charScaleBase = Math.max(0.45, Math.min(0.92, Math.min(w / 1400, h / 820)));

    if (this.isBlazin() && this.phase !== 'title' && this.phase !== 'weekSelect') {
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      const bm = drawBlazinStageBackground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        impactFlash: this.blazin.impactFlash,
        lightningFlash: this.lightningFlash,
        assets: this.streetsAssets,
      });
      this.blazin.renderFighters(
        ctx,
        this.picoBlazinRenderer,
        this.darnellBlazinRenderer,
        isMenu ? w * 0.68 : bm.fightCenterX,
        bm.groundY,
        bm.fightScale
      );
      drawPhillyRain(ctx, w, h, bm.groundY, clockSec, true, 0.85);
    } else if ((this.isPhillyStreets() || this.phase === 'picoIntro') && this.phase !== 'title') {
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      // Philly Streets Stage + real Darnell sprite (LEFT) vs Pico or Boyfriend (RIGHT) widely spaced!
      const metrics = drawPhillyStreetsStage(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        cameraFocusX: this.cameraFocusX,
        trafficPhase: this.trafficPhase,
        trafficAnimTime: this.trafficAnimTime,
        stormIntensity: this.stormIntensity,
        lightningFlash: this.lightningFlash,
        cars: this.cars,
        sprayCan: this.sprayCan,
        assets: this.streetsAssets,
      });

      const groundY = metrics.groundY;

      // Render GF on speakers when playing as BF, or Nene when playing as Pico (except when holding Nene)
      if (!isMenu && this.getActivePlayer() !== 'pico-holding-nene') {
        const specX = (metrics.darnellX + metrics.picoX) * 0.5;
        const specY = groundY - 26;
        if (!this.isPicoPlayer() && this.gfMenuRenderer) {
          const gfLabel: GfAnimLabel = this.health < 0.4 ? 'Crying' : this.stormIntensity > 0.35 ? 'Idle (Hair blowing)' : 'Idle';
          drawGfSprite(ctx, this.gfMenuRenderer, specX, specY + 8, charScaleBase * 0.72, gfLabel, this.gfAnimTime, true);
        } else if (this.neneRenderer) {
          const neneScale = charScaleBase * 0.72;
          const wantsKnife = this.health < 0.65;
          const neneLabel: NeneAnimLabel =
            this.stormIntensity > 0.35
              ? wantsKnife
                ? 'Idle (holding Knife with hair blowing)'
                : 'Hair Blow'
              : wantsKnife
              ? this.neneKnifeActive
                ? 'Idle (holding Knife)'
                : 'Knife Raise'
              : 'Idle';
          if (wantsKnife && !this.neneKnifeActive) {
            this.neneKnifeActive = true;
          } else if (!wantsKnife && this.neneKnifeActive) {
            this.neneKnifeActive = false;
          }
          drawNeneSprite(
            ctx,
            this.neneRenderer,
            specX,
            specY,
            neneScale,
            neneLabel,
            this.neneAnimTime,
            true
          );
        }
      }

      const streetsOpp = this.getActiveOpponent();
      const streetsOppX = isMenu ? w * 0.52 : metrics.darnellX;
      if (streetsOpp === 'dad') {
        drawDadSprite(
          ctx,
          this.dadRenderer,
          streetsOppX,
          groundY + 8,
          charScaleBase * 0.86,
          this.dadAnim,
          this.dadAnimTime,
          this.dadAnimLoop
        );
      } else if (streetsOpp === 'mom') {
        drawMomSprite(
          ctx,
          this.momAtlas,
          this.momImg,
          this.momFrameCache,
          streetsOppX,
          groundY + 8,
          charScaleBase * 0.84,
          this.momAnim,
          this.momAnimTime,
          this.momAnimLoop
        );
      } else if (streetsOpp === 'pico') {
        this.drawPicoSprite(ctx, streetsOppX, groundY + 8, charScaleBase * 0.94, true);
      } else {
        drawDarnellSprite(
          ctx,
          this.darnellAtlas,
          this.darnellImg,
          this.darnellFrameCache,
          streetsOppX,
          groundY + 8,
          charScaleBase * 0.90,
          this.darnellAnim,
          this.darnellAnimTime,
          this.darnellAnimLoop
        );
      }

      // Active speaker ground rim highlight so turns read instantly
      if (!isMenu && (this.activeSpeaker === 'opponent' || this.activeSpeaker === 'both')) {
        ctx.fillStyle = 'rgba(168, 85, 247, 0.24)';
        ctx.beginPath();
        ctx.ellipse(metrics.darnellX, groundY + 4, 134 * charScaleBase, 24 * charScaleBase, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const playerAnchorX = isMenu ? w * 0.84 : metrics.picoX;
      const playerAnchorY = groundY + 8;
      const playerScale = isMenu ? charScaleBase * 0.96 : charScaleBase * 0.94;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'player' || this.activeSpeaker === 'both')
          ? 'rgba(74, 222, 128, 0.28)'
          : 'rgba(0, 0, 0, 0.44)';
      ctx.beginPath();
      ctx.ellipse(playerAnchorX, playerAnchorY - 6, 126 * playerScale, 21 * playerScale, 0, 0, Math.PI * 2);
      ctx.fill();
      if (this.phase === 'picoIntro' && this.picoIntroAtlas && this.picoIntroImg && this.picoIntroImg.complete) {
        const frames = getPicoIntroFrames(this.picoIntroAtlas, this.picoIntroStage);
        if (frames.length > 0) {
          const idx = Math.min(frames.length - 1, Math.floor(this.picoIntroTime * 24));
          const frame = frames[idx];
          const off = PICO_INTRO_OFFSETS[this.picoIntroStage];
          const rect = getSparrowDrawRect(frame, playerAnchorX, playerAnchorY, playerScale, off.x, off.y);
          const cached = this.getCachedFrame(
            this.picoIntroCache,
            this.picoIntroImg,
            frame.x,
            frame.y,
            frame.width,
            frame.height
          );
          ctx.drawImage(cached, rect.dx, rect.dy, rect.dw, rect.dh);
        } else {
          this.drawPicoSprite(ctx, playerAnchorX, playerAnchorY, playerScale, false);
        }
      } else if (
        this.isPicoPlayer() &&
        this.picoShootingAnim &&
        this.picoShootingAtlas &&
        this.picoShootingImg &&
        this.picoShootingImg.complete &&
        this.picoShootingImg.naturalWidth > 0
      ) {
        const sFrames = getPicoShootingFrames(this.picoShootingAtlas, this.picoShootingAnim);
        if (sFrames.length > 0) {
          const idx = Math.min(sFrames.length - 1, Math.floor(this.picoShootingTime * 24));
          const frame = sFrames[idx];
          const off = PICO_SHOOTING_OFFSETS[this.picoShootingAnim];
          const rect = getSparrowDrawRect(frame, playerAnchorX, playerAnchorY, playerScale, off.x, off.y);
          const cached = this.getCachedFrame(
            this.picoShootingCache,
            this.picoShootingImg,
            frame.x,
            frame.y,
            frame.width,
            frame.height
          );
          ctx.drawImage(cached, rect.dx, rect.dy, rect.dw, rect.dh);
        } else {
          this.drawPicoSprite(ctx, playerAnchorX, playerAnchorY, playerScale, false);
        }
      } else if (this.isPicoPlayer()) {
        this.drawPicoSprite(ctx, playerAnchorX, playerAnchorY, playerScale, false);
      } else {
        this.drawBoyfriendSprite(ctx, playerAnchorX, playerAnchorY, playerScale * 1.02);
      }

      drawBulletTracer(ctx, this.bulletTracer);
      drawFlyingSprayCan(ctx, this.sprayCan, h);
      // Foreground rain pass across characters (intensifies in Round 2 Storm!)
      drawPhillyRain(ctx, w, h, groundY, clockSec, true, this.stormIntensity);
    } else if (this.isTank7Stage() && this.phase !== 'title') {
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      const t7 = drawTank7StageBackground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        camFocusX: this.cameraFocusX,
        assets: this.tank7Assets,
      });

      // GF tied up on speakers at gunpoint for Guns (Stress BF already has BF holding GF!)
      if (!isMenu && this.getActivePlayer() !== 'bf-holding-gf') {
        drawGfTankmenSprite(
          ctx,
          this.tank7Assets,
          t7.gfX,
          t7.gfY,
          t7.charScale,
          clockSec,
          this.health < 0.4
        );
      }

      const opp = this.getActiveOpponent();
      const oppX = isMenu ? w * 0.56 : t7.tankmanX;
      const oppY = t7.groundY;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'opponent' || this.activeSpeaker === 'both')
          ? 'rgba(250, 204, 21, 0.25)'
          : 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(oppX, oppY - 4, 128 * t7.charScale, 20 * t7.charScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (opp === 'tankman') {
        drawTankmanSprite(
          ctx,
          this.tankmanAtlases,
          oppX,
          oppY,
          t7.charScale,
          this.tankmanAnim,
          this.tankmanAnimTime,
          this.tankmanAnimLoop,
          this.tankmanBloody
        );
      } else if (opp === 'darnell') {
        drawDarnellSprite(ctx, this.darnellAtlas, this.darnellImg, this.darnellFrameCache, oppX, oppY, t7.charScale * 0.96, this.darnellAnim, this.darnellAnimTime, this.darnellAnimLoop);
      } else if (opp === 'dad') {
        drawDadSprite(ctx, this.dadRenderer, oppX, oppY, t7.charScale * 0.96, this.dadAnim, this.dadAnimTime, this.dadAnimLoop);
      } else if (opp === 'mom') {
        drawMomSprite(ctx, this.momAtlas, this.momImg, this.momFrameCache, oppX, oppY, t7.charScale * 0.9, this.momAnim, this.momAnimTime, this.momAnimLoop);
      } else {
        this.drawPicoSprite(ctx, oppX, oppY, t7.charScale, true);
      }

      const playerX = isMenu ? w * 0.80 : t7.playerX;
      const playerY = t7.groundY;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'player' || this.activeSpeaker === 'both')
          ? 'rgba(56, 189, 248, 0.28)'
          : 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(playerX, playerY - 4, 136 * t7.charScale, 20 * t7.charScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.getActivePlayer() === 'bf-holding-gf') {
        const drew = drawBfHoldingGfSprite(
          ctx,
          this.tank7Assets,
          playerX,
          playerY,
          t7.charScale,
          this.bfAnim,
          this.bfAnimTime,
          this.bfAnimLoop
        );
        if (!drew) {
          this.drawBoyfriendSprite(ctx, playerX, playerY, t7.charScale * 1.02);
        }
      } else if (this.isPicoHoldingNene()) {
        drawPicoNeneSprite(ctx, this.picoNeneRenderer, playerX, playerY, t7.charScale, this.picoNeneAnim, this.picoNeneAnimTime, this.picoNeneAnimLoop);
      } else if (this.isPicoPlayer()) {
        this.drawPicoSprite(ctx, playerX, playerY, t7.charScale, false);
      } else {
        this.drawBoyfriendSprite(ctx, playerX, playerY, t7.charScale * 1.02);
      }

      drawTank7StageForeground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        camFocusX: this.cameraFocusX,
        assets: this.tank7Assets,
      });
    } else if (this.isSpaghettiStage() && this.phase !== 'title') {
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      const isSpaghettiBf = this.isSpaghettiSong();
      const isSpaghettiPico = this.isSpaghettiPico();
      const isAnySpaghetti = isSpaghettiBf || isSpaghettiPico;
      const useChoreo = isAnySpaghetti && !isMenu;
      const animState = useChoreo ? this.spaghettiAnim : undefined;
      const spg = drawSpaghettiStageBackground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        camFocusX: this.cameraFocusX,
        bundle: this.spaghettiBundle,
        animState,
        // Use standalone Sakura (ZERO Boyfriend!) on SPAGHETTI Pico Mix and other songs
        useStandaloneStageChars: !isSpaghettiBf,
      });

      if (isSpaghettiPico) {
        // SPAGHETTI (Pico Mix): standalone sakura_alone + LE SSERAFIM + GF Truck are already drawn in stage;
        // draw Pico from PICO_all-in-one_assets at the right player spot (NO Boyfriend anywhere!)
        if (!useChoreo || this.spaghettiAnim.bfVisible) {
          const picoX = isMenu ? w * 0.80 : spg.playerX;
          const drew = drawSpaghettiPicoAllInOne(
            ctx,
            this.spaghettiBundle,
            picoX,
            spg.groundY,
            spg.charScale * 0.82,
            useChoreo ? this.spaghettiAnim.picoLabel : 'Pico Idle Dance',
            useChoreo ? this.spaghettiAnim.picoTime : clockSec,
            useChoreo ? this.spaghettiAnim.picoLoop : true
          );
          if (!drew) {
            this.drawPicoSprite(ctx, picoX, spg.groundY, spg.charScale * 0.94, false);
          }
        }
      } else if (!isSpaghettiBf) {
        const opp = this.getActiveOpponent();
        const oppX = isMenu ? w * 0.56 : spg.oppX;
        if (opp === 'dad') {
          drawDadSprite(ctx, this.dadRenderer, oppX, spg.groundY, spg.charScale * 0.92, this.dadAnim, this.dadAnimTime, this.dadAnimLoop);
        } else if (opp === 'darnell') {
          drawDarnellSprite(ctx, this.darnellAtlas, this.darnellImg, this.darnellFrameCache, oppX, spg.groundY, spg.charScale * 0.95, this.darnellAnim, this.darnellAnimTime, this.darnellAnimLoop);
        } else if (opp === 'mom') {
          drawMomSprite(ctx, this.momAtlas, this.momImg, this.momFrameCache, oppX, spg.groundY, spg.charScale * 0.9, this.momAnim, this.momAnimTime, this.momAnimLoop);
        } else if (opp === 'tankman') {
          drawTankmanSprite(ctx, this.tankmanAtlases, oppX, spg.groundY, spg.charScale * 0.95, this.tankmanAnim, this.tankmanAnimTime, this.tankmanAnimLoop, this.tankmanBloody);
        } else {
          this.drawPicoSprite(ctx, oppX, spg.groundY, spg.charScale * 0.95, true);
        }

        const playerX = isMenu ? w * 0.80 : spg.playerX;
        if (this.isPicoPlayer()) {
          this.drawPicoSprite(ctx, playerX, spg.groundY, spg.charScale * 0.94, false);
        } else {
          this.drawBoyfriendSprite(ctx, playerX, spg.groundY, spg.charScale);
        }
      }

      drawSpaghettiStageForeground(ctx, {
        width: w,
        height: h,
        clockSec,
        camFocusX: this.cameraFocusX,
        bundle: this.spaghettiBundle,
        animState,
      });
    } else if (this.isGarcelloStage() && this.phase !== 'title') {
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      const animState = isMenu ? undefined : this.garcelloAnim;
      const gl = drawGarcelloStageBackground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        camFocusX: this.cameraFocusX,
        bundle: this.garcelloBundle,
        animState,
      });
      if (this.isNervesPico() && !isMenu) {
        drawGarcelloStageCharacters(ctx, gl, this.garcelloBundle, this.garcelloAnim);
      } else {
        const opp = this.getActiveOpponent();
        if (opp === 'garcello') {
          drawGarcelloStageCharacters(ctx, gl, this.garcelloBundle, this.garcelloAnim);
        } else {
          this.drawPicoSprite(ctx, gl.garcelloX, gl.groundY, gl.charScale * 0.9, true);
          this.drawPicoSprite(ctx, gl.picoX, gl.groundY, gl.charScale * 0.9, false);
        }
      }
      drawGarcelloStageForeground(ctx, {
        width: w,
        height: h,
        clockSec,
        camFocusX: this.cameraFocusX,
        bundle: this.garcelloBundle,
        animState,
      });
    } else if (this.isTankmanBattlefield() && this.phase !== 'title') {
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      const tb = drawTankmanBattlefieldBackground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        assets: this.stressStageAssets,
      });
      const opp = this.getActiveOpponent();
      const oppX = isMenu ? w * 0.56 : tb.tankmanX;
      const oppY = tb.groundY;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'opponent' || this.activeSpeaker === 'both')
          ? 'rgba(250, 204, 21, 0.25)'
          : 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(oppX, oppY - 4, 128 * tb.tankmanScale, 20 * tb.tankmanScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (opp === 'tankman') {
        drawTankmanSprite(
          ctx,
          this.tankmanAtlases,
          oppX,
          oppY,
          tb.tankmanScale,
          this.tankmanAnim,
          this.tankmanAnimTime,
          this.tankmanAnimLoop,
          this.tankmanBloody
        );
      } else if (opp === 'darnell') {
        drawDarnellSprite(
          ctx,
          this.darnellAtlas,
          this.darnellImg,
          this.darnellFrameCache,
          oppX,
          oppY,
          tb.tankmanScale * 0.96,
          this.darnellAnim,
          this.darnellAnimTime,
          this.darnellAnimLoop
        );
      } else if (opp === 'dad') {
        drawDadSprite(
          ctx,
          this.dadRenderer,
          oppX,
          oppY,
          tb.tankmanScale * 0.96,
          this.dadAnim,
          this.dadAnimTime,
          this.dadAnimLoop
        );
      } else if (opp === 'mom') {
        drawMomSprite(
          ctx,
          this.momAtlas,
          this.momImg,
          this.momFrameCache,
          oppX,
          oppY,
          tb.tankmanScale * 0.9,
          this.momAnim,
          this.momAnimTime,
          this.momAnimLoop
        );
      } else {
        this.drawPicoSprite(ctx, oppX, oppY, tb.picoScale, true);
      }

      const playerX = isMenu ? w * 0.80 : tb.picoX;
      const playerY = tb.groundY;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'player' || this.activeSpeaker === 'both')
          ? 'rgba(74, 222, 128, 0.28)'
          : 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(playerX, playerY - 4, 136 * tb.picoScale, 20 * tb.picoScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.isPicoHoldingNene()) {
        drawPicoNeneSprite(
          ctx,
          this.picoNeneRenderer,
          playerX,
          playerY,
          tb.picoScale,
          this.picoNeneAnim,
          this.picoNeneAnimTime,
          this.picoNeneAnimLoop
        );
      } else if (this.isPicoPlayer()) {
        this.drawPicoSprite(ctx, playerX, playerY, tb.picoScale, false);
      } else {
        this.drawBoyfriendSprite(ctx, playerX, playerY, tb.picoScale * 1.02);
      }

      drawTankmanBattlefieldForeground(ctx, {
        width: w,
        height: h,
        assets: this.stressStageAssets,
      });
    } else if (this.isQtStage() && this.phase !== 'title') {
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      const qt = drawQtStageBackground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        camFocusX: this.cameraFocusX,
        sawWarning: this.sawWarning,
        assets: this.qtStageAssets,
      });

      const opp = this.getActiveOpponent();
      const isBlissful = !this.activeMod && this.settings.songId === 'blissful-pico';
      const isObliterated = !this.activeMod && this.settings.songId === 'obliterated-erect';

      // Center spectator: QT Erect Dance cameo (Obliterated Erect breaks), otherwise GF for BF songs
      if (
        !isMenu &&
        isObliterated &&
        this.qtChars.qtDance &&
        this.phase === 'playing' &&
        this.songTimeMs > 18000 &&
        this.songTimeMs - this.lastOpponentSingMs > 1800
      ) {
        drawQtDanceAtlas(
          ctx,
          this.qtChars.qtDance,
          w * 0.50,
          qt.groundY - h * 0.01,
          qt.bfScale * 0.92,
          this.qtDanceTime,
          0.96
        );
      } else if (!isMenu && !this.isPicoPlayer() && this.gfMenuRenderer) {
        drawGfSprite(
          ctx,
          this.gfMenuRenderer,
          w * 0.50,
          qt.groundY - h * 0.02,
          qt.bfScale * 0.78,
          this.health < 0.4 ? 'Crying' : 'Idle',
          this.gfAnimTime,
          true
        );
      }

      const oppX = isMenu ? w * 0.56 : qt.kbX;
      const oppY = qt.groundY;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'opponent' || this.activeSpeaker === 'both')
          ? opp === 'qt'
            ? 'rgba(244, 114, 182, 0.30)'
            : 'rgba(244, 63, 94, 0.30)'
          : 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(oppX, oppY - 6, 128 * qt.kbScale, 20 * qt.kbScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (opp === 'kb') {
        if (
          !isMenu &&
          isObliterated &&
          this.phase === 'playing' &&
          this.songTimeMs < 9200 &&
          this.qtChars.kbIntro
        ) {
          drawKbIntroAtlas(
            ctx,
            this.qtChars.kbIntro,
            oppX,
            oppY + 18 * qt.kbScale,
            qt.kbScale,
            Math.max(0, this.songTimeMs / 1000)
          );
        } else if (this.qtChars.kbDuo) {
          drawKbDuoAtlas(
            ctx,
            this.qtChars.kbDuo,
            oppX,
            oppY + 6 * qt.kbScale,
            qt.kbScale,
            this.kbAnim,
            this.kbAnimTime,
            this.kbAnimLoop
          );
        } else {
          drawKbSprite(
            ctx,
            oppX,
            oppY,
            qt.kbScale,
            this.kbAnim,
            clockSec,
            this.beatBounce,
            this.sawWarning
          );
        }
      } else if (opp === 'qt') {
        if (this.qtDanceShowTimer > 0 && this.qtChars.qtDance) {
          drawQtDanceAtlas(
            ctx,
            this.qtChars.qtDance,
            oppX,
            oppY,
            qt.kbScale,
            this.qtDanceTime,
            1
          );
        } else if (this.qtChars.qtV2) {
          drawQtV2Atlas(
            ctx,
            this.qtChars.qtV2,
            oppX,
            oppY,
            qt.kbScale,
            this.qtAnim,
            this.qtAnimTime,
            this.qtAnimLoop
          );
        } else {
          drawKbSprite(
            ctx,
            oppX,
            oppY,
            qt.kbScale,
            'idle',
            clockSec,
            this.beatBounce,
            0
          );
        }
      } else if (opp === 'dad') {
        drawDadSprite(
          ctx,
          this.dadRenderer,
          oppX,
          oppY,
          qt.kbScale * 0.9,
          this.dadAnim,
          this.dadAnimTime,
          this.dadAnimLoop
        );
      } else if (opp === 'darnell') {
        drawDarnellSprite(
          ctx,
          this.darnellAtlas,
          this.darnellImg,
          this.darnellFrameCache,
          oppX,
          oppY,
          qt.kbScale * 0.95,
          this.darnellAnim,
          this.darnellAnimTime,
          this.darnellAnimLoop
        );
      } else if (opp === 'mom') {
        drawMomSprite(
          ctx,
          this.momAtlas,
          this.momImg,
          this.momFrameCache,
          oppX,
          oppY,
          qt.kbScale * 0.9,
          this.momAnim,
          this.momAnimTime,
          this.momAnimLoop
        );
      } else {
        this.drawPicoSprite(ctx, oppX, oppY, qt.bfScale * 0.95, true);
      }

      const playerX = isMenu ? w * 0.80 : qt.bfX;
      const playerY = qt.groundY + 4;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'player' || this.activeSpeaker === 'both')
          ? this.isPicoPlayer()
            ? 'rgba(74, 222, 128, 0.28)'
            : 'rgba(56, 189, 248, 0.28)'
          : 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(playerX, playerY - 6, 126 * qt.bfScale, 20 * qt.bfScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.isPicoPlayer()) {
        if (!isMenu && isBlissful && this.picoBlissfulAnim && this.qtChars.picoBlissful) {
          drawPicoBlissfulAtlas(
            ctx,
            this.qtChars.picoBlissful,
            playerX,
            playerY,
            qt.bfScale,
            this.picoBlissfulAnim,
            this.picoBlissfulTime,
            this.picoBlissfulLoop
          );
        } else {
          this.drawPicoSprite(ctx, playerX, playerY, qt.bfScale * 0.94, false);
        }
      } else {
        if (!isMenu && isObliterated && this.bfQtSpecialAnim && this.qtChars.bfSpecial) {
          drawBfQtSpecialAtlas(
            ctx,
            this.qtChars.bfSpecial,
            playerX,
            playerY,
            qt.bfScale,
            this.bfQtSpecialAnim,
            this.bfQtSpecialTime,
            this.bfQtSpecialLoop
          );
        } else {
          this.drawBoyfriendSprite(ctx, playerX, playerY, isMenu ? qt.bfScale * 1.05 : qt.bfScale);
        }
      }

      drawQtStageForeground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        camFocusX: this.cameraFocusX,
        assets: this.qtStageAssets,
      });
    } else if (this.isBlissfulStage() && this.phase !== 'title') {
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      const bs = drawBlissfulStageBackground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        camFocusX: this.cameraFocusX,
        assets: this.blissfulStageAssets,
      });

      const opp = this.getActiveOpponent();
      const isBlissfulSong = !this.activeMod && this.settings.songId === 'blissful-pico';

      // GF centered on speakers when playing as BF (blissful-erect); Pico Mix stays without Nene
      if (!isMenu && !this.isPicoPlayer() && this.gfMenuRenderer) {
        drawGfSprite(
          ctx,
          this.gfMenuRenderer,
          w * 0.50,
          bs.groundY - h * 0.02,
          bs.charScale * 0.76,
          this.health < 0.4 ? 'Crying' : 'Idle',
          this.gfAnimTime,
          true
        );
      }

      // Opponent (QT v2 by default on Blissful)
      const oppX = isMenu ? w * 0.56 : bs.qtX;
      const oppY = bs.groundY;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'opponent' || this.activeSpeaker === 'both')
          ? 'rgba(244, 114, 182, 0.34)'
          : 'rgba(20, 8, 36, 0.42)';
      ctx.beginPath();
      ctx.ellipse(oppX, oppY - 4, 114 * bs.charScale, 18 * bs.charScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (opp === 'qt') {
        if (this.qtDanceShowTimer > 0 && this.qtChars.qtDance) {
          drawQtDanceAtlas(
            ctx,
            this.qtChars.qtDance,
            oppX,
            oppY,
            bs.charScale,
            this.qtDanceTime,
            1
          );
        } else if (this.qtChars.qtV2) {
          drawQtV2Atlas(
            ctx,
            this.qtChars.qtV2,
            oppX,
            oppY,
            bs.charScale,
            this.qtAnim,
            this.qtAnimTime,
            this.qtAnimLoop
          );
        } else {
          drawKbSprite(ctx, oppX, oppY, bs.charScale, 'idle', clockSec, this.beatBounce, 0);
        }
      } else if (opp === 'kb' && this.qtChars.kbDuo) {
        drawKbDuoAtlas(ctx, this.qtChars.kbDuo, oppX, oppY, bs.charScale, this.kbAnim, this.kbAnimTime, this.kbAnimLoop);
      } else if (opp === 'dad') {
        drawDadSprite(ctx, this.dadRenderer, oppX, oppY, bs.charScale * 0.9, this.dadAnim, this.dadAnimTime, this.dadAnimLoop);
      } else if (opp === 'darnell') {
        drawDarnellSprite(ctx, this.darnellAtlas, this.darnellImg, this.darnellFrameCache, oppX, oppY, bs.charScale * 0.95, this.darnellAnim, this.darnellAnimTime, this.darnellAnimLoop);
      } else if (opp === 'mom') {
        drawMomSprite(ctx, this.momAtlas, this.momImg, this.momFrameCache, oppX, oppY, bs.charScale * 0.9, this.momAnim, this.momAnimTime, this.momAnimLoop);
      } else {
        this.drawPicoSprite(ctx, oppX, oppY, bs.charScale * 0.95, true);
      }

      // Player (Pico by default on Blissful)
      const playerX = isMenu ? w * 0.80 : bs.picoX;
      const playerY = bs.groundY + 4;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'player' || this.activeSpeaker === 'both')
          ? this.isPicoPlayer()
            ? 'rgba(74, 222, 128, 0.30)'
            : 'rgba(56, 189, 248, 0.30)'
          : 'rgba(20, 8, 36, 0.42)';
      ctx.beginPath();
      ctx.ellipse(playerX, playerY - 4, 114 * bs.charScale, 18 * bs.charScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.isPicoPlayer()) {
        if (!isMenu && isBlissfulSong && this.picoBlissfulAnim && this.qtChars.picoBlissful) {
          drawPicoBlissfulAtlas(
            ctx,
            this.qtChars.picoBlissful,
            playerX,
            playerY,
            bs.charScale,
            this.picoBlissfulAnim,
            this.picoBlissfulTime,
            this.picoBlissfulLoop
          );
        } else {
          this.drawPicoSprite(ctx, playerX, playerY, bs.charScale * 0.94, false);
        }
      } else {
        this.drawBoyfriendSprite(ctx, playerX, playerY, isMenu ? bs.charScale * 1.05 : bs.charScale);
      }

      drawBlissfulStageForeground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        camFocusX: this.cameraFocusX,
        assets: this.blissfulStageAssets,
      });
    } else if (this.isSpookyStage() && this.phase !== 'title') {
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      const sp = drawSpookyMansionBackground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        camFocusX: this.cameraFocusX,
        lightningAlpha: this.spookyLightningAlpha,
      });

      // GF Dark centered on stereo speakers behind Spooky Kids & BF Dark
      if (this.spookyChars.gfDark) {
        drawGfDarkAtlas(
          ctx,
          this.spookyChars.gfDark,
          sp.gfX,
          sp.gfY,
          sp.charScale,
          this.gfDarkAnim,
          this.gfDarkAnimTime,
          this.gfDarkAnimLoop
        );
      }

      const opp = this.getActiveOpponent();
      // Opponent shadow & character (Spooky Dark by default)
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'opponent' || this.activeSpeaker === 'both')
          ? 'rgba(251, 191, 36, 0.28)'
          : 'rgba(2, 4, 14, 0.55)';
      ctx.beginPath();
      ctx.ellipse(sp.oppX, sp.groundY - 4, 128 * sp.charScale, 20 * sp.charScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (opp === 'spooky-dark' && this.spookyChars.spookyAtlas && this.spookyChars.spookyImg) {
        drawSpookyDarkSprite(
          ctx,
          this.spookyChars.spookyAtlas,
          this.spookyChars.spookyImg,
          sp.oppX,
          sp.groundY,
          sp.charScale,
          this.spookyDarkAnim,
          this.spookyDarkAnimTime,
          this.spookyDarkAnimLoop
        );
      } else if (opp === 'dad') {
        drawDadSprite(ctx, this.dadRenderer, sp.oppX, sp.groundY, sp.charScale * 0.9, this.dadAnim, this.dadAnimTime, this.dadAnimLoop);
      } else if (opp === 'darnell') {
        drawDarnellSprite(ctx, this.darnellAtlas, this.darnellImg, this.darnellFrameCache, sp.oppX, sp.groundY, sp.charScale * 0.95, this.darnellAnim, this.darnellAnimTime, this.darnellAnimLoop);
      } else if (opp === 'mom') {
        drawMomSprite(ctx, this.momAtlas, this.momImg, this.momFrameCache, sp.oppX, sp.groundY, sp.charScale * 0.9, this.momAnim, this.momAnimTime, this.momAnimLoop);
      } else {
        this.drawPicoSprite(ctx, sp.oppX, sp.groundY, sp.charScale * 0.95, true);
      }

      // Player shadow & character (BF Dark by default)
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'player' || this.activeSpeaker === 'both')
          ? 'rgba(56, 189, 248, 0.28)'
          : 'rgba(2, 4, 14, 0.55)';
      ctx.beginPath();
      ctx.ellipse(sp.playerX, sp.groundY - 4, 114 * sp.charScale, 18 * sp.charScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.isPicoPlayer()) {
        this.drawPicoSprite(ctx, sp.playerX, sp.groundY, sp.charScale * 0.94, false);
      } else if (this.spookyChars.bfDark) {
        drawBfDarkAtlas(
          ctx,
          this.spookyChars.bfDark,
          sp.playerX,
          sp.groundY,
          sp.charScale,
          this.bfDarkAnim,
          this.bfDarkAnimTime,
          this.bfDarkAnimLoop
        );
      } else {
        this.drawBoyfriendSprite(ctx, sp.playerX, sp.groundY, sp.charScale);
      }

      drawSpookyMansionForeground(ctx, {
        width: w,
        height: h,
        lightningAlpha: this.spookyLightningAlpha,
        camFocusX: this.cameraFocusX,
      });
    } else if (this.isMainStageErect() && this.phase !== 'title') {
      // Main Stage Erect + real Daddy Dearest Animate atlas (LEFT) vs Boyfriend/Pico (RIGHT)
      const clockSec = this.titleClockMs * 0.001 + this.songTimeMs * 0.001;
      const ms = drawMainStageErectBackground(ctx, {
        width: w,
        height: h,
        clockSec,
        beatBounce: this.beatBounce,
        assets: this.mainStageErectAssets,
      });

      const opp = this.getActiveOpponent();
      if (!isMenu && !this.isPicoPlayer() && this.gfMenuRenderer) {
        drawGfSprite(
          ctx,
          this.gfMenuRenderer,
          w * 0.50,
          ms.groundY - h * 0.04,
          ms.bfScale * 0.78,
          this.health < 0.4 ? 'Crying' : 'Idle',
          this.gfAnimTime,
          true
        );
      }
      const oppX = isMenu ? w * 0.56 : ms.dadX;
      const oppY = ms.groundY;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'opponent' || this.activeSpeaker === 'both')
          ? 'rgba(168, 85, 247, 0.28)'
          : 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(oppX, oppY - 6, 132 * ms.dadScale, 20 * ms.dadScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (opp === 'darnell') {
        drawDarnellSprite(
          ctx,
          this.darnellAtlas,
          this.darnellImg,
          this.darnellFrameCache,
          oppX,
          oppY,
          ms.dadScale * 0.96,
          this.darnellAnim,
          this.darnellAnimTime,
          this.darnellAnimLoop
        );
      } else if (opp === 'mom') {
        drawMomSprite(
          ctx,
          this.momAtlas,
          this.momImg,
          this.momFrameCache,
          oppX,
          oppY,
          ms.dadScale * 0.92,
          this.momAnim,
          this.momAnimTime,
          this.momAnimLoop
        );
      } else if (opp === 'pico') {
        this.drawPicoSprite(ctx, oppX, oppY, ms.bfScale * 0.95, true);
      } else {
        drawDadSprite(
          ctx,
          this.dadRenderer,
          oppX,
          oppY,
          isMenu ? ms.dadScale * 0.96 : ms.dadScale,
          this.dadAnim,
          this.dadAnimTime,
          this.dadAnimLoop
        );
      }

      const playerX = isMenu ? w * 0.80 : ms.bfX;
      const playerY = ms.groundY + 4;
      ctx.fillStyle =
        !isMenu && (this.activeSpeaker === 'player' || this.activeSpeaker === 'both')
          ? 'rgba(56, 189, 248, 0.28)'
          : 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(playerX, playerY - 6, 126 * ms.bfScale, 20 * ms.bfScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.isPicoPlayer()) {
        this.drawPicoSprite(ctx, playerX, playerY, ms.bfScale * 0.94, false);
      } else {
        this.drawBoyfriendSprite(ctx, playerX, playerY, isMenu ? ms.bfScale * 1.05 : ms.bfScale);
      }

      drawMainStageErectForeground(ctx, {
        width: w,
        height: h,
        beatBounce: this.beatBounce,
        assets: this.mainStageErectAssets,
      });
    } else if (this.isMilfPico() && this.phase !== 'title') {
      // Sunset Limo Stage + real Mommy Mearest sprite (LEFT) vs unflipped Pico (RIGHT)
      const lm = getLimoStageMetrics(w, h, isMenu);
      const camX = this.cameraFocusX * 36;
      const camY = -this.beatBounce * 4;
      renderLimoStageBackground(
        ctx,
        w,
        h,
        camX,
        camY,
        this.beatBounce,
        this.limoImages,
        this.limoAtlases,
        this.limoState,
        isMenu
      );

      // Stand Mom & Pico solidly on the limo roof (matching slight car bob)
      const roofBob = Math.sin(this.limoState.elapsedSec * 18) * 1.4;
      const charY = lm.groundY - camY * 0.88 + roofBob;

      drawMomSprite(
        ctx,
        this.momAtlas,
        this.momImg,
        this.momFrameCache,
        isMenu ? w * 0.72 : lm.momX - camX * 0.88,
        charY,
        isMenu ? lm.momScale * 1.12 : lm.momScale,
        this.momAnim,
        this.momAnimTime,
        this.momAnimLoop
      );

      if (!isMenu) {
        if (!this.isPicoPlayer() && this.gfMenuRenderer) {
          drawGfSprite(
            ctx,
            this.gfMenuRenderer,
            w * 0.50 - camX * 0.88,
            charY - h * 0.02,
            lm.picoScale * 0.76,
            'Idle (Hair blowing)',
            this.gfAnimTime,
            true
          );
        }
        const picoX = lm.picoX - camX * 0.88;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
        ctx.beginPath();
        ctx.ellipse(picoX, charY - 2, 112 * lm.picoScale, 15 * lm.picoScale, 0, 0, Math.PI * 2);
        ctx.fill();
        this.drawPicoSprite(ctx, picoX, charY, lm.picoScale, false);
      }

      renderLimoStageForeground(ctx, w, h, camX, this.limoImages, this.limoState);
    } else {
      // Classic Blammed Erect Philly Rooftop Stage + Pico flipped (LEFT) vs BF (RIGHT)!
      const stageMetrics = drawPhillyStage(ctx, {
        width: w,
        height: h,
        clockSec: this.titleClockMs * 0.001 + this.songTimeMs * 0.001,
        beatBounce: this.beatBounce,
        lightIndex: this.lightIndex,
        lightAlpha: this.lightAlpha,
        flashingLights: this.settings.flashingLights,
        trainProgress: this.trainProgress,
        assets: this.stageAssets,
      });

      const groundY = stageMetrics.groundY;

      if (!isMenu) {
        if (!this.isPicoPlayer() && this.gfMenuRenderer) {
          drawGfSprite(
            ctx,
            this.gfMenuRenderer,
            w * 0.50,
            groundY - h * 0.02,
            charScaleBase * 0.76,
            this.health < 0.4 ? 'Crying' : 'Idle',
            this.gfAnimTime,
            true
          );
        }
        const picoAnchorX = w * 0.25;
        const picoAnchorY = groundY + 10;
        const picoScale = charScaleBase * 0.94;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
        ctx.beginPath();
        ctx.ellipse(picoAnchorX, picoAnchorY - 8, 122 * picoScale, 22 * picoScale, 0, 0, Math.PI * 2);
        ctx.fill();

        this.drawPicoSprite(ctx, picoAnchorX, picoAnchorY, picoScale, true);
      }

      const bfAnchorX = isMenu ? w * 0.72 : w * 0.75;
      const bfAnchorY = isMenu ? groundY + 14 : groundY + 10;
      const bfScale = isMenu ? charScaleBase * 1.16 : charScaleBase * 0.98;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.beginPath();
      ctx.ellipse(bfAnchorX, bfAnchorY - 8, 128 * bfScale, 24 * bfScale, 0, 0, Math.PI * 2);
      ctx.fill();

      this.drawBoyfriendSprite(ctx, bfAnchorX, bfAnchorY, bfScale);
    }

    ctx.restore();

    if (this.phase === 'playing' || this.phase === 'paused') {
      // Round 2 atmospheric edge glow during 2Hot (BF Mix)
      if (this.is2HotBfMix() && this.stormIntensity > 0.04) {
        const pulse = 0.72 + 0.28 * this.beatBounce;
        const rVig = ctx.createRadialGradient(
          w * 0.5,
          h * 0.5,
          Math.min(w, h) * 0.30,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.75
        );
        rVig.addColorStop(0, 'rgba(244, 63, 94, 0)');
        rVig.addColorStop(1, `rgba(234, 88, 12, ${(0.28 * this.stormIntensity * pulse).toFixed(3)})`);
        ctx.fillStyle = rVig;
        ctx.fillRect(0, 0, w, h);
      }

      // Dramatic Split-Screen accent slash during climax event
      if (this.splitScreenTimer > 0.01) {
        const sp = Math.min(1, this.splitScreenTimer / 0.6);
        ctx.save();
        ctx.strokeStyle = `rgba(250, 204, 21, ${(0.88 * sp).toFixed(3)})`;
        ctx.lineWidth = 6 * sp;
        ctx.beginPath();
        ctx.moveTo(w * 0.54, 0);
        ctx.lineTo(w * 0.46, h);
        ctx.stroke();
        ctx.restore();
      }

      // Smooth cinematic letterbox black bars (CinimaticNotes event)
      if (this.letterboxAmount > 0.01) {
        const barH = Math.round(h * 0.095 * this.letterboxAmount);
        ctx.fillStyle = '#090814';
        ctx.fillRect(0, 0, w, barH);
        ctx.fillRect(0, h - barH, w, barH);
      }

      this.renderStrumAndNotes(ctx, dt);

      // Beat-synced 3 - 2 - 1 - GO! countdown overlay during pre-roll
      if (this.countdownActive || this.countdownGoBannerMs > 0) {
        const label = this.countdownActive
          ? this.countdownLastTick === '3'
            ? '3'
            : this.countdownLastTick === '2'
            ? '2'
            : '1'
          : 'GO!';
        const color =
          label === 'GO!'
            ? '#4ade80'
            : label === '1'
            ? '#facc15'
            : label === '2'
            ? '#38bdf8'
            : '#f472b6';
        const alpha = this.countdownActive ? 1 : Math.min(1, this.countdownGoBannerMs / 240);
        const popScale = 1 + this.beatBounce * 0.24;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(w * 0.5, h * 0.44);
        ctx.scale(popScale, popScale);
        ctx.font = `900 ${Math.round(Math.min(w, h) * 0.16)}px "Bangers", "Space Grotesk", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 14;
        ctx.strokeStyle = '#090814';
        ctx.strokeText(label, 0, 0);
        ctx.fillStyle = color;
        ctx.fillText(label, 0, 0);
        ctx.restore();
      }

      // Synced bold comic-outlined lyrics for 2Hot (BF Mix)
      if (this.activeLyric) {
        ctx.save();
        const scalePop = 1 + this.lyricPop * 0.14;
        const fontSize = Math.max(20, Math.min(38, Math.round(w * 0.028)));
        ctx.translate(w * 0.5, h - (this.settings.scrollDirection === 'downscroll' ? 198 : 138));
        ctx.scale(scalePop, scalePop);
        ctx.font = `900 ${fontSize}px "Bangers", "Space Grotesk", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#090814';
        const txt = this.activeLyric.toUpperCase();
        ctx.strokeText(txt, 0, 0);
        ctx.fillStyle = this.stormIntensity > 0.45 ? '#fde047' : '#ffffff';
        ctx.fillText(txt, 0, 0);
        ctx.restore();
      }
    }

    if (this.camFlashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 252, 235, ${Math.min(0.85, this.camFlashAlpha).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (this.phase === 'playing' && this.settings.gameMode === '1p' && this.health < 0.56) {
      const danger = 1 - this.health / 0.56;
      const pulse = 0.65 + 0.35 * Math.sin(performance.now() * 0.012);
      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.32,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      vig.addColorStop(0, 'rgba(225, 29, 72, 0)');
      vig.addColorStop(1, `rgba(225, 29, 72, ${0.42 * danger * pulse})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  }

  private getCachedFrame(
    cache: Map<string, HTMLCanvasElement>,
    img: HTMLImageElement,
    x: number,
    y: number,
    width: number,
    height: number
  ): HTMLCanvasElement {
    const key = `${x},${y},${width},${height}`;
    let cached = cache.get(key);
    if (!cached) {
      cached = document.createElement('canvas');
      cached.width = Math.max(1, Math.round(width));
      cached.height = Math.max(1, Math.round(height));
      const cctx = cached.getContext('2d');
      if (cctx) {
        cctx.drawImage(img, x, y, width, height, 0, 0, cached.width, cached.height);
      }
      cache.set(key, cached);
    }
    return cached;
  }

  private drawBoyfriendSprite(
    ctx: CanvasRenderingContext2D,
    anchorX: number,
    anchorY: number,
    scale: number
  ): void {
    if (!this.bfAtlas || !this.bfImg || !this.bfImg.complete || this.bfImg.naturalWidth === 0) {
      return;
    }
    const frames = getBfFrames(this.bfAtlas, this.bfAnim);
    if (frames.length === 0) return;

    const frameIdx = this.getFrameIndex(frames.length, this.bfAnimTime, this.bfAnimLoop);
    const frame = frames[frameIdx];
    const offset = BF_ANIM_OFFSETS[this.bfAnim] ?? { x: 0, y: 0 };
    const rect = getSparrowDrawRect(frame, anchorX, anchorY, scale, offset.x, offset.y);
    const cached = this.getCachedFrame(
      this.bfFrameCache,
      this.bfImg,
      frame.x,
      frame.y,
      frame.width,
      frame.height
    );

    ctx.drawImage(cached, rect.dx, rect.dy, rect.dw, rect.dh);
  }

  private drawPicoSprite(
    ctx: CanvasRenderingContext2D,
    anchorX: number,
    anchorY: number,
    scale: number,
    flipped = true
  ): void {
    if (!this.picoAtlas || !this.picoImg || !this.picoImg.complete || this.picoImg.naturalWidth === 0) {
      drawPicoFallback(ctx, anchorX, anchorY, scale, this.picoAnim, this.picoAnimTime, flipped);
      return;
    }
    const { frames, resolvedAnim } = getPicoResolvedFrames(this.picoAtlas, this.picoAnim);
    if (frames.length === 0) {
      drawPicoFallback(ctx, anchorX, anchorY, scale, this.picoAnim, this.picoAnimTime, flipped);
      return;
    }

    const frameIdx = this.getFrameIndex(frames.length, this.picoAnimTime, this.picoAnimLoop);
    const frame = frames[frameIdx];
    const offset = PICO_ANIM_OFFSETS[resolvedAnim] ?? { x: 0, y: 0 };
    const rect = getSparrowDrawRect(frame, anchorX, anchorY, scale, offset.x, offset.y);
    const cached = this.getCachedFrame(
      this.picoFrameCache,
      this.picoImg,
      frame.x,
      frame.y,
      frame.width,
      frame.height
    );

    if (flipped) {
      ctx.save();
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
      ctx.drawImage(cached, rect.dx, rect.dy, rect.dw, rect.dh);
      ctx.restore();
    } else {
      ctx.drawImage(cached, rect.dx, rect.dy, rect.dw, rect.dh);
    }
  }

  private renderStrumAndNotes(ctx: CanvasRenderingContext2D, dt: number): void {
    const layout = this.getStrumLayout();
    const isDown = this.settings.scrollDirection === 'downscroll';
    const chartTimeMs = this.songTimeMs + this.settings.noteOffsetMs;
    const scrollPxPerMs = computeEffectiveScrollPxPerMs(
      this.chart?.scrollSpeed ?? 2.5,
      this.settings.scrollSpeedMultiplier,
      layout.noteSize
    );

    const timeToY = (tMs: number) => {
      const deltaMs = tMs - chartTimeMs;
      return isDown
        ? layout.receptorY - deltaMs * scrollPxPerMs
        : layout.receptorY + deltaMs * scrollPxPerMs;
    };

    // Authentic FNF look: clean open stage directly behind arrows (sserafim_notes.lua hides opponent strums on SPAGHETTI)
    const showOpponent =
      !this.isAnySpaghettiSong() && (layout.is2p || (!layout.isNarrow && !layout.isMiddle));

    // Subtle keycap labels directly above/below receptors in 2P mode so both players immediately see WASD vs Arrows
    if (layout.is2p) {
      const labelY = isDown ? layout.receptorY + layout.noteSize * 0.72 : layout.receptorY - layout.noteSize * 0.7;
      ctx.save();
      ctx.font = `800 ${layout.isNarrow ? 11 : 13}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#090814';
      const p1Labels = ['A', 'S', 'W', 'D'];
      const p2Labels = ['←', '↓', '↑', '→'];
      for (let lane = 0; lane < 4; lane++) {
        const x1 = layout.oppX + (lane - 1.5) * layout.spacing;
        ctx.strokeText(p1Labels[lane], x1, labelY);
        ctx.fillStyle = '#86efac';
        ctx.fillText(p1Labels[lane], x1, labelY);

        const x2 = layout.playerX + (lane - 1.5) * layout.spacing;
        ctx.strokeText(p2Labels[lane], x2, labelY);
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(p2Labels[lane], x2, labelY);
      }
      ctx.restore();
    }

    // 1. Receptors
    if (showOpponent) {
      for (let lane = 0; lane < 4; lane++) {
        const lx = layout.oppX + (lane - 1.5) * layout.spacing;
        let mode: 'receptor' | 'receptorPressed' | 'receptorConfirm' = 'receptor';
        if (this.p1.receptorConfirm[lane] > 0.15) {
          mode = 'receptorConfirm';
        } else if (layout.is2p && this.p1.heldLanes[lane]) {
          mode = 'receptorPressed';
        }
        drawArrowShape(
          ctx,
          lx,
          layout.receptorY,
          layout.noteSize,
          lane as LaneIndex,
          mode,
          layout.is2p ? 1 : 0.88,
          this.noteAtlas
        );
      }
    }

    for (let lane = 0; lane < 4; lane++) {
      const lx = layout.playerX + (lane - 1.5) * layout.spacing;
      let mode: 'receptor' | 'receptorPressed' | 'receptorConfirm' = 'receptor';
      if (this.p2.receptorConfirm[lane] > 0.15) {
        mode = 'receptorConfirm';
      } else if (this.p2.heldLanes[lane]) {
        mode = 'receptorPressed';
      }
      drawArrowShape(
        ctx,
        lx,
        layout.receptorY,
        layout.noteSize,
        lane as LaneIndex,
        mode,
        1,
        this.noteAtlas
      );
    }

    // 2. Sustain Hold Tails + Note Heads
    if (this.chart) {
      const visibleAheadMs = (this.viewH + 140) / scrollPxPerMs;
      const visibleBehindMs = 350;

      for (let i = 0; i < this.chart.notes.length; i++) {
        const n = this.chart.notes[i];
        if (n.side === 'opponent' && !showOpponent) continue;
        if (n.t > chartTimeMs + visibleAheadMs) break;
        if (n.t + n.l < chartTimeMs - visibleBehindMs) continue;

        const baseX = n.side === 'player' ? layout.playerX : layout.oppX;
        const lx = baseX + (n.d - 1.5) * layout.spacing;
        const headY = timeToY(n.t);

        if (n.l > 0 && !n.holdCompleted) {
          const tailY = timeToY(n.t + n.l);
          const clippedHeadY =
            (n.side === 'player' && n.holding) ||
            (n.side === 'opponent' && (layout.is2p ? n.holding : n.hit))
              ? layout.receptorY
              : headY;

          const tailAlpha =
            n.holdBroken || n.missed
              ? 0.3
              : n.side === 'opponent' && !layout.is2p
              ? 0.65
              : 0.88;

          const pastTail = isDown ? tailY >= clippedHeadY : tailY <= clippedHeadY;
          if (!pastTail) {
            drawSustainTail(ctx, lx, clippedHeadY, tailY, layout.noteSize, n.d, isDown, tailAlpha);
          }
        }

        if (!n.hit) {
          const alpha = n.missed ? 0.38 : n.side === 'opponent' && !layout.is2p ? 0.82 : 1.0;
          if (n.kind === 'weekend-1-firegun' || n.kind === 'weekend-1-cockgun') {
            ctx.save();
            ctx.globalAlpha = alpha * 0.92;
            ctx.strokeStyle = n.kind === 'weekend-1-firegun' ? '#fb923c' : '#38bdf8';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(lx, headY, layout.noteSize * 0.56, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          drawArrowShape(ctx, lx, headY, layout.noteSize, n.d, 'note', alpha, this.noteAtlas);
        }
      }
    }

    // 3. Pooled splash particles
    this.particles.updateAndDraw(ctx, this.phase === 'paused' ? 0 : dt);

    // 4. Judgment + Combo Popups
    const popupY = isDown ? this.viewH * 0.44 : this.viewH * 0.34;
    if (layout.is2p) {
      drawRatingPopup(ctx, this.p1.ratingPopup, layout.oppX, popupY);
      drawRatingPopup(ctx, this.p2.ratingPopup, layout.playerX, popupY);
    } else {
      drawRatingPopup(ctx, this.p2.ratingPopup, this.viewW * 0.5, popupY);
    }
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) window.cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('pointerdown', this.handleFirstGesture);
    window.removeEventListener('blur', this.clearHeldInputs);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.bfFrameCache.clear();
    this.picoFrameCache.clear();
    this.picoShootingCache.clear();
    this.picoIntroCache.clear();
    this.darnellFrameCache.clear();
    this.momFrameCache.clear();
    this.dadRenderer?.dispose();
    this.picoBlazinRenderer?.dispose();
    this.darnellBlazinRenderer?.dispose();
    this.picoDeathRenderer?.dispose();
    this.picoNeneRenderer?.dispose();
    this.picoNeneDeathRenderer?.dispose();
    this.tankmanAtlases.basic?.dispose();
    this.tankmanAtlases.bloody?.dispose();
    this.tankmanAtlases.week7?.dispose();
    this.tankmanAtlases.ending?.dispose();
    this.gfMenuRenderer?.dispose();
    disposeSpaghettiBundle(this.spaghettiBundle);
    disposeGarcelloBundle(this.garcelloBundle);
    disposeQtCharacterBundle(this.qtChars);
    disposeSpookyCharacterBundle(this.spookyChars);
    this.limoState.clearCache();
    clearStageCaches();
    clearPhillyStreetsCaches();
    clearMainStageErectCaches();
    this.audio.dispose();
  }
}
