import { getSongConfig } from './songs';
import type { AudioTrackId, LoadProgress, SongId, TrackVolumes } from './types';

export const AUDIO_TRACK_URLS: Record<AudioTrackId, string> = {
  instBlammed: '/assets/aistudio/Inst_1cbabd3d.ogg',
  picoBlammed: '/assets/aistudio/Voices-pico_075f0c4a.ogg',
  bfBlammed: '/assets/aistudio/Voices-bf_ecb81a2a.ogg',
  instErect: '/assets/aistudio/Inst-erect_c700e929.ogg',
  picoErect: '/assets/aistudio/Voices-pico-erect_c3c8708c.ogg',
  bfErect: '/assets/aistudio/Voices-bf-erect_18f7fdcb.ogg',
  pico: '/assets/aistudio/Voices-pico_075f0c4a.ogg',
  instDadBattle: '/assets/aistudio/Inst_827b677f.ogg',
  dadBattleVoices: '/assets/aistudio/Voices-dad_d6068179.ogg',
  bfDadBattle: '/assets/aistudio/Voices-bf_2859a44c.ogg',
  instDadBattleErect: '/assets/aistudio/Inst-erect_1a69518d.ogg',
  dadBattleErect: '/assets/aistudio/Voices-dad-erect_93b5d61e.ogg',
  bfDadBattleErect: '/assets/aistudio/Voices-bf-erect_a76b0d27.ogg',
  instDarnell: '/assets/aistudio/Inst_4fc45e33.ogg',
  darnellVoices: '/assets/aistudio/Voices-darnell_bb1f4f32.ogg',
  picoDarnell: '/assets/aistudio/Voices-pico_0646e6ba.ogg',
  instLitUpBf: '/assets/aistudio/Inst-bf_9579114c.ogg',
  darnellLitUpBf: '/assets/aistudio/Voices-darnell-bf_6b5c47d8.ogg',
  bfLitUpBf: '/assets/aistudio/Voices-bf-bf_5df14db4.ogg',
  instLitUpErect: '/assets/aistudio/Inst-erect_1bbc0cd6.ogg',
  darnellLitUpErect: '/assets/aistudio/Voices-darnell-erect_5e954cbf.ogg',
  picoLitUpErect: '/assets/aistudio/Voices-pico-playable-erect_c6f03ed8.ogg',
  inst2hot: '/assets/aistudio/Inst_0d8f194b.ogg',
  instDarnellErect: '/assets/aistudio/Inst-erect_005d5f4b.ogg',
  darnellErect: '/assets/aistudio/Voices-Opponent_9ed7da4d.ogg',
  picoErectDarnell: '/assets/aistudio/Voices-Player_e6607ef3.ogg',
  inst2hotBfMix: '/assets/aistudio/Inst_aac544ca.ogg',
  instMilfPico: '/assets/aistudio/Inst-pico_82f7c571.ogg',
  instStressPico: '/assets/aistudio/Inst-pico_886c3275.ogg',
  tankmanStressPico: '/assets/aistudio/Voices-tankman-pico_827bb25a.ogg',
  picoStressPico: '/assets/aistudio/Voices-pico-pico_2947114d.ogg',
  instBlazin: '/assets/aistudio/Inst_e5c7952a.ogg',
  instObliteratedErect: '/assets/aistudio/Inst-erect_8f0f64ef.ogg',
  bfObliteratedErect: '/assets/aistudio/Voices-bf-erect_bfd8d18d.ogg',
  kbObliteratedErect: '/assets/aistudio/Voices-kb-erect_8f738a66.ogg',
  instBlissfulPico: '/assets/aistudio/Inst-pico_9c16bae6.ogg',
  qtBlissfulPico: '/assets/aistudio/Voices-qt-pico_7d6d73b0.ogg',
  picoBlissfulPico: '/assets/aistudio/Voices-pico-qt-pico_07ed5670.ogg',
  instBlissfulErect: '/assets/aistudio/Inst-erect_240a7bcd.ogg',
  qtBlissfulErect: '/assets/aistudio/Voices-qt-erect_5fbfc7b2.ogg',
  bfBlissfulErect: '/assets/aistudio/Voices-bf-qt-erect_fa6a97c6.ogg',
  instSpookezErect: '/assets/aistudio/Inst-erect_1d612e56.ogg',
  spookyDarkErect: '/assets/aistudio/Voices-spooky-dark-erect_6b2a0e2d.ogg',
  bfDarkErect: '/assets/aistudio/Voices-bf-dark-erect_ce464193.ogg',
  instGuns: '/assets/aistudio/Inst_87fd346f.ogg',
  tankmanGuns: '/assets/aistudio/Voices-tankman_e0ad40fb.ogg',
  bfGuns: '/assets/aistudio/Voices-bf_473e285b.ogg',
  instStressBf: '/assets/aistudio/Inst_a5518942.ogg',
  tankmanStressBf: '/assets/aistudio/Voices-tankman_42be49e6.ogg',
  bfStressBf: '/assets/aistudio/Voices-bf_2085351e.ogg',
  instSpaghetti: '/assets/aistudio/Inst_1bf878b4.ogg',
  instSpaghettiPico: '/assets/aistudio/Inst_9269ec52.ogg',
  voicesSpaghettiPico: '/assets/aistudio/Voices_854d2195.ogg',
  darnell2hot: '/assets/aistudio/Voices-darnell_d1d42116.ogg',
  pico2hot: '/assets/aistudio/Voices-pico_210e778c.ogg',
  instNervesPico: '/assets/aistudio/Inst_e4b489d9.ogg',
  garcelloNervesPico: '/assets/aistudio/Voices-opponent_da342f37.ogg',
  picoNervesPico: '/assets/aistudio/Voices-player_cdeb1f23.ogg',
};

export const MAIN_MENU_MUSIC_URL = '/assets/aistudio/04._Gettin__Freaky__Main_Menu__2607d4e8.mp3';

export const AUDIO_TRACK_LABELS: Record<AudioTrackId, string> = {
  instBlammed: 'Inst.ogg (Blammed)',
  picoBlammed: 'Voices-pico.ogg (Blammed)',
  bfBlammed: 'Voices-bf.ogg (Blammed)',
  instErect: 'Inst-erect.ogg',
  picoErect: 'Voices-pico-erect.ogg',
  bfErect: 'Voices-bf-erect.ogg',
  pico: 'Voices-pico.ogg (normal)',
  instDadBattle: 'Inst.ogg (DadBattle)',
  dadBattleVoices: 'Voices-dad.ogg',
  bfDadBattle: 'Voices-bf.ogg (DadBattle)',
  instDadBattleErect: 'Inst-erect.ogg (DadBattle)',
  dadBattleErect: 'Voices-dad-erect.ogg',
  bfDadBattleErect: 'Voices-bf-erect.ogg (DadBattle)',
  instDarnell: 'Inst.ogg (Darnell)',
  darnellVoices: 'Voices-darnell.ogg (Darnell)',
  picoDarnell: 'Voices-pico.ogg (Darnell)',
  instLitUpBf: 'Inst-bf.ogg (Lit Up)',
  darnellLitUpBf: 'Voices-darnell-bf.ogg',
  bfLitUpBf: 'Voices-bf-bf.ogg',
  instLitUpErect: 'Inst-erect.ogg (Lit Up)',
  darnellLitUpErect: 'Voices-darnell-erect.ogg (Lit Up)',
  picoLitUpErect: 'Voices-pico-playable-erect.ogg',
  inst2hot: 'Inst.ogg (2Hot)',
  instDarnellErect: 'Inst-erect.ogg (Darnell)',
  darnellErect: 'Voices-Opponent.ogg (Darnell Erect)',
  picoErectDarnell: 'Voices-Player.ogg (Darnell Erect)',
  inst2hotBfMix: 'Inst.ogg (2Hot BF Mix)',
  instMilfPico: 'Inst-pico.ogg',
  instStressPico: 'Inst-pico.ogg (Stress)',
  tankmanStressPico: 'Voices-tankman-pico.ogg',
  picoStressPico: 'Voices-pico-pico.ogg',
  instBlazin: "Inst.ogg (Blazin')",
  instObliteratedErect: 'Inst-erect.ogg (Obliterated)',
  bfObliteratedErect: 'Voices-bf-erect.ogg (Obliterated)',
  kbObliteratedErect: 'Voices-kb-erect.ogg (Obliterated)',
  instBlissfulPico: 'Inst-pico.ogg (Blissful)',
  qtBlissfulPico: 'Voices-qt-pico.ogg (Blissful)',
  picoBlissfulPico: 'Voices-pico-qt-pico.ogg (Blissful)',
  instBlissfulErect: 'Inst-erect.ogg (Blissful Erect)',
  qtBlissfulErect: 'Voices-qt-erect.ogg (Blissful Erect)',
  bfBlissfulErect: 'Voices-bf-qt-erect.ogg (Blissful Erect)',
  instSpookezErect: 'Inst-erect.ogg (Spookeez Erect)',
  spookyDarkErect: 'Voices-spooky-dark-erect.ogg',
  bfDarkErect: 'Voices-bf-dark-erect.ogg',
  instGuns: 'Inst.ogg (Guns)',
  tankmanGuns: 'Voices-tankman.ogg (Guns)',
  bfGuns: 'Voices-bf.ogg (Guns)',
  instStressBf: 'Inst.ogg (Stress)',
  tankmanStressBf: 'Voices-tankman.ogg (Stress)',
  bfStressBf: 'Voices-bf.ogg (Stress)',
  instSpaghetti: 'Inst.ogg (SPAGHETTI)',
  instSpaghettiPico: 'Inst.ogg (SPAGHETTI Pico)',
  voicesSpaghettiPico: 'Voices.ogg (SPAGHETTI Pico)',
  darnell2hot: 'Voices-darnell.ogg (2Hot)',
  pico2hot: 'Voices-pico.ogg (2Hot)',
  instNervesPico: 'Inst.ogg (Nerves Pico Mix)',
  garcelloNervesPico: 'Voices-opponent.ogg (Nerves)',
  picoNervesPico: 'Voices-player.ogg (Nerves)',
};

const ALL_TRACK_IDS: AudioTrackId[] = [
  'instBlammed',
  'picoBlammed',
  'bfBlammed',
  'instErect',
  'picoErect',
  'bfErect',
  'pico',
  'instDadBattle',
  'dadBattleVoices',
  'bfDadBattle',
  'instDadBattleErect',
  'dadBattleErect',
  'bfDadBattleErect',
  'instDarnell',
  'darnellVoices',
  'picoDarnell',
  'instLitUpBf',
  'darnellLitUpBf',
  'bfLitUpBf',
  'instLitUpErect',
  'darnellLitUpErect',
  'picoLitUpErect',
  'inst2hot',
  'instDarnellErect',
  'darnellErect',
  'picoErectDarnell',
  'inst2hotBfMix',
  'instMilfPico',
  'instStressPico',
  'tankmanStressPico',
  'picoStressPico',
  'instBlazin',
  'instObliteratedErect',
  'bfObliteratedErect',
  'kbObliteratedErect',
  'instBlissfulPico',
  'qtBlissfulPico',
  'picoBlissfulPico',
  'instBlissfulErect',
  'qtBlissfulErect',
  'bfBlissfulErect',
  'instSpookezErect',
  'spookyDarkErect',
  'bfDarkErect',
  'instGuns',
  'tankmanGuns',
  'bfGuns',
  'instStressBf',
  'tankmanStressBf',
  'bfStressBf',
  'instSpaghetti',
  'instSpaghettiPico',
  'voicesSpaghettiPico',
  'darnell2hot',
  'pico2hot',
  'instNervesPico',
  'garcelloNervesPico',
  'picoNervesPico',
];

export const DEFAULT_TRACK_VOLUMES: TrackVolumes = {
  instBlammed: 1.0,
  picoBlammed: 1.0,
  bfBlammed: 1.0,
  instErect: 1.0,
  picoErect: 1.0,
  bfErect: 1.0,
  pico: 0.0,
  instDadBattle: 1.0,
  dadBattleVoices: 1.0,
  bfDadBattle: 1.0,
  instDadBattleErect: 1.0,
  dadBattleErect: 1.0,
  bfDadBattleErect: 1.0,
  instDarnell: 1.0,
  darnellVoices: 1.0,
  picoDarnell: 1.0,
  instLitUpBf: 1.0,
  darnellLitUpBf: 1.0,
  bfLitUpBf: 1.0,
  instLitUpErect: 1.0,
  darnellLitUpErect: 1.0,
  picoLitUpErect: 1.0,
  inst2hot: 1.0,
  instDarnellErect: 1.0,
  darnellErect: 1.0,
  picoErectDarnell: 1.0,
  inst2hotBfMix: 1.0,
  instMilfPico: 1.0,
  instStressPico: 1.0,
  tankmanStressPico: 1.0,
  picoStressPico: 1.0,
  instBlazin: 1.0,
  instObliteratedErect: 1.0,
  bfObliteratedErect: 1.0,
  kbObliteratedErect: 1.0,
  instBlissfulPico: 1.0,
  qtBlissfulPico: 1.0,
  picoBlissfulPico: 1.0,
  instBlissfulErect: 1.0,
  qtBlissfulErect: 1.0,
  bfBlissfulErect: 1.0,
  instSpookezErect: 1.0,
  spookyDarkErect: 1.0,
  bfDarkErect: 1.0,
  instGuns: 1.0,
  tankmanGuns: 1.0,
  bfGuns: 1.0,
  instStressBf: 1.0,
  tankmanStressBf: 1.0,
  bfStressBf: 1.0,
  instSpaghetti: 1.0,
  instSpaghettiPico: 1.0,
  voicesSpaghettiPico: 1.0,
  darnell2hot: 1.0,
  pico2hot: 1.0,
  instNervesPico: 1.0,
  garcelloNervesPico: 1.0,
  picoNervesPico: 1.0,
};

/**
 * Sample-accurate Web Audio API engine that decodes and plays the active song's
 * uploaded OGG tracks simultaneously at a single AudioContext timestamp.
 */
export class FnFAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private trackGains: Partial<Record<AudioTrackId, GainNode>> = {};
  private buffers: Partial<Record<AudioTrackId, AudioBuffer>> = {};
  private sources: Partial<Record<AudioTrackId, AudioBufferSourceNode>> = {};

  private loadingPromises = new Map<SongId, Promise<void>>();
  private loadedSongs = new Set<SongId>();
  private missingAudioSongs = new Set<SongId>();
  private activeSongId: SongId = 'blammed-erect';

  // Custom Mod audio tracks (independent GainNodes + AudioBuffers)
  private customBuffers: { inst?: AudioBuffer; player?: AudioBuffer; opponent?: AudioBuffer } = {};
  private customGains: { inst?: GainNode; player?: GainNode; opponent?: GainNode } = {};
  private customSources: { inst?: AudioBufferSourceNode; player?: AudioBufferSourceNode; opponent?: AudioBufferSourceNode } = {};
  private activeCustomModId: string | null = null;
  private customModDurationMs = 120000;
  private activeHasAudioBuffers = false;

  private isPlaying = false;
  private isPaused = false;
  private startCtxTime = 0;
  private wallFallbackStartMs = 0;
  private pausedOffsetMs = 0;
  private songDurationsMs: Record<SongId, number> = {
    blammed: 106970,
    'blammed-erect': 107294,
    dadbattle: 89360,
    'dadbattle-erect': 133260,
    darnell: 126970,
    'lit-up-bf': 135000,
    'lit-up-erect': 109390,
    '2hot': 120000,
    'darnell-erect': 149630,
    '2hot-bf-mix': 235520,
    'milf-pico': 124070,
    'stress-pico': 124110,
    blazin: 122670,
    'obliterated-erect': 181000,
    'blissful-pico': 161884,
    'blissful-erect': 232895,
    'spookez-erect': 141687,
    guns: 140473,
    'stress-bf': 124009,
    spaghetti: 175569,
    'spaghetti-pico': 177713,
    'nerves-pico': 120006,
  };
  private playToken = 0;

  private muted = false;
  private volumes: TrackVolumes = { ...DEFAULT_TRACK_VOLUMES };
  private playerDuckFactor = 1.0;
  private opponentDuckFactor = 1.0;

  // Main menu BGM (Gettin' Freaky)
  private menuAudio: HTMLAudioElement | null = null;
  private menuMusicWanted = false;

  // Freeplay song preview (streaming instrumental HTMLAudioElement)
  private previewAudio: HTMLAudioElement | null = null;
  private previewSongId: SongId | null = null;
  private previewWanted = false;

  // Game Over loop timer
  private deathLoopTimer: number | null = null;
  private deathLoopBeat = 0;
  private deathLoopActive = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.88;
      this.masterGain.connect(this.ctx.destination);

      ALL_TRACK_IDS.forEach((id) => {
        const g = this.ctx!.createGain();
        g.gain.value = this.volumes[id];
        g.connect(this.masterGain!);
        this.trackGains[id] = g;
      });

      (['inst', 'player', 'opponent'] as const).forEach((k) => {
        const g = this.ctx!.createGain();
        g.gain.value = 1.0;
        g.connect(this.masterGain!);
        this.customGains[k] = g;
      });
    }
    return this.ctx;
  }

  public async resumeContext(): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      // Do not await indefinitely — browsers/headless sessions block resume until a user gesture.
      ctx.resume().catch(() => {});
    }
  }

  public isLoaded(songId: SongId = this.activeSongId): boolean {
    return this.loadedSongs.has(songId);
  }

  public isSongMissingAudio(songId: SongId): boolean {
    return this.missingAudioSongs.has(songId);
  }

  public getDurationMs(songId: SongId = this.activeSongId): number {
    if (this.activeCustomModId) return this.customModDurationMs;
    return this.songDurationsMs[songId] ?? getSongConfig(songId).durationMsFallback;
  }

  public setActiveSong(songId: SongId): void {
    this.activeCustomModId = null;
    this.activeSongId = songId;
  }

  public async loadCustomModTracks(
    modId: string,
    blobs: { inst?: Blob | null; player?: Blob | null; opponent?: Blob | null },
    fallbackDurationMs: number,
    onProgress?: (p: LoadProgress) => void
  ): Promise<void> {
    const ctx = this.ensureContext();
    this.clearCustomSources();
    const nextBuffers: { inst?: AudioBuffer; player?: AudioBuffer; opponent?: AudioBuffer } = {};
    this.customBuffers = {};
    this.activeCustomModId = null;

    const entries: Array<{ key: 'inst' | 'player' | 'opponent'; label: string; blob: Blob }> = [];
    if (blobs.inst) entries.push({ key: 'inst', label: 'Instrumental del Mod', blob: blobs.inst });
    if (blobs.player) entries.push({ key: 'player', label: 'Voces Jugador', blob: blobs.player });
    if (blobs.opponent) entries.push({ key: 'opponent', label: 'Voces Oponente', blob: blobs.opponent });

    let done = 0;
    let maxDurSec = 0;
    for (const item of entries) {
      onProgress?.({ loaded: done, total: Math.max(1, entries.length), label: `Decodificando ${item.label}...` });
      try {
        const arr = await item.blob.arrayBuffer();
        const buf = await ctx.decodeAudioData(arr.slice(0));
        nextBuffers[item.key] = buf;
        if (buf.duration > maxDurSec) maxDurSec = buf.duration;
      } catch {
        // Keep soft fallback if a secondary voice file fails to decode
      }
      done++;
    }
    this.customBuffers = nextBuffers;
    this.activeCustomModId = modId;
    this.customModDurationMs = maxDurSec > 0 ? maxDurSec * 1000 : fallbackDurationMs;
  }

  public async startCustomMod(modId: string, offsetMs = 0): Promise<void> {
    this.activeCustomModId = modId;
    const token = ++this.playToken;
    await this.resumeContext();
    if (token !== this.playToken) return;

    this.stopDeathLoop();
    this.clearSources();
    this.playerDuckFactor = 1.0;
    this.opponentDuckFactor = 1.0;
    this.applyTrackGains();

    const ctx = this.ensureContext();
    const offsetSec = Math.max(0, offsetMs / 1000);
    const scheduleTime = ctx.currentTime + 0.04;
    let startedAny = false;

    (['inst', 'player', 'opponent'] as const).forEach((k) => {
      const buf = this.customBuffers[k];
      const gain = this.customGains[k];
      if (!buf || !gain || offsetSec >= buf.duration) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(gain);
      src.start(scheduleTime, offsetSec);
      this.customSources[k] = src;
      startedAny = true;
    });

    this.activeHasAudioBuffers = startedAny;
    this.startCtxTime = scheduleTime - offsetSec;
    this.wallFallbackStartMs = performance.now();
    this.pausedOffsetMs = offsetMs;
    this.isPlaying = true;
    this.isPaused = false;
  }

  public clearCustomMod(): void {
    this.clearCustomSources();
    this.customBuffers = {};
    this.activeCustomModId = null;
  }

  public async loadSongTracks(
    songId: SongId,
    onProgress?: (p: LoadProgress) => void
  ): Promise<void> {
    if (this.loadedSongs.has(songId)) return;
    const inflight = this.loadingPromises.get(songId);
    if (inflight) return inflight;

    const song = getSongConfig(songId);
    const ids = song.trackIds;

    const promise = (async () => {
      const ctx = this.ensureContext();
      let done = 0;

      const decodeOne = async (id: AudioTrackId) => {
        onProgress?.({
          loaded: done,
          total: ids.length,
          label: `Cargando ${AUDIO_TRACK_LABELS[id]}...`,
        });
        const res = await fetch(AUDIO_TRACK_URLS[id]);
        if (!res.ok) {
          throw new Error(`No se pudo cargar ${AUDIO_TRACK_LABELS[id]} (${res.status})`);
        }
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
        this.buffers[id] = audioBuf;
        done++;
        onProgress?.({
          loaded: done,
          total: ids.length,
          label: `Cargado ${AUDIO_TRACK_LABELS[id]}`,
        });
      };

      await Promise.allSettled(ids.map(decodeOne));
      const loadedCount = ids.filter((id) => Boolean(this.buffers[id])).length;
      if (loadedCount === 0) {
        // Soft fallback: allow chart playback on wall-clock timer when audio files are missing
        this.missingAudioSongs.add(songId);
        this.songDurationsMs[songId] = song.durationMsFallback;
        this.loadedSongs.add(songId);
        return;
      }
      this.missingAudioSongs.delete(songId);

      let maxDurSec = 0;
      for (const id of ids) {
        const dur = this.buffers[id]?.duration ?? 0;
        if (dur > maxDurSec) maxDurSec = dur;
      }
      if (maxDurSec > 0) {
        this.songDurationsMs[songId] = maxDurSec * 1000;
      }
      this.loadedSongs.add(songId);
    })();

    this.loadingPromises.set(songId, promise);
    try {
      await promise;
    } catch (err) {
      this.loadingPromises.delete(songId);
      throw err;
    }
  }

  public async loadAllTracks(onProgress?: (p: LoadProgress) => void): Promise<void> {
    await this.loadSongTracks(this.activeSongId, onProgress);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.88, this.ctx.currentTime, 0.015);
    }
    if (this.menuAudio) {
      this.menuAudio.muted = muted;
    }
    if (this.previewAudio) {
      this.previewAudio.muted = muted;
    }
  }

  public startMenuMusic(): void {
    this.stopSongPreview();
    this.menuMusicWanted = true;
    if (typeof Audio === 'undefined') return;
    if (!this.menuAudio) {
      const a = new Audio(MAIN_MENU_MUSIC_URL);
      a.loop = true;
      a.preload = 'auto';
      a.volume = 0.42;
      a.muted = this.muted;
      this.menuAudio = a;
    }
    this.menuAudio.muted = this.muted;
    if (this.menuAudio.paused) {
      const p = this.menuAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Will unlock automatically on first user gesture via unlockMenuMusic()
        });
      }
    }
  }

  public unlockMenuMusic(): void {
    if (this.previewWanted && this.previewAudio && this.previewAudio.paused) {
      this.previewAudio.muted = this.muted;
      this.previewAudio.play().catch(() => {});
      return;
    }
    if (!this.menuMusicWanted || !this.menuAudio || !this.menuAudio.paused) return;
    this.menuAudio.muted = this.muted;
    this.menuAudio.play().catch(() => {});
  }

  public stopMenuMusic(): void {
    this.menuMusicWanted = false;
    if (this.menuAudio && !this.menuAudio.paused) {
      this.menuAudio.pause();
    }
  }

  public setMenuMusicDucked(ducked: boolean): void {
    if (this.menuAudio) {
      this.menuAudio.volume = ducked ? 0.22 : 0.42;
    }
  }

  public playSongPreview(songId: SongId): void {
    if (typeof Audio === 'undefined') return;
    this.stopMenuMusic();
    this.previewWanted = true;

    const song = getSongConfig(songId);
    const instTrack = song.tracks[0];
    if (!instTrack) return;

    if (this.previewSongId === songId && this.previewAudio) {
      this.previewAudio.muted = this.muted;
      if (this.previewAudio.paused) {
        this.previewAudio.play().catch(() => {});
      }
      return;
    }

    this.previewSongId = songId;
    if (!this.previewAudio) {
      const a = new Audio();
      a.loop = true;
      a.preload = 'auto';
      a.volume = 0.42;
      this.previewAudio = a;
    }
    this.previewAudio.pause();
    this.previewAudio.src = instTrack.url;
    this.previewAudio.currentTime = 0;
    this.previewAudio.muted = this.muted;
    this.previewAudio.volume = 0.42;
    const p = this.previewAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Unlocks on next pointer/key gesture
      });
    }
  }

  public stopSongPreview(): void {
    this.previewWanted = false;
    if (this.previewAudio && !this.previewAudio.paused) {
      this.previewAudio.pause();
    }
  }

  public setTrackVolumes(vols: TrackVolumes): void {
    this.volumes = { ...vols };
    this.applyTrackGains();
  }

  public setBfMissDuck(ducked: boolean): void {
    this.playerDuckFactor = ducked ? 0.25 : 1.0;
    this.applyTrackGains();
  }

  public setPicoMissDuck(ducked: boolean): void {
    this.opponentDuckFactor = ducked ? 0.25 : 1.0;
    this.applyTrackGains();
  }

  private applyTrackGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const song = getSongConfig(this.activeSongId);
    ALL_TRACK_IDS.forEach((id) => {
      const node = this.trackGains[id];
      if (!node) return;
      const trackMeta = song.tracks.find((t) => t.id === id);
      const duck =
        trackMeta?.duckTarget === 'player'
          ? this.playerDuckFactor
          : trackMeta?.duckTarget === 'opponent'
          ? this.opponentDuckFactor
          : 1.0;
      node.gain.setTargetAtTime((this.volumes[id] ?? 1) * duck, now, 0.02);
    });
    if (this.customGains.inst) {
      this.customGains.inst.gain.setTargetAtTime(1.0, now, 0.02);
    }
    if (this.customGains.player) {
      this.customGains.player.gain.setTargetAtTime(this.playerDuckFactor, now, 0.02);
    }
    if (this.customGains.opponent) {
      this.customGains.opponent.gain.setTargetAtTime(this.opponentDuckFactor, now, 0.02);
    }
  }

  private clearCustomSources(): void {
    (['inst', 'player', 'opponent'] as const).forEach((k) => {
      const src = this.customSources[k];
      if (src) {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // Already stopped
        }
        delete this.customSources[k];
      }
    });
  }

  private clearSources(): void {
    ALL_TRACK_IDS.forEach((id) => {
      const src = this.sources[id];
      if (src) {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // Already stopped
        }
        delete this.sources[id];
      }
    });
    this.clearCustomSources();
  }

  /**
   * Starts all tracks for `songId` simultaneously at a single AudioContext timestamp.
   */
  public async startSong(offsetMs = 0, songId?: SongId): Promise<void> {
    if (songId === undefined && this.activeCustomModId) {
      await this.startCustomMod(this.activeCustomModId, offsetMs);
      return;
    }
    const targetSongId = songId ?? this.activeSongId;
    this.clearCustomMod();
    this.activeSongId = targetSongId;
    const token = ++this.playToken;
    await this.resumeContext();
    if (token !== this.playToken) return;

    this.stopDeathLoop();
    this.clearSources();
    this.playerDuckFactor = 1.0;
    this.opponentDuckFactor = 1.0;
    this.applyTrackGains();

    if (!this.loadedSongs.has(targetSongId)) {
      await this.loadSongTracks(targetSongId);
      if (token !== this.playToken) return;
    }

    this.clearSources();

    const ctx = this.ensureContext();
    const offsetSec = Math.max(0, offsetMs / 1000);
    const scheduleTime = ctx.currentTime + 0.04;
    const activeIds = getSongConfig(targetSongId).trackIds;
    let startedAny = false;

    activeIds.forEach((id) => {
      const buf = this.buffers[id];
      const gain = this.trackGains[id];
      if (!buf || !gain) return;
      if (offsetSec >= buf.duration) return;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(gain);
      src.start(scheduleTime, offsetSec);
      this.sources[id] = src;
      startedAny = true;
    });

    this.activeHasAudioBuffers = startedAny;
    this.startCtxTime = scheduleTime - offsetSec;
    this.wallFallbackStartMs = performance.now();
    this.pausedOffsetMs = offsetMs;
    this.isPlaying = true;
    this.isPaused = false;
  }

  public pauseSong(): void {
    this.playToken++;
    if (!this.isPlaying || this.isPaused) return;
    this.pausedOffsetMs = this.getSongTimeMs();
    this.clearSources();
    this.isPaused = true;
    this.isPlaying = false;
  }

  public async resumeSong(): Promise<void> {
    if (!this.isPaused) return;
    if (this.activeCustomModId) {
      await this.startCustomMod(this.activeCustomModId, this.pausedOffsetMs);
      return;
    }
    await this.startSong(this.pausedOffsetMs, this.activeSongId);
  }

  public stopSong(): void {
    this.playToken++;
    this.clearSources();
    this.isPlaying = false;
    this.isPaused = false;
    this.activeHasAudioBuffers = false;
    this.pausedOffsetMs = 0;
  }

  public getSongTimeMs(): number {
    if (this.isPaused) return this.pausedOffsetMs;
    if (!this.isPlaying || !this.ctx) return 0;
    if (this.ctx.state !== 'running' || !this.activeHasAudioBuffers) {
      return this.pausedOffsetMs + Math.max(0, performance.now() - this.wallFallbackStartMs);
    }
    return Math.max(0, (this.ctx.currentTime - this.startCtxTime) * 1000);
  }

  // ---------------------------------------------------------------------------
  // Procedural Web Audio SFX (Zero external dependencies)
  // ---------------------------------------------------------------------------

  public playMenuClick(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playCountdownTick(step: '3' | '2' | '1' | 'go'): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const freq = step === 'go' ? 880 : step === '1' ? 660 : step === '2' ? 520 : 440;
    osc.type = step === 'go' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (step === 'go') {
      osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.11);
    }
    g.gain.setValueAtTime(step === 'go' ? 0.22 : 0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (step === 'go' ? 0.22 : 0.12));
    osc.connect(g);
    g.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + (step === 'go' ? 0.24 : 0.14));
  }

  public playHitsound(isP1 = false): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isP1 ? 1120 : 1380, now);
    osc.frequency.exponentialRampToValueAtTime(isP1 ? 420 : 520, now + 0.032);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(g);
    g.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playMissSfx(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const pitchJitter = 0.9 + Math.random() * 0.2;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165 * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(75 * pitchJitter, now + 0.14);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;

    g.gain.setValueAtTime(0.13, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /**
   * Classic FNF mic-drop / blue-balls snap when health hits 0.
   */
  public playDeathSfx(): void {
    this.stopSong();
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const bufLen = Math.floor(ctx.sampleRate * 0.18);
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.03));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.42, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    noise.connect(ng);
    ng.connect(this.masterGain!);
    noise.start(now);

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.75);
    g.gain.setValueAtTime(0.55, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    osc.connect(g);
    g.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.88);

    [293.66, 233.08].forEach((freq, idx) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'triangle';
      const t0 = now + 0.12 + idx * 0.14;
      o.frequency.setValueAtTime(freq, t0);
      o.frequency.exponentialRampToValueAtTime(freq * 0.94, t0 + 0.55);
      og.gain.setValueAtTime(0.18, t0);
      og.gain.exponentialRampToValueAtTime(0.001, t0 + 0.6);
      o.connect(og);
      og.connect(this.masterGain!);
      o.start(t0);
      o.stop(t0 + 0.62);
    });
  }

  public startDeathLoop(): void {
    this.stopDeathLoop();
    this.deathLoopActive = true;
    this.deathLoopBeat = 0;

    const bassPattern = [110, 110, 130.81, 98, 110, 110, 146.83, 130.81];
    const tick = () => {
      if (!this.deathLoopActive) return;
      if (!this.muted && this.ctx && this.masterGain && this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        const step = this.deathLoopBeat % bassPattern.length;
        const freq = bassPattern[step];

        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.48);

        if (step % 2 === 0) {
          const k = this.ctx.createOscillator();
          const kg = this.ctx.createGain();
          k.type = 'sine';
          k.frequency.setValueAtTime(95, now);
          k.frequency.exponentialRampToValueAtTime(38, now + 0.14);
          kg.gain.setValueAtTime(0.16, now);
          kg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          k.connect(kg);
          kg.connect(this.masterGain);
          k.start(now);
          k.stop(now + 0.17);
        }

        if (step === 0 || step === 4) {
          const bell = this.ctx.createOscillator();
          const bg = this.ctx.createGain();
          bell.type = 'sine';
          bell.frequency.setValueAtTime(step === 0 ? 440 : 523.25, now);
          bg.gain.setValueAtTime(0.045, now);
          bg.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
          bell.connect(bg);
          bg.connect(this.masterGain);
          bell.start(now);
          bell.stop(now + 0.82);
        }
      }

      this.deathLoopBeat++;
      this.deathLoopTimer = window.setTimeout(tick, 600);
    };

    tick();
  }

  public stopDeathLoop(): void {
    this.deathLoopActive = false;
    if (this.deathLoopTimer !== null) {
      window.clearTimeout(this.deathLoopTimer);
      this.deathLoopTimer = null;
    }
  }

  public playDeathConfirmSfx(): void {
    this.stopDeathLoop();
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = idx < 2 ? 'sawtooth' : 'triangle';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 1.1);

      const t0 = now + idx * 0.045;
      o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.11, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.1);
      o.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain!);
      o.start(t0);
      o.stop(t0 + 1.15);
    });
  }

  public playVictoryFanfare(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      const t0 = now + i * 0.1;
      o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.18, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(t0);
      o.stop(t0 + 0.48);
    });
  }

  public playCockGunSfx(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    // Crisp metallic double-click rack sound
    [0, 0.065].forEach((delay, idx) => {
      const t0 = now + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 0 ? 780 : 1240, t0);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 290 : 480, t0 + 0.035);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      g.gain.setValueAtTime(0.16, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.045);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain!);
      osc.start(t0);
      osc.stop(t0 + 0.05);
    });
  }

  public playGunshotSfx(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    // Punchy low thump
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    og.gain.setValueAtTime(0.45, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(og);
    og.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.18);

    // Filtered noise crack
    const bufLen = Math.floor(ctx.sampleRate * 0.19);
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.032));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.18);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.42, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.masterGain!);
    noise.start(now);
  }

  public dispose(): void {
    this.stopDeathLoop();
    this.stopSong();
    this.stopSongPreview();
    this.stopMenuMusic();
    this.menuAudio = null;
    this.previewAudio = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
