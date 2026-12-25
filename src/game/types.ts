export type SongId =
  | 'blammed'
  | 'blammed-erect'
  | 'dadbattle'
  | 'dadbattle-erect'
  | 'darnell'
  | 'lit-up-bf'
  | 'lit-up-erect'
  | '2hot'
  | 'darnell-erect'
  | '2hot-bf-mix'
  | 'milf-pico'
  | 'stress-pico'
  | 'blazin'
  | 'obliterated-erect'
  | 'blissful-pico'
  | 'blissful-erect'
  | 'spookez-erect'
  | 'guns'
  | 'stress-bf'
  | 'spaghetti'
  | 'spaghetti-pico'
  | 'nerves-pico';

export type AlbumId =
  | 'volume1'
  | 'volume2'
  | 'volume3'
  | 'volume4'
  | 'expansion1'
  | 'expansion2'
  | 'spaghetti'
  | 'qt-vol2';

export type WeekId = 'weekend-1';

export type CursorSkin = 'fnf' | 'kevin' | 'michael';

export type GamePhase =
  | 'title'
  | 'weekSelect'
  | 'songSelect'
  | 'charSelect'
  | 'cutscene'
  | 'picoIntro'
  | 'tankmanEnding'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'death'
  | 'victory';

export type DeathSubPhase = 'dies' | 'loop' | 'confirm';

export type Difficulty = 'easy' | 'normal' | 'hard' | 'erect' | 'nightmare';

export type ScrollDirection = 'upscroll' | 'downscroll';

export type LaneIndex = 0 | 1 | 2 | 3; // 0: Left, 1: Down, 2: Up, 3: Right

export type Judgment = 'sick' | 'good' | 'bad' | 'shit' | 'miss';

export type RankGrade = 'S+' | 'S' | 'A' | 'B' | 'C' | 'D' | 'F';

export interface AtlasFrame {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  frameX: number;
  frameY: number;
  frameWidth: number;
  frameHeight: number;
  rotated?: boolean;
}

export interface SpriteAtlas {
  imagePath: string;
  animations: Record<string, AtlasFrame[]>;
}

export type BfAnimName =
  | 'idle'
  | 'idleShaking'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT'
  | 'missLEFT'
  | 'missDOWN'
  | 'missUP'
  | 'missRIGHT'
  | 'hey'
  | 'hit'
  | 'preAttack'
  | 'attack'
  | 'dodge'
  | 'dies'
  | 'deadLoop'
  | 'deadConfirm';

export interface RawChartNote {
  t: number; // timestamp ms
  d: number; // 0..3 player, 4..7 opponent
  l?: number; // hold/sustain duration ms
  k?: string; // optional note kind (e.g. weekend-1-lightcan)
}

export interface RawChartEvent {
  t: number;
  e: string;
  v: Record<string, string | number>;
}

export interface RawChartJson {
  version: string;
  scrollSpeed: Record<string, number>;
  events: RawChartEvent[];
  notes: Record<string, RawChartNote[]>;
  generatedBy?: string;
}

export interface GameplayNote {
  id: number;
  t: number;
  d: LaneIndex;
  side: 'player' | 'opponent';
  l: number;
  kind?: string;
  hit: boolean;
  missed: boolean;
  holding: boolean;
  holdCompleted: boolean;
  holdProgressMs: number;
  holdBroken: boolean;
}

export interface ParsedChart {
  difficulty: Difficulty;
  scrollSpeed: number;
  bpm: number;
  beatMs: number;
  events: RawChartEvent[];
  notes: GameplayNote[];
  playerNoteCount: number;
  opponentNoteCount: number;
  lastNoteTimeMs: number;
}

export interface RatingCounts {
  sick: number;
  good: number;
  bad: number;
  shit: number;
  miss: number;
}

export type StageId =
  | 'philly-rooftop'
  | 'philly-streets'
  | 'limo'
  | 'philly-blazin'
  | 'main-stage-erect'
  | 'tankman-battlefield-erect'
  | 'qt-stage'
  | 'blissful-stage'
  | 'spooky-mansion-erect'
  | 'tankman-battlefield'
  | 'spaghetti-truck'
  | 'garcello-alley';

export type PlayableCharFilter = 'bf' | 'pico';
export type PlayerCharId = 'bf' | 'bf-holding-gf' | 'pico' | 'pico-holding-nene';
export type OpponentCharId =
  | 'pico'
  | 'darnell'
  | 'mom'
  | 'dad'
  | 'tankman'
  | 'kb'
  | 'qt'
  | 'spooky-dark'
  | 'garcello';

export type AudioTrackId =
  | 'instBlammed'
  | 'picoBlammed'
  | 'bfBlammed'
  | 'instErect'
  | 'picoErect'
  | 'bfErect'
  | 'pico'
  | 'instDadBattle'
  | 'dadBattleVoices'
  | 'bfDadBattle'
  | 'instDadBattleErect'
  | 'dadBattleErect'
  | 'bfDadBattleErect'
  | 'instDarnell'
  | 'darnellVoices'
  | 'picoDarnell'
  | 'instLitUpBf'
  | 'darnellLitUpBf'
  | 'bfLitUpBf'
  | 'instLitUpErect'
  | 'darnellLitUpErect'
  | 'picoLitUpErect'
  | 'inst2hot'
  | 'instDarnellErect'
  | 'darnellErect'
  | 'picoErectDarnell'
  | 'inst2hotBfMix'
  | 'instMilfPico'
  | 'instStressPico'
  | 'tankmanStressPico'
  | 'picoStressPico'
  | 'instBlazin'
  | 'instObliteratedErect'
  | 'bfObliteratedErect'
  | 'kbObliteratedErect'
  | 'instBlissfulPico'
  | 'qtBlissfulPico'
  | 'picoBlissfulPico'
  | 'instBlissfulErect'
  | 'qtBlissfulErect'
  | 'bfBlissfulErect'
  | 'instSpookezErect'
  | 'spookyDarkErect'
  | 'bfDarkErect'
  | 'instGuns'
  | 'tankmanGuns'
  | 'bfGuns'
  | 'instStressBf'
  | 'tankmanStressBf'
  | 'bfStressBf'
  | 'instSpaghetti'
  | 'instSpaghettiPico'
  | 'voicesSpaghettiPico'
  | 'darnell2hot'
  | 'pico2hot'
  | 'instNervesPico'
  | 'garcelloNervesPico'
  | 'picoNervesPico';

export interface TrackVolumes {
  instBlammed: number;
  picoBlammed: number;
  bfBlammed: number;
  instErect: number;
  picoErect: number;
  bfErect: number;
  pico: number;
  instDadBattle: number;
  dadBattleVoices: number;
  bfDadBattle: number;
  instDadBattleErect: number;
  dadBattleErect: number;
  bfDadBattleErect: number;
  instDarnell: number;
  darnellVoices: number;
  picoDarnell: number;
  instLitUpBf: number;
  darnellLitUpBf: number;
  bfLitUpBf: number;
  instLitUpErect: number;
  darnellLitUpErect: number;
  picoLitUpErect: number;
  inst2hot: number;
  instDarnellErect: number;
  darnellErect: number;
  picoErectDarnell: number;
  inst2hotBfMix: number;
  instMilfPico: number;
  instStressPico: number;
  tankmanStressPico: number;
  picoStressPico: number;
  instBlazin: number;
  instObliteratedErect: number;
  bfObliteratedErect: number;
  kbObliteratedErect: number;
  instBlissfulPico: number;
  qtBlissfulPico: number;
  picoBlissfulPico: number;
  instBlissfulErect: number;
  qtBlissfulErect: number;
  bfBlissfulErect: number;
  instSpookezErect: number;
  spookyDarkErect: number;
  bfDarkErect: number;
  instGuns: number;
  tankmanGuns: number;
  bfGuns: number;
  instStressBf: number;
  tankmanStressBf: number;
  bfStressBf: number;
  instSpaghetti: number;
  instSpaghettiPico: number;
  voicesSpaghettiPico: number;
  darnell2hot: number;
  pico2hot: number;
  instNervesPico: number;
  garcelloNervesPico: number;
  picoNervesPico: number;
}

export type GameMode = '1p' | '2p';

export type PicoAnimName =
  | 'idle'
  | 'idleShaking'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT'
  | 'missLEFT'
  | 'missDOWN'
  | 'missUP'
  | 'missRIGHT'
  | 'hey'
  | 'dodge'
  | 'reload'
  | 'hitSprayCan'
  | 'shoot1'
  | 'shoot2';

export type DarnellAnimName =
  | 'idle'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT'
  | 'flameLEFT'
  | 'flameDOWN'
  | 'flameUP'
  | 'flameRIGHT'
  | 'missLEFT'
  | 'missDOWN'
  | 'missUP'
  | 'missRIGHT'
  | 'hey'
  | 'laugh'
  | 'pissed'
  | 'lightCan'
  | 'kickCan'
  | 'kneeCan';

export type MomAnimName =
  | 'idle'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT'
  | 'missLEFT'
  | 'missDOWN'
  | 'missUP'
  | 'missRIGHT'
  | 'hey';

export type DadAnimName =
  | 'idle'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT';

export type PicoNeneAnimName =
  | 'idle'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT'
  | 'missLEFT'
  | 'missDOWN'
  | 'missUP'
  | 'missRIGHT'
  | 'neneKnife'
  | 'laughStart'
  | 'laughLoop';

export type TankmanAnimName =
  | 'idle'
  | 'singLEFT'
  | 'singDOWN'
  | 'singUP'
  | 'singRIGHT'
  | 'redheads'
  | 'prettyGoodBloody'
  | 'ugh'
  | 'prettyGood'
  | 'argh'
  | 'laugh'
  | 'beatIt';

export interface ActiveModHudSummary {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  stage: StageId;
  playerChar: PlayerCharId;
  opponentChar: OpponentCharId;
}

export interface PlayerStats {
  score: number;
  combo: number;
  maxCombo: number;
  misses: number;
  accuracy: number;
  rank: RankGrade;
  ratings: RatingCounts;
  lastJudgment: Judgment | null;
}

export interface LoadProgress {
  loaded: number;
  total: number;
  label: string;
}

export interface GameSettings {
  songId: SongId;
  gameMode: GameMode;
  difficulty: Difficulty;
  scrollDirection: ScrollDirection;
  scrollSpeedMultiplier: number; // 0.75 .. 1.75
  noteOffsetMs: number; // -150 .. 150
  ghostTapping: boolean;
  botplay: boolean;
  noFail: boolean;
  cameraZoomEnabled: boolean;
  flashingLights: boolean;
  hitsounds: boolean;
  middleScroll: boolean;
  flipIcons: boolean;
  cursorSkin: CursorSkin;
  muted: boolean;
  trackVolumes: TrackVolumes;
}

export interface CutsceneState {
  videoUrl: string;
  title: string;
  subtitle: string;
}

export interface HudSnapshot extends GameSettings {
  phase: GamePhase;
  deathSubPhase: DeathSubPhase;
  activeWeekId: WeekId | null;
  activeWeekStep: number;
  activeCutscene: CutsceneState | null;
  activeMod: ActiveModHudSummary | null;
  weekCompleted: boolean;
  score: number;
  bestScore: number;
  isNewHighScore: boolean;
  songRanks: Partial<Record<SongId, RankGrade>>;
  combo: number;
  maxCombo: number;
  misses: number;
  health: number; // 0..2 (1.0 = 50%)
  accuracy: number; // 0..100
  rank: RankGrade;
  ratings: RatingCounts;
  p1: PlayerStats; // Opponent side (left, WASD in 2P)
  p2: PlayerStats; // Player side (right, Arrows in 2P)
  songTimeMs: number;
  songDurationMs: number;
  lastJudgment: Judgment | null;
  bfAnim: BfAnimName;
  picoAnim: PicoAnimName;
  playableChar: PlayableCharFilter;
  tankmanBloody: boolean;
  endingSubtitle: string;
  loadProgress: LoadProgress;
  loadError: string | null;
}


