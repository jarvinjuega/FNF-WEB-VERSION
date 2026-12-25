import type { Difficulty, GameplayNote, LaneIndex, ParsedChart, RawChartEvent, RawChartJson } from './types';

export const BLAMMED_ERECT_BPM = 170;
export const BLAMMED_ERECT_BEAT_MS = 60000 / BLAMMED_ERECT_BPM; // 352.941176ms
export const BLAMMED_ERECT_STEP_MS = BLAMMED_ERECT_BEAT_MS / 4; // 88.235294ms
export const DARNELL_ERECT_BPM = 155;
export const TWO_HOT_BPM = 182;
export const MILF_PICO_BPM = 180;

export interface PsychSectionNote {
  0: number;
  1: number;
  2?: number;
  3?: string;
}

export interface PsychSection {
  mustHitSection?: boolean;
  sectionNotes?: Array<number[] | (number | string)[]>;
}

export interface PsychChartJson {
  song: {
    song?: string;
    bpm?: number;
    speed?: number;
    notes?: PsychSection[];
    events?: Array<[number, Array<[string, string?, string?]>]>;
  };
}

export interface PsychEventsJson {
  song?: {
    events?: Array<[number, Array<[string, string?, string?]>]>;
  };
}

/**
 * Converts a Psych Engine `events.json` file into normalized `RawChartEvent[]`.
 * Handles "Set Camera Target", "Set Camera Zoom", and "Set Camera Bop".
 */
export function parsePsychEvents(raw?: PsychEventsJson | null): RawChartEvent[] {
  const list = raw?.song?.events;
  if (!Array.isArray(list)) return [];
  const out: RawChartEvent[] = [];
  for (const entry of list) {
    if (!Array.isArray(entry) || entry.length < 2) continue;
    const t = Number(entry[0]);
    const evs = entry[1];
    if (!Number.isFinite(t) || !Array.isArray(evs)) continue;
    for (const item of evs) {
      if (!Array.isArray(item) || typeof item[0] !== 'string') continue;
      const name = item[0].trim();
      const v1 = String(item[1] ?? '').trim();
      const v2 = String(item[2] ?? '').trim();
      if (name === 'Set Camera Target' || name === 'Focus Camera') {
        const lower = v1.toLowerCase();
        const charIdx =
          v1 === '-1' || lower.startsWith('gf') || lower.startsWith('center')
            ? 2
            : lower.startsWith('bf') || lower.startsWith('player')
            ? 0
            : 1;
        out.push({ t, e: 'FocusCamera', v: { char: charIdx } });
      } else if (name === 'Set Camera Zoom' || name === 'Set Cam Zoom' || name === 'Zoom') {
        const zoomNum = Number(v1.split(',')[0]);
        if (Number.isFinite(zoomNum) && zoomNum > 0.2 && zoomNum < 3) {
          out.push({ t, e: 'ZoomCamera', v: { zoom: zoomNum } });
        }
      } else if (name === 'Set Camera Bop' || name === 'Change Camera Bop') {
        const intensity = Number(v1);
        const rate = Number(v2);
        out.push({
          t,
          e: 'SetCameraBop',
          v: {
            intensity: Number.isFinite(intensity) ? intensity : 1,
            rate: Number.isFinite(rate) && rate > 0 ? rate : 4,
          },
        });
      } else if (name === 'Camera Flash' || name === 'Flash Camera') {
        out.push({ t, e: 'Flash Camera', v: { value1: v1, value2: v2 } });
      } else if (
        name.startsWith('sserafim') ||
        name === 'Play Animation' ||
        name === 'Change Character' ||
        name === 'Hey!' ||
        name === 'Turn Lights' ||
        name === 'FlashLight Event' ||
        name === 'Philly Glow Recreation' ||
        name === 'Add Camera Zoom'
      ) {
        out.push({ t, e: name, v: { value1: v1, value2: v2 } });
      }
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

/**
 * Parses a V-Slice (FNF v0.8+) OR Psych Engine chart JSON for the chosen difficulty.
 * Lane convention verified against audio tracks:
 *   d = 0..3 -> Player (right strumline: BF in Blammed Erect / 2Hot BF Mix, Pico in 2Hot / Darnell / Darnell Erect / MILF Pico)
 *   d = 4..7 -> Opponent (left strumline: Pico in Blammed Erect, Darnell in 2Hot / Darnell / Darnell Erect / 2Hot BF Mix, Mom in MILF Pico)
 */
export function parseChartJson(
  raw: RawChartJson | PsychChartJson,
  difficulty: Difficulty,
  bpm = BLAMMED_ERECT_BPM,
  extraEvents?: RawChartEvent[]
): ParsedChart {
  // Handle Psych Engine legacy format cleanly (used by Darnell Erect and user-uploaded mods!)
  if (!('notes' in raw) && 'song' in raw && raw.song && Array.isArray(raw.song.notes)) {
    const pSong = raw.song;
    const effBpm = typeof pSong.bpm === 'number' && pSong.bpm > 0 ? pSong.bpm : bpm;
    const scrollSpeed = typeof pSong.speed === 'number' && pSong.speed > 0 ? pSong.speed : 2.5;
    const notes: GameplayNote[] = [];
    const events: RawChartEvent[] = [];
    let playerNoteCount = 0;
    let opponentNoteCount = 0;
    let lastNoteTimeMs = 0;
    let id = 0;
    const rawItems: Array<{ t: number; d: LaneIndex; side: 'player' | 'opponent'; l: number; kind?: string }> = [];
    let secTimeMs = 0;
    const beatMs = 60000 / effBpm;
    const hasExternalFocus = Boolean(extraEvents?.some((ev) => ev.e === 'FocusCamera'));

    for (const sec of pSong.notes ?? []) {
      const mustHit = Boolean(sec.mustHitSection);
      if (!hasExternalFocus) {
        events.push({ t: secTimeMs, e: 'FocusCamera', v: { char: mustHit ? 0 : 1 } });
      }
      secTimeMs += beatMs * 4;
      for (const sn of sec.sectionNotes ?? []) {
        const t = Number(sn[0]);
        const rawLane = Number(sn[1]);
        const l = Number(sn[2] ?? 0);
        const kind = typeof sn[3] === 'string' && sn[3] ? sn[3] : undefined;
        if (!Number.isFinite(t) || !Number.isFinite(rawLane) || rawLane < 0) continue;
        const inFirstHalf = rawLane < 4;
        const side: 'player' | 'opponent' = mustHit
          ? inFirstHalf
            ? 'player'
            : 'opponent'
          : inFirstHalf
          ? 'opponent'
          : 'player';
        const d = (rawLane % 4) as LaneIndex;
        const len = Number.isFinite(l) && l > 0 ? l : 0;
        rawItems.push({ t, d, side, l: len, kind });
      }
    }

    const embeddedEvents = Array.isArray(pSong.events)
      ? parsePsychEvents({ song: { events: pSong.events } })
      : [];
    if (embeddedEvents.length > 0) {
      events.push(...embeddedEvents);
    }
    if (extraEvents && extraEvents.length > 0) {
      events.push(...extraEvents);
    }
    if (events.length > 1) {
      events.sort((a, b) => a.t - b.t);
    }

    rawItems.sort((a, b) => a.t - b.t || a.d - b.d);
    for (const item of rawItems) {
      if (item.side === 'opponent') opponentNoteCount++;
      else playerNoteCount++;
      const endMs = item.t + item.l;
      if (endMs > lastNoteTimeMs) lastNoteTimeMs = endMs;
      notes.push({
        id: id++,
        t: item.t,
        d: item.d,
        side: item.side,
        l: item.l,
        kind: item.kind,
        hit: false,
        missed: false,
        holding: false,
        holdCompleted: item.l === 0,
        holdProgressMs: 0,
        holdBroken: false,
      });
    }

    return {
      difficulty,
      scrollSpeed,
      bpm: effBpm,
      beatMs,
      events,
      notes,
      playerNoteCount,
      opponentNoteCount,
      lastNoteTimeMs,
    };
  }

  const vRaw = raw as RawChartJson;
  const noteMap = vRaw.notes && typeof vRaw.notes === 'object' ? vRaw.notes : {};
  const availableKeys = Object.keys(noteMap);
  const fallbackKey = noteMap['erect']
    ? 'erect'
    : noteMap['hard']
    ? 'hard'
    : availableKeys[0];
  const rawNotes = Array.isArray(noteMap[difficulty])
    ? noteMap[difficulty]
    : fallbackKey && Array.isArray(noteMap[fallbackKey])
    ? noteMap[fallbackKey]
    : [];
  const scrollSpeed =
    vRaw.scrollSpeed?.[difficulty] ?? (fallbackKey ? vRaw.scrollSpeed?.[fallbackKey] : undefined) ?? 2.5;

  const sortedNotes = [...rawNotes]
    .filter((n) => n && Number.isFinite(n.t) && Number.isFinite(n.d))
    .sort((a, b) => a.t - b.t || a.d - b.d);

  const notes: GameplayNote[] = [];
  let playerNoteCount = 0;
  let opponentNoteCount = 0;
  let lastNoteTimeMs = 0;

  for (let i = 0; i < sortedNotes.length; i++) {
    const n = sortedNotes[i];
    const isOpponent = n.d >= 4;
    const lane = (n.d % 4) as LaneIndex;
    const len = typeof n.l === 'number' && n.l > 0 ? n.l : 0;

    if (isOpponent) opponentNoteCount++;
    else playerNoteCount++;

    const endMs = n.t + len;
    if (endMs > lastNoteTimeMs) lastNoteTimeMs = endMs;

    notes.push({
      id: i,
      t: n.t,
      d: lane,
      side: isOpponent ? 'opponent' : 'player',
      l: len,
      kind: typeof n.k === 'string' ? n.k : undefined,
      hit: false,
      missed: false,
      holding: false,
      holdCompleted: len === 0,
      holdProgressMs: 0,
      holdBroken: false,
    });
  }

  const events: RawChartEvent[] = [...(Array.isArray(vRaw.events) ? vRaw.events : [])].sort((a, b) => a.t - b.t);
  const beatMs = 60000 / bpm;

  return {
    difficulty,
    scrollSpeed,
    bpm,
    beatMs,
    events,
    notes,
    playerNoteCount,
    opponentNoteCount,
    lastNoteTimeMs,
  };
}

export interface CameraEventState {
  focusChar: 'bf' | 'pico' | 'center';
  targetZoom: number;
  bopIntensity: number;
  bopRate: number; // in beats
}

/**
 * Evaluates FocusCamera, ZoomCamera, and SetCameraBop events up to `songTimeMs`.
 */
export function evaluateCameraEvents(
  events: RawChartEvent[],
  songTimeMs: number
): CameraEventState {
  let focusChar: 'bf' | 'pico' | 'center' = 'pico';
  let targetZoom = 1.0;
  let bopIntensity = 0.6;
  let bopRate = 4;

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.t > songTimeMs) break;

    if (ev.e === 'FocusCamera') {
      const rawV = ev.v as unknown;
      const rawChar =
        typeof rawV === 'number' || typeof rawV === 'string'
          ? rawV
          : (rawV as Record<string, string | number> | null | undefined)?.char;
      const charVal = Number(rawChar ?? 1);
      if (charVal === 0) focusChar = 'bf';
      else if (charVal === 2) focusChar = 'center';
      else focusChar = 'pico';
    } else if (ev.e === 'ZoomCamera') {
      const rawV = ev.v as unknown;
      const rawZoom =
        typeof rawV === 'number' || typeof rawV === 'string'
          ? rawV
          : (rawV as Record<string, string | number> | null | undefined)?.zoom;
      const zoomVal = Number(rawZoom ?? 1);
      if (Number.isFinite(zoomVal) && zoomVal > 0.5 && zoomVal < 2) {
        targetZoom = zoomVal;
      }
    } else if (ev.e === 'SetCameraBop') {
      const intensity = Number(ev.v?.intensity ?? 1);
      const rate = Number(ev.v?.rate ?? 4);
      if (Number.isFinite(intensity)) bopIntensity = intensity;
      if (Number.isFinite(rate) && rate > 0) bopRate = rate;
    }
  }

  return { focusChar, targetZoom, bopIntensity, bopRate };
}

export interface CinematicEventState {
  lyricText: string;
  lyricSinceMs: number;
  letterbox: boolean;
  round2Storm: boolean;
  round2StartMs: number;
}

/**
 * Evaluates continuous lyric, letterbox, and Round 2 storm events for 2Hot (BF Mix).
 */
export function evaluateCinematicEvents(
  events: RawChartEvent[],
  songTimeMs: number
): CinematicEventState {
  let lyricText = '';
  let lyricSinceMs = 0;
  let letterbox = false;
  let round2Storm = false;
  let round2StartMs = 0;

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.t > songTimeMs) break;

    if (ev.e === 'lyrics') {
      const val = String(ev.v?.value1 ?? '').trim();
      if (val !== lyricText) {
        lyricText = val;
        lyricSinceMs = ev.t;
      }
    } else if (ev.e === 'CinimaticNotes') {
      const val = String(ev.v?.value1 ?? '').toLowerCase();
      letterbox = val === 'true';
    } else if (ev.e === 'Change Character') {
      const target = String(ev.v?.value2 ?? '').toLowerCase();
      if (target.includes('2hot')) {
        if (!round2Storm) {
          round2Storm = true;
          round2StartMs = ev.t;
        }
      }
    }
  }

  return { lyricText, lyricSinceMs, letterbox, round2Storm, round2StartMs };
}

export function songTimeToBeat(songTimeMs: number, bpm = BLAMMED_ERECT_BPM): number {
  return (songTimeMs / 60000) * bpm;
}
