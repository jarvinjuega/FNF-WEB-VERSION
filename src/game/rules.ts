import type { GameplayNote, Judgment, LaneIndex, RankGrade, RatingCounts } from './types';

export const MAX_HEALTH = 2.0;
export const START_HEALTH = 1.0;

/**
 * Authentic FNF-inspired hit windows in milliseconds (absolute difference).
 */
export const HIT_WINDOWS = {
  sick: 48,
  good: 95,
  bad: 138,
  shit: 168,
  missAfter: 185,
} as const;

export const JUDGMENT_SCORES: Record<Judgment, number> = {
  sick: 350,
  good: 200,
  bad: 100,
  shit: 50,
  miss: -10,
};

export const JUDGMENT_ACCURACY_WEIGHT: Record<Judgment, number> = {
  sick: 1.0,
  good: 0.78,
  bad: 0.45,
  shit: 0.2,
  miss: 0.0,
};

export const JUDGMENT_HEALTH_DELTA: Record<Judgment, number> = {
  sick: 0.048,
  good: 0.032,
  bad: 0.006,
  shit: -0.025,
  miss: -0.115,
};

export const GHOST_MISS_HEALTH_DELTA = -0.055;
export const HOLD_HEAL_PER_SEC = 0.075;
export const HOLD_SCORE_PER_SEC = 220;

export function judgeTimingOffset(absDiffMs: number): Judgment | null {
  if (absDiffMs <= HIT_WINDOWS.sick) return 'sick';
  if (absDiffMs <= HIT_WINDOWS.good) return 'good';
  if (absDiffMs <= HIT_WINDOWS.bad) return 'bad';
  if (absDiffMs <= HIT_WINDOWS.shit) return 'shit';
  return null;
}

export function clampHealth(value: number): number {
  if (value <= 0) return 0;
  if (value >= MAX_HEALTH) return MAX_HEALTH;
  return value;
}

export function applyHealthDelta(current: number, delta: number): number {
  return clampHealth(current + delta);
}

export function isPlayerDead(health: number): boolean {
  return health <= 0;
}

export function calculateAccuracy(ratings: RatingCounts): number {
  const total =
    ratings.sick + ratings.good + ratings.bad + ratings.shit + ratings.miss;
  if (total === 0) return 100;

  const weighted =
    ratings.sick * JUDGMENT_ACCURACY_WEIGHT.sick +
    ratings.good * JUDGMENT_ACCURACY_WEIGHT.good +
    ratings.bad * JUDGMENT_ACCURACY_WEIGHT.bad +
    ratings.shit * JUDGMENT_ACCURACY_WEIGHT.shit +
    ratings.miss * JUDGMENT_ACCURACY_WEIGHT.miss;

  return Math.max(0, Math.min(100, (weighted / total) * 100));
}

export function calculateRank(accuracy: number, misses: number): RankGrade {
  if (accuracy >= 98 && misses === 0) return 'S+';
  if (accuracy >= 92) return 'S';
  if (accuracy >= 84) return 'A';
  if (accuracy >= 72) return 'B';
  if (accuracy >= 60) return 'C';
  if (accuracy >= 45) return 'D';
  return 'F';
}

export interface HitMatchResult {
  note: GameplayNote;
  judgment: Judgment;
  diffMs: number;
}

export type NoteSide = 'player' | 'opponent';

/**
 * Finds the earliest unhit, unmissed note on `lane` for `side` within the hit window.
 */
export function findBestNoteHit(
  notes: GameplayNote[],
  lane: LaneIndex,
  songTimeMs: number,
  side: NoteSide = 'player'
): HitMatchResult | null {
  let bestNote: GameplayNote | null = null;
  let bestDiff = Infinity;

  for (let i = 0; i < notes.length; i++) {
    const n = notes[i];
    if (n.side !== side || n.hit || n.missed || n.d !== lane) continue;
    const diff = n.t - songTimeMs;
    if (diff > HIT_WINDOWS.shit) {
      // Notes are sorted by timestamp, so we can stop scanning ahead.
      break;
    }
    const absDiff = Math.abs(diff);
    if (absDiff <= HIT_WINDOWS.shit && absDiff < bestDiff) {
      bestDiff = absDiff;
      bestNote = n;
    }
  }

  if (!bestNote) return null;
  const judgment = judgeTimingOffset(bestDiff);
  if (!judgment) return null;

  return {
    note: bestNote,
    judgment,
    diffMs: bestNote.t - songTimeMs,
  };
}

/**
 * Marks any unhit notes on `side` that passed `missAfter` ms behind the playhead.
 * Returns the newly missed notes in chronological order.
 */
export function collectMissedNotes(
  notes: GameplayNote[],
  songTimeMs: number,
  side: NoteSide = 'player'
): GameplayNote[] {
  const missed: GameplayNote[] = [];
  for (let i = 0; i < notes.length; i++) {
    const n = notes[i];
    if (n.side !== side || n.hit || n.missed) continue;
    if (songTimeMs - n.t > HIT_WINDOWS.missAfter) {
      n.missed = true;
      missed.push(n);
    } else if (n.t > songTimeMs) {
      break;
    }
  }
  return missed;
}

export function collectMissedPlayerNotes(
  notes: GameplayNote[],
  songTimeMs: number
): GameplayNote[] {
  return collectMissedNotes(notes, songTimeMs, 'player');
}

/**
 * Evaluates active sustain hold notes for the given side.
 * Returns incremental score/health gains and count of newly broken holds.
 */
export function stepSideHolds(
  notes: GameplayNote[],
  heldLanes: readonly boolean[],
  songTimeMs: number,
  dtSec: number,
  side: NoteSide = 'player'
): { scoreGain: number; healthGain: number; brokenNotes: GameplayNote[]; completedCount: number } {
  let scoreGain = 0;
  let healthGain = 0;
  const brokenNotes: GameplayNote[] = [];
  let completedCount = 0;

  for (let i = 0; i < notes.length; i++) {
    const n = notes[i];
    if (n.side !== side || !n.holding || n.holdCompleted || n.l <= 0) continue;

    const endMs = n.t + n.l;
    if (songTimeMs >= endMs - 45) {
      n.holding = false;
      n.holdCompleted = true;
      n.holdProgressMs = n.l;
      completedCount++;
      continue;
    }

    if (heldLanes[n.d]) {
      n.holdProgressMs = Math.max(n.holdProgressMs, Math.min(n.l, songTimeMs - n.t));
      scoreGain += HOLD_SCORE_PER_SEC * dtSec;
      healthGain += HOLD_HEAL_PER_SEC * dtSec;
    } else {
      // Allow a brief grace buffer near the very end of the hold tail
      if (endMs - songTimeMs > 120) {
        n.holding = false;
        n.holdBroken = true;
        brokenNotes.push(n);
      } else {
        n.holding = false;
        n.holdCompleted = true;
        completedCount++;
      }
    }
  }

  return { scoreGain, healthGain, brokenNotes, completedCount };
}

export function stepPlayerHolds(
  notes: GameplayNote[],
  heldLanes: readonly boolean[],
  songTimeMs: number,
  dtSec: number
): { scoreGain: number; healthGain: number; brokenNotes: GameplayNote[]; completedCount: number } {
  return stepSideHolds(notes, heldLanes, songTimeMs, dtSec, 'player');
}

export function laneToBfSingAnim(lane: LaneIndex): 'singLEFT' | 'singDOWN' | 'singUP' | 'singRIGHT' {
  switch (lane) {
    case 0:
      return 'singLEFT';
    case 1:
      return 'singDOWN';
    case 2:
      return 'singUP';
    case 3:
      return 'singRIGHT';
  }
}

export function laneToBfMissAnim(lane: LaneIndex): 'missLEFT' | 'missDOWN' | 'missUP' | 'missRIGHT' {
  switch (lane) {
    case 0:
      return 'missLEFT';
    case 1:
      return 'missDOWN';
    case 2:
      return 'missUP';
    case 3:
      return 'missRIGHT';
  }
}

/**
 * When Pico is drawn horizontally flipped (scaleX = -1) on the left facing right,
 * native LEFT leans right on screen and native RIGHT leans left on screen.
 * Swapping LEFT <-> RIGHT keeps screen-space body language matched to the arrow pressed.
 */
export function laneToPicoSingAnim(
  lane: LaneIndex,
  flipped = true
): 'singLEFT' | 'singDOWN' | 'singUP' | 'singRIGHT' {
  if (lane === 1) return 'singDOWN';
  if (lane === 2) return 'singUP';
  if (flipped) {
    return lane === 0 ? 'singRIGHT' : 'singLEFT';
  }
  return lane === 0 ? 'singLEFT' : 'singRIGHT';
}

export function laneToPicoMissAnim(
  lane: LaneIndex,
  flipped = true
): 'missLEFT' | 'missDOWN' | 'missUP' | 'missRIGHT' {
  if (lane === 1) return 'missDOWN';
  if (lane === 2) return 'missUP';
  if (flipped) {
    return lane === 0 ? 'missRIGHT' : 'missLEFT';
  }
  return lane === 0 ? 'missLEFT' : 'missRIGHT';
}

export function computeEffectiveScrollPxPerMs(
  baseChartSpeed: number,
  speedMultiplier: number,
  noteSize: number
): number {
  const clampedMul = Math.max(0.5, Math.min(2.5, speedMultiplier));
  return baseChartSpeed * clampedMul * 0.255 * (noteSize / 76);
}

export function determineTwoPlayerWinner(
  p1Score: number,
  p2Score: number,
  p1Accuracy: number,
  p2Accuracy: number
): 'p1' | 'p2' | 'tie' {
  if (p1Score > p2Score) return 'p1';
  if (p2Score > p1Score) return 'p2';
  if (p1Accuracy > p2Accuracy + 0.05) return 'p1';
  if (p2Accuracy > p1Accuracy + 0.05) return 'p2';
  return 'tie';
}

export function formatSongTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export interface BpmDifficultyTier {
  id: 'facil' | 'media' | 'dificil' | 'extremo' | 'pesadilla';
  label: string;
  stars: number; // 1..5
  bg: string;
  text: string;
}

/**
 * Derives a clear difficulty tier directly from song BPM so players can
 * gauge tempo intensity at a glance in Freeplay.
 */
export function getBpmDifficultyTier(bpm: number): BpmDifficultyTier {
  const safeBpm = Number.isFinite(bpm) ? bpm : 120;
  if (safeBpm < 145) {
    return { id: 'facil', label: 'FÁCIL', stars: 1, bg: '#4ade80', text: '#090814' };
  }
  if (safeBpm < 160) {
    return { id: 'media', label: 'MEDIA', stars: 2, bg: '#38bdf8', text: '#090814' };
  }
  if (safeBpm < 176) {
    return { id: 'dificil', label: 'DIFÍCIL', stars: 3, bg: '#fb923c', text: '#090814' };
  }
  if (safeBpm < 186) {
    return { id: 'extremo', label: 'EXTREMO', stars: 4, bg: '#f43f5e', text: '#ffffff' };
  }
  return { id: 'pesadilla', label: 'PESADILLA', stars: 5, bg: '#7c3aed', text: '#fde047' };
}
