import { useState, type ChangeEvent, type FormEvent } from 'react';
import { FileAudio, FileJson, Play, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  type CustomModRecord,
  type CustomModSummary,
  detectChartDifficulties,
  saveCustomMod,
} from '../game/modStore';
import type { PsychChartJson } from '../game/chartParser';
import type { Difficulty, RawChartJson } from '../game/types';

interface ModsModalProps {
  mods: CustomModSummary[];
  onModsChanged: () => void;
  onPlayMod: (modId: string) => void;
  onDeleteMod: (modId: string) => void;
  onClose: () => void;
}

const STAGE_OPTIONS: Array<{ value: CustomModRecord['stage']; label: string }> = [
  { value: 'main-stage-erect', label: 'Main Stage Erect' },
  { value: 'qt-stage', label: 'QT Alley Erect' },
  { value: 'blissful-stage', label: 'Blissful Alley (Sunset)' },
  { value: 'spooky-mansion-erect', label: 'Spooky Mansion Erect' },
  { value: 'tankman-battlefield-erect', label: 'Tankman Battlefield (Erect)' },
  { value: 'tankman-battlefield', label: 'Tankman Battlefield (Stage 7)' },
  { value: 'spaghetti-truck', label: 'Spaghetti Truck (LE SSERAFIM)' },
  { value: 'garcello-alley', label: 'Garcello Alley (Smoke \'Em Out)' },
  { value: 'philly-streets', label: 'Philly Streets' },
  { value: 'philly-rooftop', label: 'Philly Rooftop' },
  { value: 'limo', label: 'Sunset Limo' },
  { value: 'philly-blazin', label: "Philly Blazin'" },
];

export function ModsModal({
  mods,
  onModsChanged,
  onPlayMod,
  onDeleteMod,
  onClose,
}: ModsModalProps) {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('Mod personalizado');
  const [bpm, setBpm] = useState('160');
  const [stage, setStage] = useState<CustomModRecord['stage']>('philly-streets');
  const [playerChar, setPlayerChar] = useState<CustomModRecord['playerChar']>('pico');
  const [opponentChar, setOpponentChar] = useState<CustomModRecord['opponentChar']>('darnell');

  const [chartFile, setChartFile] = useState<File | null>(null);
  const [chartJson, setChartJson] = useState<RawChartJson | PsychChartJson | null>(null);
  const [difficulties, setDifficulties] = useState<Difficulty[]>(['hard']);
  const [defaultDifficulty, setDefaultDifficulty] = useState<Difficulty>('hard');

  const [metaFileName, setMetaFileName] = useState('');
  const [instFile, setInstFile] = useState<File | null>(null);
  const [playerVoicesFile, setPlayerVoicesFile] = useState<File | null>(null);
  const [opponentVoicesFile, setOpponentVoicesFile] = useState<File | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const readJsonFile = async (file: File) => {
    const text = (await file.text()).replace(/^\uFEFF/, '');
    return JSON.parse(text) as Record<string, unknown>;
  };

  const handleChartUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const parsed = (await readJsonFile(file)) as unknown as RawChartJson | PsychChartJson;
      const hasVSlice = parsed && typeof parsed === 'object' && 'notes' in parsed && parsed.notes && typeof parsed.notes === 'object';
      const hasPsych = parsed && typeof parsed === 'object' && 'song' in parsed && parsed.song && Array.isArray(parsed.song.notes);
      if (!hasVSlice && !hasPsych) {
        throw new Error('Formato no reconocido. Sube un chart JSON de FNF v2 o Psych Engine.');
      }
      const detected = detectChartDifficulties(parsed);
      setChartFile(file);
      setChartJson(parsed);
      setDifficulties(detected.difficulties);
      setDefaultDifficulty(detected.defaultDifficulty);
      if (detected.detectedBpm) setBpm(String(Math.round(detected.detectedBpm)));
      if (detected.detectedTitle && !title.trim()) setTitle(detected.detectedTitle);
      if (!title.trim() && !detected.detectedTitle) {
        setTitle(file.name.replace(/\.json$/i, '').replace(/[-_]+/g, ' ').toUpperCase());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo leer el archivo del chart.');
      setChartFile(null);
      setChartJson(null);
    }
  };

  const handleMetaUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const meta = await readJsonFile(file);
      setMetaFileName(file.name);
      if (typeof meta.songName === 'string' && meta.songName.trim()) {
        setTitle(meta.songName.trim().toUpperCase());
      }
      if (typeof meta.artist === 'string' && meta.artist.trim()) {
        setArtist(meta.artist.trim());
      }
      const timeChanges = meta.timeChanges as Array<{ bpm?: number }> | undefined;
      if (Array.isArray(timeChanges) && typeof timeChanges[0]?.bpm === 'number') {
        setBpm(String(Math.round(timeChanges[0].bpm)));
      }
    } catch {
      setError('No se pudo leer el metadata JSON.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('Escribe un título para el mod.');
      return;
    }
    if (!chartJson) {
      setError('Sube primero el archivo Chart (.json).');
      return;
    }
    const parsedBpm = Number(bpm);
    const safeBpm = Number.isFinite(parsedBpm) && parsedBpm >= 40 && parsedBpm <= 400 ? parsedBpm : 160;

    setSaving(true);
    try {
      const record: CustomModRecord = {
        id: `mod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: title.trim().toUpperCase(),
        artist: artist.trim() || 'Mod personalizado',
        bpm: safeBpm,
        stage,
        playerChar,
        opponentChar,
        difficulties,
        defaultDifficulty,
        chartJson: JSON.parse(JSON.stringify(chartJson)) as RawChartJson | PsychChartJson,
        instBlob: instFile ?? null,
        playerVoicesBlob: playerVoicesFile ?? null,
        opponentVoicesBlob: opponentVoicesFile ?? null,
        chartFileName: chartFile?.name,
        instFileName: instFile?.name,
        playerVoicesFileName: playerVoicesFile?.name,
        opponentVoicesFileName: opponentVoicesFile?.name,
        createdAt: Date.now(),
      };
      await saveCustomMod(record);
      setTitle('');
      setChartFile(null);
      setChartJson(null);
      setMetaFileName('');
      setInstFile(null);
      setPlayerVoicesFile(null);
      setOpponentVoicesFile(null);
      onModsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el mod.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gestor de Mods"
      data-testid="mods-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
    >
      <div className="comic-card relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-[#131126] text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b-[3px] border-[#090814] bg-[#1e1b36] px-6 py-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-[#facc15] ink-outline-sm">
              MODS PERSONALIZADOS
            </h2>
            <p className="text-xs font-semibold text-slate-300">
              Añade tus charts JSON y audios OGG/MP3 (se guardan en este navegador)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mods"
            className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-[#090814] text-slate-200 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 gap-5 overflow-y-auto p-6 md:grid-cols-2">
          {/* Add Mod Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2 font-display text-lg text-[#38bdf8]">
              <Plus className="h-5 w-5" />
              AÑADIR MOD
            </h3>

            <label className="flex flex-col gap-1 text-xs font-bold text-slate-300">
              Título
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Mi Canción Erect"
                className="rounded-xl border-2 border-[#090814] bg-[#0b0a18] px-3 py-2 text-sm font-semibold text-white outline-none focus:border-[#38bdf8]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-xs font-bold text-slate-300">
                Artista
                <input
                  type="text"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder="Artista"
                  className="rounded-xl border-2 border-[#090814] bg-[#0b0a18] px-3 py-2 text-sm font-semibold text-white outline-none focus:border-[#38bdf8]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-bold text-slate-300">
                BPM
                <input
                  type="number"
                  min={40}
                  max={400}
                  value={bpm}
                  onChange={(e) => setBpm(e.target.value)}
                  className="rounded-xl border-2 border-[#090814] bg-[#0b0a18] px-3 py-2 text-sm font-mono-num font-bold text-white outline-none focus:border-[#38bdf8]"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1 text-[11px] font-bold text-slate-300">
                Jugador
                <select
                  value={playerChar}
                  onChange={(e) => setPlayerChar(e.target.value as CustomModRecord['playerChar'])}
                  className="rounded-xl border-2 border-[#090814] bg-[#0b0a18] px-2 py-2 text-xs font-bold text-white"
                >
                  <option value="pico">Pico</option>
                  <option value="pico-holding-nene">Pico &amp; Nene</option>
                  <option value="bf">BF</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-bold text-slate-300">
                Oponente
                <select
                  value={opponentChar}
                  onChange={(e) =>
                    setOpponentChar(e.target.value as CustomModRecord['opponentChar'])
                  }
                  className="rounded-xl border-2 border-[#090814] bg-[#0b0a18] px-2 py-2 text-xs font-bold text-white"
                >
                  <option value="darnell">Darnell</option>
                  <option value="tankman">Tankman</option>
                  <option value="dad">Dad</option>
                  <option value="pico">Pico</option>
                  <option value="mom">Mom</option>
                  <option value="spooky-dark">Spooky Kids</option>
                  <option value="garcello">Garcello</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-bold text-slate-300">
                Escenario
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as CustomModRecord['stage'])}
                  className="rounded-xl border-2 border-[#090814] bg-[#0b0a18] px-2 py-2 text-xs font-bold text-white"
                >
                  {STAGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border-2 border-dashed border-sky-500/60 bg-[#0b0a18] px-3 py-2 text-xs font-bold hover:border-sky-400">
                <span className="flex items-center gap-2 truncate text-sky-300">
                  <FileJson className="h-4 w-4 shrink-0" />
                  {chartFile ? chartFile.name : 'Chart JSON (obligatorio)'}
                </span>
                <Upload className="h-4 w-4 shrink-0 text-slate-400" />
                <input type="file" accept=".json,application/json" onChange={handleChartUpload} className="sr-only" />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border-2 border-dashed border-slate-700 bg-[#0b0a18] px-3 py-2 text-xs font-semibold hover:border-slate-500">
                <span className="flex items-center gap-2 truncate text-slate-300">
                  <FileJson className="h-4 w-4 shrink-0" />
                  {metaFileName || 'Metadata JSON (opcional)'}
                </span>
                <input type="file" accept=".json,application/json" onChange={handleMetaUpload} className="sr-only" />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border-2 border-dashed border-emerald-500/50 bg-[#0b0a18] px-3 py-2 text-xs font-bold hover:border-emerald-400">
                <span className="flex items-center gap-2 truncate text-emerald-300">
                  <FileAudio className="h-4 w-4 shrink-0" />
                  {instFile ? instFile.name : 'Instrumental .ogg/.mp3 (opcional)'}
                </span>
                <input
                  type="file"
                  accept="audio/*,.ogg,.mp3,.wav"
                  onChange={(e) => setInstFile(e.target.files?.[0] ?? null)}
                  className="sr-only"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex cursor-pointer items-center gap-1.5 truncate rounded-xl border-2 border-dashed border-slate-700 bg-[#0b0a18] px-2.5 py-2 text-[11px] font-semibold text-slate-300 hover:border-slate-500">
                  <FileAudio className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span className="truncate">{playerVoicesFile ? playerVoicesFile.name : 'Voces Jugador'}</span>
                  <input
                    type="file"
                    accept="audio/*,.ogg,.mp3,.wav"
                    onChange={(e) => setPlayerVoicesFile(e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />
                </label>
                <label className="flex cursor-pointer items-center gap-1.5 truncate rounded-xl border-2 border-dashed border-slate-700 bg-[#0b0a18] px-2.5 py-2 text-[11px] font-semibold text-slate-300 hover:border-slate-500">
                  <FileAudio className="h-3.5 w-3.5 shrink-0 text-purple-400" />
                  <span className="truncate">{opponentVoicesFile ? opponentVoicesFile.name : 'Voces Oponente'}</span>
                  <input
                    type="file"
                    accept="audio/*,.ogg,.mp3,.wav"
                    onChange={(e) => setOpponentVoicesFile(e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl border-2 border-rose-500 bg-rose-950/90 px-3 py-2 text-xs font-semibold text-rose-100">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="comic-btn mt-1 flex items-center justify-center gap-2 rounded-2xl bg-[#3ef047] px-5 py-3 font-display text-lg tracking-wide text-[#090814] hover:bg-[#62ff6a] disabled:opacity-70 cursor-pointer"
            >
              <Plus className="h-5 w-5" />
              {saving ? 'GUARDANDO...' : 'GUARDAR MOD'}
            </button>
          </form>

          {/* Saved Mods List */}
          <div className="flex flex-col gap-3">
            <h3 className="font-display text-lg text-[#fb923c]">
              TUS MODS ({mods.length})
            </h3>

            {mods.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-[#0b0a18]/60 p-6 text-center text-xs font-semibold text-slate-400">
                Aún no has añadido mods.
                <br />
                Sube un chart JSON (FNF v2 o Psych Engine) y sus audios para jugarlo aquí.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {mods.map((mod) => (
                  <div
                    key={mod.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border-[3px] border-[#090814] bg-[#1b1833] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-display text-base text-[#facc15]">
                        {mod.title}
                      </div>
                      <div className="truncate text-[11px] font-semibold text-slate-300">
                        {mod.bpm} BPM · {mod.playerChar.toUpperCase()} vs {mod.opponentChar.toUpperCase()} · {mod.hasInst ? 'Audio listo' : 'Solo chart'}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onPlayMod(mod.id)}
                        aria-label={`Jugar ${mod.title}`}
                        className="comic-btn flex h-9 items-center gap-1 rounded-xl bg-[#3ef047] px-3 font-display text-xs text-[#090814] cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 fill-[#090814]" />
                        Jugar
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMod(mod.id)}
                        aria-label={`Eliminar ${mod.title}`}
                        className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
