import type { Difficulty, OpponentCharId, PlayerCharId, RawChartJson, StageId } from './types';
import type { PsychChartJson } from './chartParser';

export interface CustomModRecord {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  stage: StageId;
  playerChar: PlayerCharId;
  opponentChar: OpponentCharId;
  difficulties: Difficulty[];
  defaultDifficulty: Difficulty;
  chartJson: RawChartJson | PsychChartJson;
  instBlob: Blob | null;
  playerVoicesBlob: Blob | null;
  opponentVoicesBlob: Blob | null;
  instFileName?: string;
  playerVoicesFileName?: string;
  opponentVoicesFileName?: string;
  chartFileName?: string;
  createdAt: number;
}

export interface CustomModSummary {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  stage: StageId;
  playerChar: PlayerCharId;
  opponentChar: OpponentCharId;
  difficulties: Difficulty[];
  defaultDifficulty: Difficulty;
  hasInst: boolean;
  hasPlayerVoices: boolean;
  hasOpponentVoices: boolean;
  createdAt: number;
}

const DB_NAME = 'fnf-custom-mods-v1';
const DB_VERSION = 1;
const STORE_NAME = 'mods';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('No se pudo abrir la base local de mods'));
  });
}

export async function listCustomMods(): Promise<CustomModSummary[]> {
  try {
    const db = await openDb();
    const records = await new Promise<CustomModRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as CustomModRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return records
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((r) => ({
        id: r.id,
        title: r.title,
        artist: r.artist,
        bpm: r.bpm,
        stage: r.stage,
        playerChar: r.playerChar,
        opponentChar: r.opponentChar,
        difficulties: r.difficulties,
        defaultDifficulty: r.defaultDifficulty,
        hasInst: Boolean(r.instBlob),
        hasPlayerVoices: Boolean(r.playerVoicesBlob),
        hasOpponentVoices: Boolean(r.opponentVoicesBlob),
        createdAt: r.createdAt,
      }));
  } catch {
    return [];
  }
}

export async function getCustomMod(id: string): Promise<CustomModRecord | null> {
  const db = await openDb();
  const record = await new Promise<CustomModRecord | null>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve((req.result as CustomModRecord | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return record;
}

export async function saveCustomMod(record: CustomModRecord): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('No se pudo guardar el mod'));
  });
  db.close();
}

export async function deleteCustomMod(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('No se pudo eliminar el mod'));
  });
  db.close();
}

export function detectChartDifficulties(
  chartJson: RawChartJson | PsychChartJson
): { difficulties: Difficulty[]; defaultDifficulty: Difficulty; detectedBpm?: number; detectedTitle?: string } {
  const validDiffs: Difficulty[] = ['easy', 'normal', 'hard', 'erect', 'nightmare'];
  if (!('notes' in chartJson) && 'song' in chartJson && chartJson.song) {
    const bpm = typeof chartJson.song.bpm === 'number' && chartJson.song.bpm > 0 ? chartJson.song.bpm : undefined;
    const title = typeof chartJson.song.song === 'string' && chartJson.song.song.trim() ? chartJson.song.song.trim() : undefined;
    return { difficulties: ['hard'], defaultDifficulty: 'hard', detectedBpm: bpm, detectedTitle: title };
  }
  const noteKeys = Object.keys((chartJson as RawChartJson).notes ?? {}).filter((k): k is Difficulty =>
    validDiffs.includes(k as Difficulty)
  );
  const difficulties: Difficulty[] = noteKeys.length > 0 ? noteKeys : ['hard'];
  const defaultDifficulty: Difficulty = difficulties.includes('erect')
    ? 'erect'
    : difficulties.includes('hard')
    ? 'hard'
    : difficulties[0];
  return { difficulties, defaultDifficulty };
}
