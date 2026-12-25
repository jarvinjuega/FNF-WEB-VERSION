import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BF_ANIM_PREFIXES,
  DARNELL_ANIM_PREFIXES,
  MOM_ANIM_PREFIXES,
  PICO_ANIM_PREFIXES,
  getBfFrames,
  getDarnellFrames,
  getMomFrames,
  getPicoFrames,
  getPicoIntroFrames,
  getPicoShootingFrames,
  getSparrowDrawRect,
  parseSparrowXml,
} from './sparrowParser';
import {
  parseAnimateAtlas,
  parseJsonWithBom,
  type RawBtaAnimationJson,
  type RawSpritemapJson,
} from './animateAtlas';
import {
  DARNELL_ERECT_BPM,
  MILF_PICO_BPM,
  TWO_HOT_BPM,
  type PsychChartJson,
  type PsychEventsJson,
  evaluateCameraEvents,
  evaluateCinematicEvents,
  parseChartJson,
  parsePsychEvents,
  songTimeToBeat,
} from './chartParser';
import {
  SONG_LIST,
  WEEKS,
  getSongConfig,
  getSongsForPlayableChar,
  normalizeDifficultyForSong,
} from './songs';
import { QT_STAGE_IMAGE_URLS, QT_STAGE_XML_URLS } from './qtStageRenderer';
import { BLISSFUL_STAGE_IMAGE_URLS, BLISSFUL_STAGE_XML_URLS } from './blissfulStageRenderer';
import {
  BF_HOLDING_GF_PREFIXES,
  GF_TANKMEN_PREFIXES,
  TANK7_IMAGE_URLS,
  TANK7_XML_URLS,
} from './tank7StageRenderer';
import {
  PICO_ALL_IN_ONE_URLS,
  SPAGHETTI_CHAR_SPARROW_URLS,
  SPAGHETTI_STAGE_IMAGE_URLS,
  createInitialSpaghettiAnimState,
  stepSpaghettiAnimState,
} from './spaghettiStageRenderer';
import {
  GARCELLO_CHAR_SPARROW_URLS,
  GARCELLO_STAGE_IMAGE_URLS,
  createInitialGarcelloAnimState,
  triggerGarcelloSing,
  triggerNervesEvent,
  triggerNervesPicoSing,
} from './garcelloStageRenderer';
import {
  BF_OBLITERATED_ATLAS_URLS,
  KB_DUO_ATLAS_URLS,
  KB_ERECT_INTRO_ATLAS_URLS,
  NENE_BLISSFUL_ATLAS_URLS,
  PICO_BLISSFUL_ATLAS_URLS,
  QT_DANCE_ATLAS_URLS,
  QT_V2_ATLAS_URLS,
} from './qtCharacters';
import {
  RESULTS_BF_ATLASES,
  RESULTS_BF_GREAT_GF_ATLAS,
  RESULTS_BF_HEARTS_ATLAS,
  RESULTS_CLEAR_LEFT_PNG_URL,
  RESULTS_CLEAR_LEFT_XML_URL,
  RESULTS_CLEAR_RIGHT_PNG_URL,
  RESULTS_CLEAR_RIGHT_XML_URL,
  RESULTS_CLEAR_TEXT_URL,
  RESULTS_DIFF_URLS,
  RESULTS_HEADER_PNG_URL,
  RESULTS_HEADER_XML_URL,
  RESULTS_HIGHSCORE_PNG_URL,
  RESULTS_HIGHSCORE_XML_URL,
  RESULTS_PICO_ATLASES,
  RESULTS_RANK_SCROLL_URLS,
  RESULTS_RANK_TEXT_URLS,
  RESULTS_RATINGS_POPIN_PNG_URL,
  RESULTS_RATINGS_POPIN_XML_URL,
  RESULTS_SCORE_DIGITS_PNG_URL,
  RESULTS_SCORE_DIGITS_XML_URL,
  RESULTS_SCORE_POPIN_PNG_URL,
  RESULTS_SCORE_POPIN_XML_URL,
  RESULTS_SOUND_SYSTEM_PNG_URL,
  RESULTS_SOUND_SYSTEM_XML_URL,
  RESULTS_TALLIE_NUM_PNG_URL,
  RESULTS_TALLIE_NUM_XML_URL,
  RESULTS_TOP_BAR_URL,
  getResultsRankKey,
} from './resultsAssets';
import {
  FREEPLAY_ALBUMS,
  FREEPLAY_CAPSULE_BF,
  FREEPLAY_CAPSULE_PICO,
  FREEPLAY_DJ_BF_ASSETS,
  FREEPLAY_DJ_PICO_ASSETS,
  GF_MENU_ASSETS,
  NENE_ASSETS,
  parseSimpleSparrowMap,
} from './freeplayAssets';
import { getActiveSrtText, parseSrt } from './srtParser';
import { PICO_NENE_LABEL_MAP } from './picoNeneRenderer';
import {
  BF_DARK_ATLAS_URLS,
  BF_FAKE_DEATH_ATLAS_URLS,
  GF_DARK_ATLAS_URLS,
  SPOOKY_DARK_PREFIXES,
  SPOOKY_DARK_SPARROW_URLS,
  getSpookyDarkFrames,
  normalizeStandardAnimateJson,
  type RawStandardAnimateJson,
  type SpookyDarkAnimName,
} from './spookyCharacters';
import {
  JUDGMENT_HEALTH_DELTA,
  MAX_HEALTH,
  START_HEALTH,
  applyHealthDelta,
  calculateAccuracy,
  calculateRank,
  collectMissedNotes,
  collectMissedPlayerNotes,
  computeEffectiveScrollPxPerMs,
  determineTwoPlayerWinner,
  findBestNoteHit,
  formatSongTime,
  getBpmDifficultyTier,
  isPlayerDead,
  judgeTimingOffset,
  laneToPicoMissAnim,
  laneToPicoSingAnim,
  stepPlayerHolds,
  stepSideHolds,
} from './rules';
import type { BfAnimName, DarnellAnimName, MomAnimName, PicoAnimName, RawChartJson } from './types';

test('sparrowParser reads all 18 animations from real BOYFRIEND XML', () => {
  const xmlPath = path.resolve(process.cwd(), 'public/assets/aistudio/BOYFRIEND_500af873.xml');
  const xmlText = fs.readFileSync(xmlPath, 'utf8');
  const atlas = parseSparrowXml(xmlText);

  assert.equal(atlas.imagePath, 'BOYFRIEND.png');
  const expectedCounts: Record<BfAnimName, number> = {
    idle: 14,
    idleShaking: 4,
    singLEFT: 15,
    singDOWN: 30,
    singUP: 15,
    singRIGHT: 62,
    missLEFT: 34,
    missDOWN: 29,
    missUP: 24,
    missRIGHT: 46,
    hey: 26,
    hit: 19,
    preAttack: 30,
    attack: 7,
    dodge: 15,
    dies: 58,
    deadLoop: 34,
    deadConfirm: 34,
  };

  for (const [anim, expectedCount] of Object.entries(expectedCounts) as Array<[BfAnimName, number]>) {
    const frames = getBfFrames(atlas, anim);
    assert.equal(
      frames.length,
      expectedCount,
      `Animation "${anim}" (${BF_ANIM_PREFIXES[anim]}) frame count mismatch`
    );
    // Ensure ordered frame indices 0..N-1
    for (let i = 0; i < frames.length; i++) {
      assert.ok(frames[i].width > 0 && frames[i].height > 0);
      assert.ok(frames[i].name.endsWith(String(i).padStart(4, '0')));
    }
  }
});

test('getSparrowDrawRect keeps feet bottom-aligned for BF idle and Dead confirm frames', () => {
  const idleFrame = {
    name: 'BF idle dance0000',
    x: 0,
    y: 2344,
    width: 406,
    height: 392,
    frameX: -1,
    frameY: -20,
    frameWidth: 411,
    frameHeight: 412,
  };
  const rectIdle = getSparrowDrawRect(idleFrame, 500, 600, 1);
  // Bottom of trimmed sprite should match anchorY (600) because (-(-20) + 392) == 412 == frameHeight
  assert.equal(rectIdle.dy + rectIdle.dh, 600);

  const confirmFrame0 = {
    name: 'BF Dead confirm0000',
    x: 2694,
    y: 0,
    width: 439,
    height: 435,
    frameX: 0,
    frameY: -64,
    frameWidth: 439,
    frameHeight: 499,
  };
  const rectConfirm = getSparrowDrawRect(confirmFrame0, 500, 600, 1);
  // Bottom edge matches 600 (64 + 435 == 499)
  assert.equal(rectConfirm.dy + rectConfirm.dh, 600);
});

test('chartParser loads real blammed-chart-erect JSON accurately', () => {
  const chartPath = path.resolve(process.cwd(), 'public/assets/aistudio/blammed-chart-erect_8879573a.json');
  const raw = JSON.parse(fs.readFileSync(chartPath, 'utf8')) as RawChartJson;

  const erect = parseChartJson(raw, 'erect');
  assert.equal(erect.notes.length, 575);
  assert.equal(erect.bpm, 170);
  assert.equal(erect.scrollSpeed, 2.5);
  assert.equal(erect.playerNoteCount + erect.opponentNoteCount, 575);
  assert.ok(erect.playerNoteCount > 200);
  assert.ok(erect.opponentNoteCount > 200);

  // First note at 11470.59ms belongs to Pico (opponent)
  assert.equal(erect.notes[0].side, 'opponent');
  assert.ok(Math.abs(erect.notes[0].t - 11470.5882) < 1);

  // Camera starts on Pico (char 1) and focuses BF (char 0) at ~2823.5ms
  const cam0 = evaluateCameraEvents(erect.events, 0);
  assert.equal(cam0.focusChar, 'pico');
  const camBf = evaluateCameraEvents(erect.events, 3000);
  assert.equal(camBf.focusChar, 'bf');

  // At 170 BPM, 16941.176ms is beat 48
  assert.ok(Math.abs(songTimeToBeat(16941.17647) - 48) < 0.01);

  const nightmare = parseChartJson(raw, 'nightmare');
  assert.equal(nightmare.notes.length, 649);
  assert.equal(nightmare.scrollSpeed, 2.6);
});

test('rhythm rules judge offsets, compute accuracy/rank, and allow death at 0 HP', () => {
  assert.equal(judgeTimingOffset(12), 'sick');
  assert.equal(judgeTimingOffset(70), 'good');
  assert.equal(judgeTimingOffset(120), 'bad');
  assert.equal(judgeTimingOffset(155), 'shit');
  assert.equal(judgeTimingOffset(210), null);

  // Health reaches exactly 0 with no hidden floor
  let hp = START_HEALTH;
  for (let i = 0; i < 12; i++) {
    hp = applyHealthDelta(hp, JUDGMENT_HEALTH_DELTA.miss);
  }
  assert.equal(hp, 0);
  assert.equal(isPlayerDead(hp), true);

  // Health clamps cleanly at MAX_HEALTH
  assert.equal(applyHealthDelta(MAX_HEALTH, 0.5), MAX_HEALTH);

  const perfectAcc = calculateAccuracy({ sick: 50, good: 0, bad: 0, shit: 0, miss: 0 });
  assert.equal(perfectAcc, 100);
  assert.equal(calculateRank(perfectAcc, 0), 'S+');

  const mixedAcc = calculateAccuracy({ sick: 10, good: 5, bad: 2, shit: 1, miss: 2 });
  assert.ok(mixedAcc > 70 && mixedAcc < 80);

  assert.equal(formatSongTime(107294), '1:47');
});

test('findBestNoteHit, miss collection, and sustain hold tracking work cleanly', () => {
  const notes = [
    {
      id: 0,
      t: 1000,
      d: 1 as const,
      side: 'player' as const,
      l: 500,
      hit: false,
      missed: false,
      holding: false,
      holdCompleted: false,
      holdProgressMs: 0,
      holdBroken: false,
    },
    {
      id: 1,
      t: 1400,
      d: 2 as const,
      side: 'player' as const,
      l: 0,
      hit: false,
      missed: false,
      holding: false,
      holdCompleted: true,
      holdProgressMs: 0,
      holdBroken: false,
    },
  ];

  // Hit note 0 within sick window
  const match = findBestNoteHit(notes, 1, 1020);
  assert.ok(match);
  assert.equal(match.note.id, 0);
  assert.equal(match.judgment, 'sick');
  match.note.hit = true;
  match.note.holding = true;

  // Step hold while lane 1 is held
  const holdStep1 = stepPlayerHolds(notes, [false, true, false, false], 1250, 0.1);
  assert.ok(holdStep1.scoreGain > 0);
  assert.ok(holdStep1.healthGain > 0);
  assert.equal(holdStep1.brokenNotes.length, 0);

  // Release hold early -> broken
  const holdStep2 = stepPlayerHolds(notes, [false, false, false, false], 1280, 0.05);
  assert.equal(holdStep2.brokenNotes.length, 1);

  // Note 1 passes miss threshold -> marked missed
  const newlyMissed = collectMissedPlayerNotes(notes, 1700);
  assert.equal(newlyMissed.length, 1);
  assert.equal(newlyMissed[0].id, 1);
});

test('sparrowParser reads all 9 core animations from uploaded Pico_FNF_assetss XML', () => {
  const xmlPath = path.resolve(process.cwd(), 'public/assets/aistudio/Pico_FNF_assetss_ca616e41.xml');
  const xmlText = fs.readFileSync(xmlPath, 'utf8');
  const atlas = parseSparrowXml(xmlText);

  assert.equal(atlas.imagePath, 'Pico_FNF_assetss.png');
  const coreAnims: PicoAnimName[] = [
    'idle',
    'singLEFT',
    'singDOWN',
    'singUP',
    'singRIGHT',
    'missLEFT',
    'missDOWN',
    'missUP',
    'missRIGHT',
  ];

  for (const anim of coreAnims) {
    const frames = getPicoFrames(atlas, anim);
    assert.ok(frames.length >= 10, `Pico animation "${anim}" (${PICO_ANIM_PREFIXES[anim]}) missing frames`);
    for (let i = 0; i < frames.length; i++) {
      assert.ok(frames[i].width > 0 && frames[i].height > 0);
      assert.ok(frames[i].name.endsWith(String(i).padStart(4, '0')));
    }
  }
});

test('2-player rules isolate opponent (P1 Pico) vs player (P2 BF) notes, flip Pico lanes, and pick winner', () => {
  // Flipped Pico swaps LEFT <-> RIGHT so screen-space body lean matches pressed key
  assert.equal(laneToPicoSingAnim(0, true), 'singRIGHT');
  assert.equal(laneToPicoSingAnim(3, true), 'singLEFT');
  assert.equal(laneToPicoSingAnim(1, true), 'singDOWN');
  assert.equal(laneToPicoSingAnim(2, true), 'singUP');
  assert.equal(laneToPicoMissAnim(0, true), 'missRIGHT');
  assert.equal(laneToPicoMissAnim(3, true), 'missLEFT');

  const notes = [
    {
      id: 0,
      t: 2000,
      d: 0 as const,
      side: 'opponent' as const,
      l: 400,
      hit: false,
      missed: false,
      holding: false,
      holdCompleted: false,
      holdProgressMs: 0,
      holdBroken: false,
    },
    {
      id: 1,
      t: 2000,
      d: 0 as const,
      side: 'player' as const,
      l: 0,
      hit: false,
      missed: false,
      holding: false,
      holdCompleted: true,
      holdProgressMs: 0,
      holdBroken: false,
    },
  ];

  // P1 pressing Left hits ONLY opponent note 0
  const p1Hit = findBestNoteHit(notes, 0, 2010, 'opponent');
  assert.ok(p1Hit);
  assert.equal(p1Hit.note.id, 0);
  p1Hit.note.hit = true;
  p1Hit.note.holding = true;

  // Player note 1 remains untouched until P2 presses or misses it
  assert.equal(notes[1].hit, false);
  const p1Hold = stepSideHolds(notes, [true, false, false, false], 2200, 0.1, 'opponent');
  assert.ok(p1Hold.scoreGain > 0);

  // Miss collection is isolated by side
  const p1Missed = collectMissedNotes(notes, 2500, 'opponent');
  assert.equal(p1Missed.length, 0);
  const p2Missed = collectMissedNotes(notes, 2500, 'player');
  assert.equal(p2Missed.length, 1);
  assert.equal(p2Missed[0].id, 1);

  // Winner & scroll speed math
  assert.equal(determineTwoPlayerWinner(5000, 4200, 95, 92), 'p1');
  assert.equal(determineTwoPlayerWinner(4200, 5000, 95, 92), 'p2');
  assert.equal(determineTwoPlayerWinner(4000, 4000, 95, 95), 'tie');
  assert.equal(determineTwoPlayerWinner(4000, 4000, 97, 94), 'p1');

  const base = computeEffectiveScrollPxPerMs(2.5, 1.0, 76);
  const fast = computeEffectiveScrollPxPerMs(2.5, 1.5, 76);
  assert.ok(Math.abs(fast / base - 1.5) < 0.001);
});

test('chartParser loads real 2hot-chart JSON accurately with 182 BPM, center camera, and special note kinds', () => {
  const chartPath = path.resolve(process.cwd(), 'public/assets/aistudio/2hot-chart_4dfc441c.json');
  const raw = JSON.parse(fs.readFileSync(chartPath, 'utf8')) as RawChartJson;

  const easy = parseChartJson(raw, 'easy', TWO_HOT_BPM);
  assert.equal(easy.bpm, 182);
  assert.equal(easy.notes.length, 821);
  assert.equal(easy.playerNoteCount, 371);
  assert.equal(easy.opponentNoteCount, 450);

  const normal = parseChartJson(raw, 'normal', TWO_HOT_BPM);
  assert.equal(normal.notes.length, 906);
  assert.equal(normal.playerNoteCount, 456);
  assert.equal(normal.opponentNoteCount, 450);

  const hard = parseChartJson(raw, 'hard', TWO_HOT_BPM);
  assert.equal(hard.notes.length, 1035);
  assert.equal(hard.playerNoteCount, 585);
  assert.equal(hard.opponentNoteCount, 450);

  const kinds = new Set(hard.notes.map((n) => n.kind).filter(Boolean));
  assert.ok(kinds.has('weekend-1-lightcan'));
  assert.ok(kinds.has('weekend-1-kickcan'));
  assert.ok(kinds.has('weekend-1-kneecan'));
  assert.ok(kinds.has('weekend-1-cockgun'));
  assert.ok(kinds.has('weekend-1-firegun'));

  const centerEvent = hard.events.find(
    (e) => e.e === 'FocusCamera' && (typeof e.v === 'number' ? e.v : e.v?.char) === 2
  );
  assert.ok(centerEvent, 'Expected at least one FocusCamera char: 2 event in 2Hot');
  const camCenter = evaluateCameraEvents(hard.events, centerEvent.t + 1);
  assert.equal(camCenter.focusChar, 'center');
});

test('sparrowParser reads phillyTraffic and phillyCars XML sheets and song registry normalizes difficulties', () => {
  const trafficXml = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/phillyTraffic_b6205d95.xml'),
    'utf8'
  );
  const trafficAtlas = parseSparrowXml(trafficXml);
  const redToGreen = trafficAtlas.animations['redtogreen'] ?? [];
  const greenToRed = trafficAtlas.animations['greentored'] ?? [];
  assert.equal(redToGreen.length, 20);
  assert.equal(greenToRed.length, 57);

  const carsXml = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/phillyCars_eb4e34d5.xml'),
    'utf8'
  );
  const carsAtlas = parseSparrowXml(carsXml);
  const allCarFrames = Object.values(carsAtlas.animations).flat();
  for (const frameName of ['car10000', 'car20000', 'car30000', 'car40000']) {
    assert.ok(
      allCarFrames.some((f) => f.name === frameName),
      `Expected ${frameName} in phillyCars XML`
    );
  }

  assert.equal(SONG_LIST.length, 22);
  assert.equal(getSongConfig('darnell').bpm, 155);
  assert.equal(getSongConfig('darnell').stage, 'philly-streets');
  assert.equal(getSongConfig('darnell').playerChar, 'pico');
  assert.equal(getSongConfig('darnell').opponentChar, 'darnell');
  assert.equal(getSongConfig('stress-pico').bpm, 178);
  assert.equal(getSongConfig('stress-pico').stage, 'tankman-battlefield-erect');
  assert.equal(getSongConfig('stress-pico').playerChar, 'pico-holding-nene');
  assert.equal(getSongConfig('stress-pico').opponentChar, 'tankman');
  assert.ok(getSongConfig('stress-pico').introCutscene?.videoUrl.includes('STREESENTER'));
  assert.equal(getSongConfig('dadbattle-erect').bpm, 190);
  assert.equal(getSongConfig('dadbattle-erect').stage, 'main-stage-erect');
  assert.equal(getSongConfig('dadbattle-erect').opponentChar, 'dad');
  assert.equal(getSongConfig('dadbattle-erect').playerChar, 'bf');
  assert.equal(normalizeDifficultyForSong('dadbattle-erect', 'hard'), 'erect');
  assert.equal(getSongConfig('2hot').bpm, 182);
  assert.equal(getSongConfig('2hot').playerChar, 'pico');
  assert.equal(getSongConfig('2hot').opponentChar, 'darnell');
  assert.equal(getSongConfig('2hot').tracks.length, 3);
  for (const t of getSongConfig('2hot').tracks) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${t.url}`)), `Missing 2hot track: ${t.url}`);
  }
  assert.equal(getSongConfig('darnell-erect').bpm, 155);
  assert.equal(getSongConfig('lit-up-erect').bpm, 180);
  assert.equal(getSongConfig('blazin').stage, 'philly-blazin');
  assert.equal(WEEKS.length, 1);
  assert.equal(WEEKS[0].id, 'weekend-1');
  assert.equal(WEEKS[0].steps.length, 7);
  assert.deepEqual(WEEKS[0].songIds, ['darnell', 'lit-up-erect', '2hot', 'blazin']);
  assert.equal(getSongConfig('2hot-bf-mix').playerChar, 'bf');
  assert.equal(getSongConfig('2hot-bf-mix').opponentChar, 'darnell');
  assert.equal(normalizeDifficultyForSong('2hot', 'erect'), 'hard');
  assert.equal(normalizeDifficultyForSong('blammed-erect', 'normal'), 'erect');
  assert.equal(normalizeDifficultyForSong('2hot', 'easy'), 'easy');
});

test('sparrowParser reads all real Darnell animations including lowercase prefixes from darnell XML', () => {
  const xmlPath = path.resolve(process.cwd(), 'public/assets/aistudio/darnell_dd4d16f3.xml');
  const xmlText = fs.readFileSync(xmlPath, 'utf8');
  const atlas = parseSparrowXml(xmlText);

  const expectedCounts: Record<DarnellAnimName, number> = {
    idle: 14,
    singLEFT: 15,
    singDOWN: 16,
    singUP: 16,
    singRIGHT: 12,
    flameLEFT: 7,
    flameDOWN: 5,
    flameUP: 5,
    flameRIGHT: 7,
    missLEFT: 40,
    missDOWN: 40,
    missUP: 40,
    missRIGHT: 40,
    hey: 6,
    laugh: 6,
    pissed: 40,
    lightCan: 15,
    kickCan: 15,
    kneeCan: 15,
  };

  for (const [anim, expectedCount] of Object.entries(expectedCounts) as Array<[DarnellAnimName, number]>) {
    const frames = getDarnellFrames(atlas, anim);
    assert.equal(
      frames.length,
      expectedCount,
      `Darnell animation "${anim}" (${DARNELL_ANIM_PREFIXES[anim]}) frame count mismatch`
    );
    for (let i = 0; i < frames.length; i++) {
      assert.ok(frames[i].width > 0 && frames[i].height > 0);
    }
  }
});

test('chartParser loads real milf-chart-pico JSON and song config uses single Inst-pico track', () => {
  const chartPath = path.resolve(
    process.cwd(),
    'public/assets/aistudio/milf-chart-pico_fbe188c1.json'
  );
  const raw = JSON.parse(fs.readFileSync(chartPath, 'utf8')) as RawChartJson;
  const hard = parseChartJson(raw, 'hard', MILF_PICO_BPM);

  assert.equal(hard.bpm, 180);
  assert.equal(hard.notes.length, 1085);
  assert.equal(hard.playerNoteCount, 583);
  assert.equal(hard.opponentNoteCount, 502);

  const cfg = getSongConfig('milf-pico');
  assert.equal(cfg.stage, 'limo');
  assert.equal(cfg.playerChar, 'pico');
  assert.equal(cfg.opponentChar, 'mom');
  assert.deepEqual(cfg.trackIds, ['instMilfPico']);
  assert.equal(cfg.tracks[0].duckTarget, 'none');
  assert.equal(normalizeDifficultyForSong('milf-pico', 'erect'), 'hard');
});

test('sparrowParser reads real Mom_Assets_new and Limo stage XML sheets cleanly', () => {
  const momXml = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/Mom_Assets_new_332b5721.xml'),
    'utf8'
  );
  const momAtlas = parseSparrowXml(momXml);
  const expectedMomCounts: Record<MomAnimName, number> = {
    idle: 14,
    singLEFT: 15,
    singDOWN: 15,
    singUP: 15,
    singRIGHT: 10,
    missLEFT: 15,
    missDOWN: 15,
    missUP: 15,
    missRIGHT: 10,
    hey: 15,
  };
  for (const [anim, expectedCount] of Object.entries(expectedMomCounts) as Array<
    [MomAnimName, number]
  >) {
    const frames = getMomFrames(momAtlas, anim);
    assert.equal(
      frames.length,
      expectedCount,
      `Mom animation "${anim}" (${MOM_ANIM_PREFIXES[anim]}) frame count mismatch`
    );
    for (const f of frames) {
      assert.ok(f.width > 0 && f.height > 0);
    }
  }

  const bgLimoAtlas = parseSparrowXml(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/bgLimo_da9c6eca.xml'), 'utf8')
  );
  assert.equal((bgLimoAtlas.animations['background limo blue'] ?? []).length, 4);

  const limoDriveAtlas = parseSparrowXml(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/limoDrive_4ed8de92.xml'), 'utf8')
  );
  assert.equal((limoDriveAtlas.animations['Limo stage'] ?? []).length, 4);

  const starAtlas = parseSparrowXml(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/shooting_star_454bb365.xml'),
      'utf8'
    )
  );
  assert.equal((starAtlas.animations['shooting star'] ?? []).length, 29);
});

test('chartParser loads darnell (V-Slice), darnell-erect (Psych + events), and 2hot-bf-mix charts', () => {
  const darnellNormalRaw = JSON.parse(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/darnell-chart_429f6150.json'),
      'utf8'
    )
  ) as RawChartJson;
  const darnellHard = parseChartJson(darnellNormalRaw, 'hard', DARNELL_ERECT_BPM);
  assert.equal(darnellHard.bpm, 155);
  assert.equal(darnellHard.notes.length, 725);
  assert.ok(darnellHard.playerNoteCount > 100 && darnellHard.opponentNoteCount > 100);

  const darnellErectRaw = JSON.parse(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/darnell-erect-erect_93ee3711.json'),
      'utf8'
    )
  ) as PsychChartJson;
  const darnellNightmareRaw = JSON.parse(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/darnell-erect-nightmare_dc8d4193.json'),
      'utf8'
    )
  ) as PsychChartJson;
  const eventsRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/events_0acbd60b.json'), 'utf8')
  ) as PsychEventsJson;
  const parsedEvents = parsePsychEvents(eventsRaw);
  assert.ok(parsedEvents.some((e) => e.e === 'FocusCamera'));
  assert.ok(parsedEvents.some((e) => e.e === 'ZoomCamera'));
  assert.ok(parsedEvents.some((e) => e.e === 'SetCameraBop'));

  const darnellErect = parseChartJson(darnellErectRaw, 'erect', DARNELL_ERECT_BPM, parsedEvents);
  assert.equal(darnellErect.bpm, 155);
  assert.ok(darnellErect.notes.length > 500);
  assert.ok(darnellErect.playerNoteCount > 100 && darnellErect.opponentNoteCount > 100);
  const darnellNightmare = parseChartJson(
    darnellNightmareRaw,
    'nightmare',
    DARNELL_ERECT_BPM,
    parsedEvents
  );
  assert.ok(darnellNightmare.notes.length >= darnellErect.notes.length);

  const bfMixRaw = JSON.parse(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/2hot-bf-mix-chart_0c4575ea.json'),
      'utf8'
    )
  ) as RawChartJson;
  const bfMixHard = parseChartJson(bfMixRaw, 'hard', TWO_HOT_BPM);
  assert.equal(bfMixHard.bpm, 182);
  assert.equal(bfMixHard.notes.length, 1146);

  // Lyrics + letterbox active around 71s
  const cine1 = evaluateCinematicEvents(bfMixHard.events, 71000);
  assert.equal(cine1.letterbox, true);
  assert.ok(cine1.lyricText.length > 0);
  assert.equal(cine1.round2Storm, false);

  // Round 2 storm transformation active after 187.5s
  const cine2 = evaluateCinematicEvents(bfMixHard.events, 190000);
  assert.equal(cine2.letterbox, true);
  assert.equal(cine2.round2Storm, true);
});

test('chartParser loads lit-up-erect and blazin charts accurately', () => {
  const litUpRaw = JSON.parse(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/lit-up-chart-erect_d07d40cd.json'),
      'utf8'
    )
  ) as RawChartJson;
  const litUpErect = parseChartJson(litUpRaw, 'erect', 180);
  assert.equal(litUpErect.bpm, 180);
  assert.ok(litUpErect.notes.length > 400);
  assert.ok(litUpErect.playerNoteCount > 100);
  assert.ok(litUpErect.opponentNoteCount > 100);

  const blazinRaw = JSON.parse(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/blazin-chart_f2969cc7.json'),
      'utf8'
    )
  ) as RawChartJson;
  const blazinHard = parseChartJson(blazinRaw, 'hard', 180);
  assert.equal(blazinHard.bpm, 180);
  assert.ok(blazinHard.notes.length > 200);
  const blazinKinds = new Set(blazinHard.notes.map((n) => n.kind).filter(Boolean));
  assert.ok(blazinKinds.size >= 5, 'Expected multiple weekend-1-* combat note kinds in Blazin');
});

test('sparrowParser reads Pico_Shooting (stripping .png suffixes) and Pico_Intro animations', () => {
  const shootingXml = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/Pico_Shooting_80c30092.xml'),
    'utf8'
  );
  const shootingAtlas = parseSparrowXml(shootingXml);
  assert.ok(getPicoShootingFrames(shootingAtlas, 'hitCan').length > 0);
  assert.ok(getPicoShootingFrames(shootingAtlas, 'reload').length > 0);
  assert.ok(getPicoShootingFrames(shootingAtlas, 'shootHipFull').length > 0);

  const introXml = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/Pico_Intro_4280c68a.xml'),
    'utf8'
  );
  const introAtlas = parseSparrowXml(introXml);
  assert.ok(getPicoIntroFrames(introAtlas, 'pissed').length > 0);
  assert.ok(getPicoIntroFrames(introAtlas, 'cock').length > 0);
  assert.ok(getPicoIntroFrames(introAtlas, 'shootReturn').length > 0);
});

test('parseAnimateAtlas loads real Pico Blazin and Darnell Blazin M3D atlases with labels', () => {
  const picoAnim = parseJsonWithBom<RawBtaAnimationJson>(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/Animation_8896a6bb.json'), 'utf8')
  );
  const picoMap = parseJsonWithBom<RawSpritemapJson>(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/spritemap1_8506c8b6.json'), 'utf8')
  );
  const picoAtlas = parseAnimateAtlas(picoAnim, picoMap);
  assert.ok(picoAtlas.rootDuration > 100);
  assert.ok(Object.keys(picoAtlas.labels).length > 0);
  assert.ok(Object.keys(picoAtlas.sprites).length > 0);

  const darnellAnim = parseJsonWithBom<RawBtaAnimationJson>(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/Animation_8696d537.json'), 'utf8')
  );
  const darnellMap = parseJsonWithBom<RawSpritemapJson>(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/spritemap1_76d15d07.json'), 'utf8')
  );
  const darnellAtlas = parseAnimateAtlas(darnellAnim, darnellMap);
  assert.ok(darnellAtlas.rootDuration >= 80);
  assert.ok(Object.keys(darnellAtlas.labels).length > 0);
  assert.ok(Object.keys(darnellAtlas.sprites).length > 0);
});

test('parseAnimateAtlas and Sparrow parser load real DJ Freeplay, GF, Nene, capsules, and album texts', () => {
  const loadAtlas = (animUrl: string, mapUrl: string) => {
    const a = parseJsonWithBom<RawBtaAnimationJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public${animUrl}`), 'utf8')
    );
    const m = parseJsonWithBom<RawSpritemapJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public${mapUrl}`), 'utf8')
    );
    return parseAnimateAtlas(a, m);
  };

  const djBf = loadAtlas(FREEPLAY_DJ_BF_ASSETS.animUrl, FREEPLAY_DJ_BF_ASSETS.mapUrl);
  assert.ok(djBf.labels['Intro']);
  assert.ok(djBf.labels['Idle']);
  assert.ok(djBf.labels['Confirm']);
  assert.ok(djBf.labels['To Character Select']);

  const djPico = loadAtlas(FREEPLAY_DJ_PICO_ASSETS.animUrl, FREEPLAY_DJ_PICO_ASSETS.mapUrl);
  assert.ok(djPico.labels['Intro']);
  assert.ok(djPico.labels['Idle']);
  assert.ok(djPico.labels['Confirm']);
  assert.ok(djPico.labels['To Character Select']);

  const gf = loadAtlas(GF_MENU_ASSETS.animUrl, GF_MENU_ASSETS.mapUrl);
  assert.ok(gf.labels['Idle']);
  assert.ok(gf.labels['Cheer']);

  const nene = loadAtlas(NENE_ASSETS.animUrl, NENE_ASSETS.mapUrl);
  assert.ok(nene.labels['Idle']);
  assert.ok(nene.labels['Knife Raise']);
  assert.ok(nene.labels['Idle (holding Knife)']);
  assert.ok(nene.labels['Hair Blow']);

  const bfCap = parseSimpleSparrowMap(
    fs.readFileSync(path.resolve(process.cwd(), `public${FREEPLAY_CAPSULE_BF.xmlUrl}`), 'utf8')
  );
  assert.ok(bfCap.some((f) => f.name.startsWith('mp3 capsule w backing0')));
  assert.ok(bfCap.some((f) => f.name.includes('NOT SELECTED')));

  const picoCap = parseSimpleSparrowMap(
    fs.readFileSync(path.resolve(process.cwd(), `public${FREEPLAY_CAPSULE_PICO.xmlUrl}`), 'utf8')
  );
  assert.ok(picoCap.some((f) => f.name.startsWith('mp3 capsule w backing0')));
  assert.ok(picoCap.some((f) => f.name.includes('NOT SELECTED')));

  const spaghetti = parseSimpleSparrowMap(
    fs.readFileSync(path.resolve(process.cwd(), `public${FREEPLAY_ALBUMS.spaghetti.textXmlUrl}`), 'utf8')
  );
  assert.ok(spaghetti.some((f) => f.rotated === true));
  for (const album of Object.values(FREEPLAY_ALBUMS)) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${album.coverUrl}`)));
  }
});

test('chartParser supports Psych Engine mod chart format', () => {
  const psych = {
    song: {
      song: 'Test Mod',
      bpm: 150,
      speed: 2.8,
      notes: [
        { mustHitSection: true, sectionNotes: [[0, 0, 0], [400, 5, 250]] },
        { mustHitSection: false, sectionNotes: [[1600, 1, 0], [2000, 6, 0]] },
      ],
    },
  };
  const parsed = parseChartJson(psych, 'hard', 120);
  assert.equal(parsed.bpm, 150);
  assert.equal(parsed.scrollSpeed, 2.8);
  assert.equal(parsed.notes.length, 4);
  assert.equal(parsed.playerNoteCount, 2);
  assert.equal(parsed.opponentNoteCount, 2);
});

test('chartParser loads real dadbattle-chart-erect JSON and does not mutate input', () => {
  const chartPath = path.resolve(
    process.cwd(),
    'public/assets/aistudio/dadbattle-chart-erect_422c857b.json'
  );
  const raw = JSON.parse(fs.readFileSync(chartPath, 'utf8')) as RawChartJson;
  const beforeSnapshot = JSON.stringify(raw);

  const erect = parseChartJson(raw, 'erect', 190);
  assert.equal(erect.bpm, 190);
  assert.equal(erect.scrollSpeed, 2.4);
  assert.equal(erect.notes.length, 948);
  assert.equal(erect.playerNoteCount, 697);
  assert.equal(erect.opponentNoteCount, 251);
  assert.equal(erect.events.length, 71);

  const nightmare = parseChartJson(raw, 'nightmare', 190);
  assert.equal(nightmare.bpm, 190);
  assert.equal(nightmare.scrollSpeed, 2.6);
  assert.equal(nightmare.notes.length, 951);
  assert.equal(nightmare.playerNoteCount, 700);
  assert.equal(nightmare.opponentNoteCount, 251);

  assert.equal(JSON.stringify(raw), beforeSnapshot, 'parseChartJson must not mutate raw chart JSON');
});

test('parseAnimateAtlas loads Dad_assets_TA-Export and crowd Sparrow XML', () => {
  const dadAnim = parseJsonWithBom<RawBtaAnimationJson>(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/Animation_ac2f23c5.json'), 'utf8')
  );
  const dadMap = parseJsonWithBom<RawSpritemapJson>(
    fs.readFileSync(path.resolve(process.cwd(), 'public/assets/aistudio/spritemap1_83f5737e.json'), 'utf8')
  );
  const dadAtlas = parseAnimateAtlas(dadAnim, dadMap);

  assert.equal(dadAtlas.framerate, 24);
  for (const label of ['Idle', 'Up', 'Down', 'Left', 'Right']) {
    assert.ok(dadAtlas.labels[label], `Missing Dad atlas label "${label}"`);
    assert.ok(dadAtlas.labels[label].duration > 0);
  }
  for (const id of ['2', '3', '6', '11']) {
    assert.equal(dadAtlas.sprites[id]?.rotated, true, `Expected sprite ${id} to be rotated`);
  }
  assert.ok(
    Object.keys(dadAtlas.symbols).some((name) => name.toLowerCase().includes('evil red eyes')),
    'Expected nested "evil red eyes" symbol in Dad atlas'
  );

  const crowdXml = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/crowd_a62c2742.xml'),
    'utf8'
  );
  const crowdAtlas = parseSparrowXml(crowdXml);
  const idleFrames = crowdAtlas.animations['idle'] ?? [];
  assert.equal(idleFrames.length, 8);
});

test('getSongsForPlayableChar strictly separates BF and Pico songs', () => {
  const bfSongs = getSongsForPlayableChar('bf').map((s) => s.id);
  const picoSongs = getSongsForPlayableChar('pico').map((s) => s.id);

  assert.deepEqual(bfSongs.sort(), [
    '2hot-bf-mix',
    'blammed',
    'blammed-erect',
    'blissful-erect',
    'dadbattle',
    'dadbattle-erect',
    'guns',
    'lit-up-bf',
    'obliterated-erect',
    'spaghetti',
    'spookez-erect',
    'stress-bf',
  ]);
  assert.ok(picoSongs.includes('stress-pico'));
  assert.ok(picoSongs.includes('lit-up-erect'));
  assert.ok(picoSongs.includes('2hot'));
  assert.ok(picoSongs.includes('darnell-erect'));
  assert.ok(picoSongs.includes('milf-pico'));
  assert.ok(picoSongs.includes('blazin'));
  assert.ok(picoSongs.includes('blissful-pico'));
  assert.ok(picoSongs.includes('spaghetti-pico'));
  assert.ok(picoSongs.includes('nerves-pico'));
  assert.equal(bfSongs.length + picoSongs.length, SONG_LIST.length);
  for (const id of bfSongs) {
    assert.equal(picoSongs.includes(id), false);
  }
});

test('new Blammed, DadBattle, and Lit Up (BF Mix) charts parse and every song asset URL exists on disk', () => {
  const blammedCfg = getSongConfig('blammed');
  assert.equal(blammedCfg.bpm, 165);
  assert.deepEqual(blammedCfg.difficulties, ['easy', 'normal', 'hard']);
  const blammedRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), `public${blammedCfg.chartUrl}`), 'utf8')
  ) as RawChartJson;
  const blammedHard = parseChartJson(blammedRaw, 'hard', blammedCfg.bpm);
  assert.equal(blammedHard.bpm, 165);
  assert.ok(blammedHard.playerNoteCount > 100 && blammedHard.opponentNoteCount > 100);

  const dadCfg = getSongConfig('dadbattle');
  assert.equal(dadCfg.bpm, 180);
  assert.deepEqual(dadCfg.difficulties, ['easy', 'normal', 'hard']);
  const dadRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), `public${dadCfg.chartUrl}`), 'utf8')
  ) as RawChartJson;
  const dadHard = parseChartJson(dadRaw, 'hard', dadCfg.bpm);
  assert.equal(dadHard.bpm, 180);
  assert.ok(dadHard.playerNoteCount > 100 && dadHard.opponentNoteCount > 100);

  const litUpBfCfg = getSongConfig('lit-up-bf');
  assert.equal(litUpBfCfg.bpm, 176);
  assert.deepEqual(litUpBfCfg.difficulties, ['easy', 'normal', 'hard']);
  const litUpBfRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), `public${litUpBfCfg.chartUrl}`), 'utf8')
  ) as RawChartJson;
  const litUpBfHard = parseChartJson(litUpBfRaw, 'hard', litUpBfCfg.bpm);
  assert.equal(litUpBfHard.bpm, 176);
  assert.ok(litUpBfHard.playerNoteCount > 100 && litUpBfHard.opponentNoteCount > 100);

  for (const song of SONG_LIST) {
    assert.ok(
      fs.existsSync(path.resolve(process.cwd(), `public${song.chartUrl}`)),
      `Missing chartUrl for ${song.id}: ${song.chartUrl}`
    );
    if (song.eventsUrl) {
      assert.ok(
        fs.existsSync(path.resolve(process.cwd(), `public${song.eventsUrl}`)),
        `Missing eventsUrl for ${song.id}: ${song.eventsUrl}`
      );
    }
    if (song.chartUrlByDifficulty) {
      for (const [diff, url] of Object.entries(song.chartUrlByDifficulty)) {
        if (url) {
          assert.ok(
            fs.existsSync(path.resolve(process.cwd(), `public${url}`)),
            `Missing chartUrlByDifficulty for ${song.id} (${diff}): ${url}`
          );
        }
      }
    }
    for (const track of song.tracks) {
      assert.ok(
        fs.existsSync(path.resolve(process.cwd(), `public${track.url}`)),
        `Missing audio track for ${song.id} (${track.id}): ${track.url}`
      );
    }
  }
});

test('chartParser loads stress-chart-pico JSON and parses SRT lyric/ending cues', () => {
  const raw = JSON.parse(
    fs.readFileSync(
      path.resolve(process.cwd(), 'public/assets/aistudio/stress-chart-pico_84b0659e.json'),
      'utf8'
    )
  ) as RawChartJson;
  const hard = parseChartJson(raw, 'hard', 178);
  assert.equal(hard.bpm, 178);
  assert.equal(hard.scrollSpeed, 3.2);
  assert.equal(hard.notes.length, 1024);
  assert.ok(hard.playerNoteCount > 400);
  assert.ok(hard.opponentNoteCount > 400);

  const eventAnims = hard.events
    .filter((e) => e.e === 'PlayAnimation')
    .map((e) => String(e.v?.anim ?? e.v?.value1 ?? ''));
  assert.ok(eventAnims.includes('redheadsAnim'));
  assert.ok(eventAnims.includes('knifeToss'));
  assert.ok(eventAnims.includes('hehPrettyGood'));

  const lyricsSrt = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/song-lyrics-pico_19d79183.srt'),
    'utf8'
  );
  const lyricCues = parseSrt(lyricsSrt);
  assert.ok(lyricCues.length >= 4);
  assert.ok(getActiveSrtText(lyricCues, 62200).toLowerCase().includes('redheads'));

  const endSrt = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/end-cutscene-pico_5e94f477.srt'),
    'utf8'
  );
  const endCues = parseSrt(endSrt);
  assert.ok(endCues.length >= 4);
  assert.ok(getActiveSrtText(endCues, 1000).length > 0);
});

test('parseAnimateAtlas loads Stress (Pico+Nene, Tankman, Ending) and Chill selector atlases', () => {
  const load = (animFile: string, mapFile: string) => {
    const a = parseJsonWithBom<RawBtaAnimationJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public/assets/aistudio/${animFile}`), 'utf8')
    );
    const m = parseJsonWithBom<RawSpritemapJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public/assets/aistudio/${mapFile}`), 'utf8')
    );
    return parseAnimateAtlas(a, m);
  };

  const picoNene = load('Animation_921377c9.json', 'spritemap1_011f1306.json');
  assert.ok(picoNene.labels[PICO_NENE_LABEL_MAP.idle], 'missing pico-nene idle');
  assert.ok(picoNene.labels[PICO_NENE_LABEL_MAP.singUP], 'missing pico-nene "up "');
  assert.ok(picoNene.labels[PICO_NENE_LABEL_MAP.singDOWN], 'missing pico-nene "down "');
  assert.ok(picoNene.labels[PICO_NENE_LABEL_MAP.neneKnife], 'missing pico-nene nene knife');

  const picoNeneDeath = load('Animation_30968b71.json', 'spritemap1_a3e48fe3.json');
  assert.ok(picoNeneDeath.labels['intro']);
  assert.ok(picoNeneDeath.labels['loop']);
  assert.ok(picoNeneDeath.labels['confirm']);

  const tankBasic = load('Animation_6a45c074.json', 'spritemap1_86086810.json');
  assert.ok(tankBasic.labels['idle']);
  const tankBloody = load('Animation_f1156894.json', 'spritemap1_4d74c494.json');
  assert.ok(tankBloody.labels['redheads']);
  assert.ok(tankBloody.labels['pretty good bloody']);
  const tankWeek7 = load('Animation_97fe5116.json', 'spritemap1_35d6fc71.json');
  assert.ok(tankWeek7.labels['ugh']);
  const tankEnd = load('Animation_e5a4ee52.json', 'spritemap1_08e2a538.json');
  assert.ok(tankEnd.rootDuration >= 300);

  const bfChill = load('Animation_5305b5ac.json', 'spritemap1_843461e0.json');
  assert.ok(bfChill.labels['idle']);
  assert.ok(bfChill.labels['select']);
  assert.ok(bfChill.labels['deselect']);
  const picoChill = load('Animation_1c74d5c8.json', 'spritemap1_3ac35ecc.json');
  assert.ok(picoChill.labels['idle']);
  assert.ok(picoChill.labels['select']);
  assert.ok(picoChill.labels['deselect']);
});

test('obliterated-erect chart, QT stage assets, and official FNF Results assets exist and parse cleanly', () => {
  const cfg = getSongConfig('obliterated-erect');
  assert.equal(cfg.bpm, 152);
  assert.equal(cfg.stage, 'qt-stage');
  assert.equal(cfg.opponentChar, 'kb');
  assert.deepEqual(cfg.difficulties, ['erect', 'nightmare']);

  const raw = parseJsonWithBom<RawChartJson>(
    fs.readFileSync(path.resolve(process.cwd(), `public${cfg.chartUrl}`), 'utf8')
  );
  const erect = parseChartJson(raw, 'erect', cfg.bpm);
  assert.ok(erect.playerNoteCount > 200 && erect.opponentNoteCount > 200);
  const nightmare = parseChartJson(raw, 'nightmare', cfg.bpm);
  assert.ok(nightmare.notes.length > erect.notes.length);

  for (const url of [...Object.values(QT_STAGE_IMAGE_URLS), ...Object.values(QT_STAGE_XML_URLS)]) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${url}`)), `Missing QT asset: ${url}`);
  }

  const resultsUrls = [
    RESULTS_HEADER_XML_URL,
    RESULTS_HEADER_PNG_URL,
    RESULTS_TOP_BAR_URL,
    RESULTS_SOUND_SYSTEM_XML_URL,
    RESULTS_SOUND_SYSTEM_PNG_URL,
    RESULTS_SCORE_POPIN_XML_URL,
    RESULTS_SCORE_POPIN_PNG_URL,
    RESULTS_SCORE_DIGITS_XML_URL,
    RESULTS_SCORE_DIGITS_PNG_URL,
    RESULTS_RATINGS_POPIN_XML_URL,
    RESULTS_RATINGS_POPIN_PNG_URL,
    RESULTS_TALLIE_NUM_XML_URL,
    RESULTS_TALLIE_NUM_PNG_URL,
    RESULTS_HIGHSCORE_XML_URL,
    RESULTS_HIGHSCORE_PNG_URL,
    RESULTS_CLEAR_TEXT_URL,
    RESULTS_CLEAR_LEFT_XML_URL,
    RESULTS_CLEAR_LEFT_PNG_URL,
    RESULTS_CLEAR_RIGHT_XML_URL,
    RESULTS_CLEAR_RIGHT_PNG_URL,
    ...Object.values(RESULTS_DIFF_URLS),
    ...Object.values(RESULTS_RANK_SCROLL_URLS),
    ...Object.values(RESULTS_RANK_TEXT_URLS),
  ];
  for (const url of resultsUrls) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${url}`)), `Missing results asset: ${url}`);
  }

  assert.equal(getResultsRankKey('S+', 100), 'PERFECT');
  assert.equal(getResultsRankKey('S', 94), 'EXCELLENT');
  assert.equal(getResultsRankKey('A', 85), 'GREAT');
  assert.equal(getResultsRankKey('B', 74), 'GOOD');
  assert.equal(getResultsRankKey('F', 40), 'LOSS');

  const allAtlases = [
    ...Object.values(RESULTS_BF_ATLASES),
    ...Object.values(RESULTS_PICO_ATLASES),
    RESULTS_BF_HEARTS_ATLAS,
    RESULTS_BF_GREAT_GF_ATLAS,
  ];
  for (const def of allAtlases) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${def.pngUrl}`)), `Missing PNG: ${def.pngUrl}`);
    const a = parseJsonWithBom<RawBtaAnimationJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public${def.animUrl}`), 'utf8')
    );
    const m = parseJsonWithBom<RawSpritemapJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public${def.mapUrl}`), 'utf8')
    );
    const parsed = parseAnimateAtlas(a, m);
    assert.ok(parsed.rootDuration > 1, `Expected frames in ${def.animUrl}`);
  }
});

test('blissful-pico song, voice-synced chart, Blissful sunset stage assets, and all 7 QT/KB/BF/Pico/Nene atlases exist and parse cleanly', () => {
  const cfg = getSongConfig('blissful-pico');
  assert.equal(cfg.bpm, 138);
  assert.equal(cfg.stage, 'blissful-stage');
  assert.equal(cfg.opponentChar, 'qt');
  assert.equal(cfg.playerChar, 'pico');
  assert.equal(cfg.tracks.length, 3);
  for (const tr of cfg.tracks) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${tr.url}`)), `Missing track: ${tr.url}`);
  }
  for (const url of [
    ...Object.values(BLISSFUL_STAGE_IMAGE_URLS),
    ...Object.values(BLISSFUL_STAGE_XML_URLS),
  ]) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${url}`)), `Missing Blissful stage asset: ${url}`);
  }

  const raw = parseJsonWithBom<RawChartJson>(
    fs.readFileSync(path.resolve(process.cwd(), `public${cfg.chartUrl}`), 'utf8')
  );
  const hard = parseChartJson(raw, 'hard', cfg.bpm);
  assert.ok(hard.playerNoteCount > 200 && hard.opponentNoteCount > 200);
  const easy = parseChartJson(raw, 'easy', cfg.bpm);
  assert.ok(easy.notes.length > 200 && easy.notes.length < hard.notes.length);
  assert.equal(
    hard.events.some(
      (e) =>
        e.e === 'PlayAnimation' &&
        ['gf', 'nene'].includes(String(e.v?.target ?? '').toLowerCase())
    ),
    false,
    'blissful-pico should not have gf/nene PlayAnimation events'
  );

  const load = (u: { anim: string; map: string; png: string }) => {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${u.png}`)), `Missing PNG: ${u.png}`);
    const a = parseJsonWithBom<RawBtaAnimationJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public${u.anim}`), 'utf8')
    );
    const m = parseJsonWithBom<RawSpritemapJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public${u.map}`), 'utf8')
    );
    return parseAnimateAtlas(a, m);
  };

  const kbDuo = load(KB_DUO_ATLAS_URLS);
  for (const l of ['idle', 'left', 'right', 'down', 'up']) {
    assert.ok(kbDuo.labels[l], `missing kbDuo label ${l}`);
  }

  const kbIntro = load(KB_ERECT_INTRO_ATLAS_URLS);
  assert.ok(kbIntro.labels['ob intro']);

  const bfSpec = load(BF_OBLITERATED_ATLAS_URLS);
  for (const l of ['pre dance', 'dance', 'obliterated intro', 'dodge', 'dodge back', 'hurt', 'hurt back']) {
    assert.ok(bfSpec.labels[l], `missing bfSpecial label ${l}`);
  }

  const qtV2 = load(QT_V2_ATLAS_URLS);
  for (const l of ['hi cutie', 'idle', 'up', 'left', 'down', 'right', 'pre dance', 'dance', 'hey', 'ew']) {
    assert.ok(qtV2.labels[l], `missing qtV2 label ${l}`);
  }

  const qtDance = load(QT_DANCE_ATLAS_URLS);
  assert.ok(qtDance.rootDuration > 1000);

  const picoBliss = load(PICO_BLISSFUL_ATLAS_URLS);
  for (const l of ['burp blissful', 'pre dance', 'dance', 'cough', 'blissful intro']) {
    assert.ok(picoBliss.labels[l], `missing picoBlissful label ${l}`);
  }

  const neneBliss = load(NENE_BLISSFUL_ATLAS_URLS);
  assert.ok(neneBliss.labels['huh']);
  assert.ok(neneBliss.labels['love']);
});

test('blissful-erect song in BF Mix parses erect/nightmare charts, tracks, and QT dance events', () => {
  const cfg = getSongConfig('blissful-erect');
  assert.equal(cfg.bpm, 152);
  assert.equal(cfg.stage, 'blissful-stage');
  assert.equal(cfg.opponentChar, 'qt');
  assert.equal(cfg.playerChar, 'bf');
  assert.equal(cfg.album, 'qt-vol2');
  assert.deepEqual(cfg.difficulties, ['erect', 'nightmare']);
  assert.equal(normalizeDifficultyForSong('blissful-erect', 'hard'), 'erect');
  assert.equal(cfg.tracks.length, 3);
  for (const tr of cfg.tracks) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${tr.url}`)), `Missing track: ${tr.url}`);
  }

  const raw = parseJsonWithBom<RawChartJson>(
    fs.readFileSync(path.resolve(process.cwd(), `public${cfg.chartUrl}`), 'utf8')
  );
  const erect = parseChartJson(raw, 'erect', cfg.bpm);
  assert.equal(erect.playerNoteCount, 1042);
  assert.equal(erect.opponentNoteCount, 496);
  const nightmare = parseChartJson(raw, 'nightmare', cfg.bpm);
  assert.ok(nightmare.notes.length > erect.notes.length);

  const playAnims = erect.events
    .filter((e) => e.e === 'PlayAnimation')
    .map((e) => String(e.v?.anim ?? '').toLowerCase());
  assert.ok(playAnims.includes('predance'));
  assert.ok(playAnims.includes('predance-erect'));
  assert.ok(playAnims.includes('cheer'));
  assert.ok(erect.notes.some((n) => n.kind === 'caramella'));
});

test('getBpmDifficultyTier classifies all 5 BPM tiers accurately', () => {
  assert.equal(getBpmDifficultyTier(138).label, 'FÁCIL');
  assert.equal(getBpmDifficultyTier(138).stars, 1);

  assert.equal(getBpmDifficultyTier(145).label, 'MEDIA');
  assert.equal(getBpmDifficultyTier(155).stars, 2);

  assert.equal(getBpmDifficultyTier(166).label, 'DIFÍCIL');
  assert.equal(getBpmDifficultyTier(175).stars, 3);

  assert.equal(getBpmDifficultyTier(178).label, 'EXTREMO');
  assert.equal(getBpmDifficultyTier(185).stars, 4);

  assert.equal(getBpmDifficultyTier(190).label, 'PESADILLA');
  assert.equal(getBpmDifficultyTier(190).stars, 5);
});

test('spookez-erect chart, audio tracks, rotated Spooky Dark XML, and BF/GF Dark + BF Fake Death atlases parse cleanly', () => {
  const cfg = getSongConfig('spookez-erect');
  assert.equal(cfg.bpm, 166);
  assert.equal(cfg.durationMsFallback, 141687);
  assert.equal(cfg.stage, 'spooky-mansion-erect');
  assert.equal(cfg.playerChar, 'bf');
  assert.equal(cfg.opponentChar, 'spooky-dark');
  assert.deepEqual(cfg.difficulties, ['erect', 'nightmare']);
  assert.equal(cfg.tracks.length, 3);
  for (const tr of cfg.tracks) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${tr.url}`)), `Missing track: ${tr.url}`);
  }

  const rawChart = parseJsonWithBom<RawChartJson>(
    fs.readFileSync(path.resolve(process.cwd(), `public${cfg.chartUrl}`), 'utf8')
  );
  const erect = parseChartJson(rawChart, 'erect', cfg.bpm);
  assert.equal(erect.notes.length, 1190);
  assert.equal(erect.playerNoteCount, 887);
  assert.equal(erect.opponentNoteCount, 303);

  const nightmare = parseChartJson(rawChart, 'nightmare', cfg.bpm);
  assert.equal(nightmare.notes.length, 1216);
  assert.equal(nightmare.playerNoteCount, 913);
  assert.equal(nightmare.opponentNoteCount, 303);

  // Spooky Dark Sparrow XML with rotated frames
  assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${SPOOKY_DARK_SPARROW_URLS.png}`)));
  const spookyXml = fs.readFileSync(
    path.resolve(process.cwd(), `public${SPOOKY_DARK_SPARROW_URLS.xml}`),
    'utf8'
  );
  const spookyAtlas = parseSparrowXml(spookyXml);
  const expectedSpooky: Record<SpookyDarkAnimName, number> = {
    idle: 16,
    singLEFT: 15,
    singDOWN: 25,
    singUP: 5,
    singRIGHT: 25,
    cheer: 20,
  };
  for (const [anim, expectedCount] of Object.entries(expectedSpooky) as Array<
    [SpookyDarkAnimName, number]
  >) {
    const frames = getSpookyDarkFrames(spookyAtlas, anim);
    assert.equal(
      frames.length,
      expectedCount,
      `Spooky Dark "${anim}" (${SPOOKY_DARK_PREFIXES[anim]}) frame count mismatch`
    );
  }
  assert.equal(
    getSpookyDarkFrames(spookyAtlas, 'singUP').filter((f) => f.rotated === true).length,
    5,
    'Expected all 5 Spooky Dark singUP frames to be flagged rotated'
  );

  const loadNormalized = (u: { anim: string; map: string; png: string }) => {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${u.png}`)), `Missing PNG: ${u.png}`);
    const rawAnim = parseJsonWithBom<RawStandardAnimateJson | RawBtaAnimationJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public${u.anim}`), 'utf8')
    );
    const map = parseJsonWithBom<RawSpritemapJson>(
      fs.readFileSync(path.resolve(process.cwd(), `public${u.map}`), 'utf8')
    );
    return parseAnimateAtlas(normalizeStandardAnimateJson(rawAnim), map);
  };

  const bfDark = loadNormalized(BF_DARK_ATLAS_URLS);
  assert.equal(bfDark.framerate, 24);
  for (const label of ['Idle', 'Left', 'Right', 'Up', 'Down', 'Hey', 'Scared']) {
    assert.ok(bfDark.labels[label], `Missing BF Dark label "${label}"`);
  }

  const gfDark = loadNormalized(GF_DARK_ATLAS_URLS);
  for (const label of ['Idle', 'Cheer', 'Crying', 'Fear']) {
    assert.ok(gfDark.labels[label], `Missing GF Dark label "${label}"`);
  }

  const bfFakeDeath = loadNormalized(BF_FAKE_DEATH_ATLAS_URLS);
  assert.equal(bfFakeDeath.framerate, 24);
  assert.equal(bfFakeDeath.rootDuration, 152);
  assert.ok(Object.keys(bfFakeDeath.sprites).length > 0);
});

test('guns and stress-bf charts, audio tracks, Week 7 Tankman stage assets, and Spaghetti stage/character assets exist and parse cleanly', () => {
  const gunsCfg = getSongConfig('guns');
  assert.equal(gunsCfg.bpm, 185);
  assert.equal(gunsCfg.stage, 'tankman-battlefield');
  assert.equal(gunsCfg.playerChar, 'bf');
  assert.equal(gunsCfg.opponentChar, 'tankman');
  assert.deepEqual(gunsCfg.difficulties, ['easy', 'normal', 'hard']);
  assert.equal(gunsCfg.tracks.length, 3);
  for (const tr of gunsCfg.tracks) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${tr.url}`)), `Missing guns track: ${tr.url}`);
  }
  const gunsRaw = parseJsonWithBom<RawChartJson>(
    fs.readFileSync(path.resolve(process.cwd(), `public${gunsCfg.chartUrl}`), 'utf8')
  );
  const gunsHard = parseChartJson(gunsRaw, 'hard', gunsCfg.bpm);
  assert.equal(gunsHard.notes.length, 903);

  const stressBfCfg = getSongConfig('stress-bf');
  assert.equal(stressBfCfg.bpm, 178);
  assert.equal(stressBfCfg.stage, 'tankman-battlefield');
  assert.equal(stressBfCfg.playerChar, 'bf-holding-gf');
  assert.equal(stressBfCfg.opponentChar, 'tankman');
  assert.deepEqual(stressBfCfg.difficulties, ['easy', 'normal', 'hard']);
  assert.equal(stressBfCfg.tracks.length, 3);
  for (const tr of stressBfCfg.tracks) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${tr.url}`)), `Missing stress-bf track: ${tr.url}`);
  }
  const stressBfRaw = parseJsonWithBom<RawChartJson>(
    fs.readFileSync(path.resolve(process.cwd(), `public${stressBfCfg.chartUrl}`), 'utf8')
  );
  const stressBfHard = parseChartJson(stressBfRaw, 'hard', stressBfCfg.bpm);
  assert.equal(stressBfHard.notes.length, 905);

  for (const url of [...Object.values(TANK7_IMAGE_URLS), ...Object.values(TANK7_XML_URLS)]) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${url}`)), `Missing Tank7 asset: ${url}`);
  }

  const gfTankXml = parseSparrowXml(
    fs.readFileSync(path.resolve(process.cwd(), `public${TANK7_XML_URLS.gfTankmen}`), 'utf8')
  );
  assert.ok((gfTankXml.animations[GF_TANKMEN_PREFIXES.dance] ?? []).length > 0);
  assert.ok((gfTankXml.animations[GF_TANKMEN_PREFIXES.cry] ?? []).length > 0);

  const bfAndGfXml = parseSparrowXml(
    fs.readFileSync(path.resolve(process.cwd(), `public${TANK7_XML_URLS.bfAndGF}`), 'utf8')
  );
  assert.ok((bfAndGfXml.animations[BF_HOLDING_GF_PREFIXES.idle!] ?? []).length > 0);
  assert.ok((bfAndGfXml.animations[BF_HOLDING_GF_PREFIXES.singUP!] ?? []).length > 0);

  for (const url of Object.values(SPAGHETTI_STAGE_IMAGE_URLS)) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${url}`)), `Missing Spaghetti stage img: ${url}`);
  }
  for (const [name, entry] of Object.entries(SPAGHETTI_CHAR_SPARROW_URLS)) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${entry.xml}`)), `Missing ${name} xml`);
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${entry.png}`)), `Missing ${name} png`);
  }
});

test('SPAGHETTI song in BF Mix parses all 3 charts, embedded & external events, 8 atlases, and Lua step choreography', () => {
  const cfg = getSongConfig('spaghetti');
  assert.equal(cfg.title, 'SPAGHETTI');
  assert.equal(cfg.bpm, 111.5);
  assert.equal(cfg.stage, 'spaghetti-truck');
  assert.equal(cfg.album, 'spaghetti');
  assert.equal(cfg.playerChar, 'bf');
  assert.deepEqual(cfg.difficulties, ['easy', 'normal', 'hard']);
  assert.equal(cfg.defaultDifficulty, 'normal');
  assert.equal(cfg.tracks.length, 1);
  assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${cfg.tracks[0].url}`)));

  const extRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), `public${cfg.eventsUrl!}`), 'utf8')
  ) as PsychEventsJson;
  const extEvents = parsePsychEvents(extRaw);
  assert.ok(extEvents.some((e) => e.e === 'sserafimShow'));
  assert.ok(extEvents.some((e) => e.e === 'Flash Camera'));

  const expectedCounts: Record<'easy' | 'normal' | 'hard', number> = {
    easy: 435,
    normal: 558,
    hard: 706,
  };
  for (const [diff, count] of Object.entries(expectedCounts) as Array<['easy' | 'normal' | 'hard', number]>) {
    const url = cfg.chartUrlByDifficulty?.[diff];
    assert.ok(url);
    const raw = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), `public${url}`), 'utf8')
    ) as PsychChartJson;
    const parsed = parseChartJson(raw, diff, cfg.bpm, extEvents);
    assert.equal(parsed.bpm, 111.5);
    assert.equal(parsed.notes.length, count);
    assert.equal(parsed.playerNoteCount, count, `All SPAGHETTI ${diff} notes should map to player side`);
    assert.equal(parsed.opponentNoteCount, 0);
    const kinds = new Set(parsed.notes.map((n) => n.kind).filter(Boolean));
    assert.ok(kinds.has('sakura-joint'));
    assert.ok(kinds.has('sakura-bf1'));
    assert.ok(kinds.has('sakura-bf2'));
    assert.ok(parsed.events.some((e) => e.e === 'sserafimSing'));
    assert.ok(parsed.events.some((e) => e.e === 'sserafimKick'));
    assert.ok(parsed.events.some((e) => e.e === 'sserafimShow'));
  }

  // Verify all 7 new Spaghetti Sparrow XML atlases load with required animation prefixes
  const loadSparrow = (u: { xml: string }) =>
    parseSparrowXml(fs.readFileSync(path.resolve(process.cwd(), `public${u.xml}`), 'utf8'));

  const yunjinAtlas = loadSparrow(SPAGHETTI_CHAR_SPARROW_URLS.yunjin);
  assert.ok(yunjinAtlas.animations['idle']?.length);
  assert.ok(yunjinAtlas.animations['kick a']?.length);
  assert.ok(yunjinAtlas.animations['kick b']?.length);

  const sakuraAtlas = loadSparrow(SPAGHETTI_CHAR_SPARROW_URLS.sakura);
  assert.ok(sakuraAtlas.animations['idle']?.length);
  assert.ok(sakuraAtlas.animations['joint left']?.length);
  assert.ok(sakuraAtlas.animations['joint left miss']?.length);
  assert.ok(sakuraAtlas.animations['bf up a']?.length);
  assert.ok(sakuraAtlas.animations['bf up b']?.length);
  assert.ok(sakuraAtlas.animations['sakura down']?.length);

  const sakuraAloneAtlas = loadSparrow(SPAGHETTI_CHAR_SPARROW_URLS.sakuraAlone);
  assert.ok(sakuraAloneAtlas.animations['idle']?.length);

  const chaewonAtlas = loadSparrow(SPAGHETTI_CHAR_SPARROW_URLS.chaewon);
  assert.ok(chaewonAtlas.animations['idle']?.length);

  const eunchaeAtlas = loadSparrow(SPAGHETTI_CHAR_SPARROW_URLS.eunchae);
  assert.ok(eunchaeAtlas.animations['idle']?.length);

  const kazuhaAtlas = loadSparrow(SPAGHETTI_CHAR_SPARROW_URLS.kazuha);
  assert.ok(kazuhaAtlas.animations['idle']?.length);

  const gfTruckAtlas = loadSparrow(SPAGHETTI_CHAR_SPARROW_URLS.gfTruck);
  assert.ok(gfTruckAtlas.animations['dance left']?.length);
  assert.ok(gfTruckAtlas.animations['dance right']?.length);

  // Verify Lua step gates (fog, kick_and_getup, sserafim_appear, black_screen, end1/end2)
  const stepMs = 60000 / 111.5 / 4;
  const st = createInitialSpaghettiAnimState(true);
  stepSpaghettiAnimState(st, 0.016, 0, 111.5);
  assert.equal(st.fogAlpha, 1);
  assert.equal(st.bfVisible, false);
  assert.equal(st.gfVisible, false);
  assert.equal(st.kickPhase, 'static');
  assert.equal(st.doorAlpha, 0);

  stepSpaghettiAnimState(st, 0.016, 10 * stepMs, 111.5);
  assert.equal(st.kickPhase, 'kick1');
  assert.equal(st.bfVisible, false);
  assert.equal(st.doorAlpha, 1);

  stepSpaghettiAnimState(st, 0.016, 20 * stepMs, 111.5);
  assert.equal(st.kickPhase, 'kick2');
  assert.equal(st.bfVisible, true);
  assert.equal(st.gfVisible, true);
  assert.equal(st.doorAlpha, 0);

  stepSpaghettiAnimState(st, 0.016, 40 * stepMs, 111.5);
  assert.equal(st.yunjinVisible, true);
  assert.equal(st.kazuhaVisible, false);

  stepSpaghettiAnimState(st, 0.016, 101 * stepMs, 111.5);
  assert.equal(st.kazuhaVisible, true);
  assert.equal(st.chaewonVisible, false);

  stepSpaghettiAnimState(st, 0.016, 167 * stepMs, 111.5);
  assert.equal(st.chaewonVisible, true);
  assert.equal(st.eunchaeVisible, false);

  stepSpaghettiAnimState(st, 0.016, 227 * stepMs, 111.5);
  assert.equal(st.eunchaeVisible, true);
  assert.equal(st.fogAlpha, 0);

  stepSpaghettiAnimState(st, 0.016, 463.5 * stepMs, 111.5);
  assert.equal(st.blackout, true);
  stepSpaghettiAnimState(st, 0.016, 466 * stepMs, 111.5);
  assert.equal(st.blackout, false);
  stepSpaghettiAnimState(st, 0.016, 477 * stepMs, 111.5);
  assert.equal(st.blackout, true);
  stepSpaghettiAnimState(st, 0.016, 480 * stepMs, 111.5);
  assert.equal(st.blackout, false);
  assert.equal(st.showEnd1, false);
  assert.equal(st.showEnd2, false);

  stepSpaghettiAnimState(st, 0.016, 1245 * stepMs, 111.5);
  assert.equal(st.showEnd1, true);
  assert.equal(st.showEnd2, false);

  stepSpaghettiAnimState(st, 0.016, 1274 * stepMs, 111.5);
  assert.equal(st.showEnd1, true);
  assert.equal(st.showEnd2, true);
});

test('SPAGHETTI (Pico Mix) song config, tracks, events-(Pico), PICO_all-in-one_assets atlas, and Pico Lua gates', () => {
  const cfg = getSongConfig('spaghetti-pico');
  assert.equal(cfg.title, 'SPAGHETTI (PICO MIX)');
  assert.equal(cfg.bpm, 111.5);
  assert.equal(cfg.stage, 'spaghetti-truck');
  assert.equal(cfg.album, 'spaghetti');
  assert.equal(cfg.playerChar, 'pico');
  assert.equal(cfg.tracks.length, 2);
  for (const t of cfg.tracks) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${t.url}`)), `Missing track: ${t.url}`);
  }

  const extRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), `public${cfg.eventsUrl!}`), 'utf8')
  ) as PsychEventsJson;
  const extEvents = parsePsychEvents(extRaw);
  assert.ok(extEvents.some((e) => e.e === 'sserafimSing-(Pico)'));
  assert.ok(extEvents.some((e) => e.e === 'sserafimBeautiful-(Pico)'));
  assert.ok(extEvents.some((e) => e.e === 'sserafimKick'));
  assert.ok(extEvents.some((e) => e.e === 'sserafimEnd'));

  assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${PICO_ALL_IN_ONE_URLS.xml}`)));
  assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${PICO_ALL_IN_ONE_URLS.png}`)));
  const picoAtlas = parseSparrowXml(
    fs.readFileSync(path.resolve(process.cwd(), `public${PICO_ALL_IN_ONE_URLS.xml}`), 'utf8')
  );
  for (const anim of [
    'Pico Idle Dance',
    'Pico NOTE LEFT',
    'Pico Down Note',
    'pico Up note',
    'Pico Note Right',
    'Pico Left Alt',
    'Pico Down Alt',
    'Pico Up Alt',
    'Pico Right Alt',
    'Pico NOTE LEFT miss',
    'Pico Down Note MISS',
    'pico Up note miss',
    'Pico Note Right Miss',
    'Pico HEY!!',
  ]) {
    assert.ok(picoAtlas.animations[anim]?.length, `Missing Pico anim: ${anim}`);
  }

  const stepMs = 60000 / 111.5 / 4;
  const st = createInitialSpaghettiAnimState(true, true);
  assert.equal(st.isPicoMix, true);
  assert.equal(st.introFadeAlpha, 1);

  stepSpaghettiAnimState(st, 0.016, stepMs + 500, 111.5);
  assert.ok(st.introFadeAlpha < 0.6 && st.introFadeAlpha > 0.4);
  stepSpaghettiAnimState(st, 0.016, stepMs + 1200, 111.5);
  assert.equal(st.introFadeAlpha, 0);

  stepSpaghettiAnimState(st, 0.016, 1245 * stepMs, 111.5);
  assert.equal(st.showEnd1, false);
  assert.equal(st.endFade, 0);
  stepSpaghettiAnimState(st, 0.016, 1255 * stepMs, 111.5);
  assert.ok(st.endFade > 0);
  assert.equal(st.showEnd1, false);
  assert.equal(st.showEnd2, false);
});

test('NERVES (Pico Mix) song config, tracks, 3 charts, Garcello stage layers, 5 Sparrow atlases, and events choreography', () => {
  const cfg = getSongConfig('nerves-pico');
  assert.equal(cfg.title, 'NERVES (PICO MIX)');
  assert.equal(cfg.bpm, 100);
  assert.equal(cfg.stage, 'garcello-alley');
  assert.equal(cfg.playerChar, 'pico');
  assert.equal(cfg.opponentChar, 'garcello');
  assert.equal(cfg.tracks.length, 3);
  for (const t of cfg.tracks) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${t.url}`)), `Missing nerves track: ${t.url}`);
  }

  for (const url of Object.values(GARCELLO_STAGE_IMAGE_URLS)) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${url}`)), `Missing Garcello stage img: ${url}`);
  }
  for (const [name, entry] of Object.entries(GARCELLO_CHAR_SPARROW_URLS)) {
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${entry.xml}`)), `Missing ${name} xml`);
    assert.ok(fs.existsSync(path.resolve(process.cwd(), `public${entry.png}`)), `Missing ${name} png`);
  }

  const extRaw = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), `public${cfg.eventsUrl!}`), 'utf8')
  ) as PsychEventsJson;
  const extEvents = parsePsychEvents(extRaw);
  assert.ok(extEvents.some((e) => e.e === 'Change Character'));
  assert.ok(extEvents.some((e) => e.e === 'Play Animation'));
  assert.ok(extEvents.some((e) => e.e === 'Philly Glow Recreation'));
  assert.ok(extEvents.some((e) => e.e === 'Turn Lights'));

  for (const diff of ['easy', 'normal', 'hard'] as const) {
    const url = cfg.chartUrlByDifficulty?.[diff];
    assert.ok(url);
    const raw = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), `public${url}`), 'utf8')
    ) as PsychChartJson;
    const parsed = parseChartJson(raw, diff, cfg.bpm, extEvents);
    assert.equal(parsed.bpm, 100);
    assert.ok(parsed.playerNoteCount > 100);
    assert.ok(parsed.opponentNoteCount > 100);
  }

  // Verify all 5 Sparrow XMLs load required animations
  const loadXml = (u: { xml: string }) =>
    parseSparrowXml(fs.readFileSync(path.resolve(process.cwd(), `public${u.xml}`), 'utf8'));
  const gAtlas = loadXml(GARCELLO_CHAR_SPARROW_URLS.garcello);
  assert.ok(gAtlas.animations['garcello idle dance']?.length);
  const gtAtlas = loadXml(GARCELLO_CHAR_SPARROW_URLS.garcelloTired);
  assert.ok(gtAtlas.animations['garcellotired cough']?.length);
  const nAtlas = loadXml(GARCELLO_CHAR_SPARROW_URLS.nene);
  assert.ok(nAtlas.animations['nene Idle Dance']?.length);
  assert.ok(nAtlas.animations['nene Laughing']?.length);
  assert.ok(nAtlas.animations['nene Cheering']?.length);
  const pAtlas = loadXml(GARCELLO_CHAR_SPARROW_URLS.picoAssets);
  assert.ok(pAtlas.animations['pico shoots']?.length);
  assert.ok(pAtlas.animations['Pico HEY!! Pose!']?.length);
  const paAtlas = loadXml(GARCELLO_CHAR_SPARROW_URLS.picoAllInOne);
  assert.ok(paAtlas.animations['Pico Reload']?.length);
  assert.ok(paAtlas.animations['shit']?.length);

  // Verify event choreography state transitions
  const st = createInitialGarcelloAnimState();
  triggerNervesEvent(st, 'Play Animation', 'shoot', 'bf', true);
  assert.equal(st.picoLabel, 'pico shoots');
  triggerNervesEvent(st, 'Change Character', 'BF', 'pico_all-in-one', true);
  assert.equal(st.picoSheet, 'pico-all-in-one');
  triggerNervesEvent(st, 'Change Character', 'Dad', 'Garcellotired', true);
  assert.equal(st.garcelloVariant, 'tired');
  triggerGarcelloSing(st, 1, 0.35, true);
  assert.equal(st.garcelloLabel, 'garcellotired cough');
  triggerNervesEvent(st, 'Turn Lights', 'off', '', true);
  assert.equal(st.lightsOff, true);
  triggerNervesEvent(st, 'Philly Glow Recreation', '1', '', true);
  assert.equal(st.phillyGlowActive, true);
  triggerNervesEvent(st, 'Philly Glow Recreation', '0', '', true);
  assert.equal(st.phillyGlowActive, false);
  triggerNervesPicoSing(st, 2, 0.4, 'Hey!', false);
  assert.equal(st.neneLabel, 'nene Cheering');
});


