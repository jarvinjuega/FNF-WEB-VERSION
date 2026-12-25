import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  PackagePlus,
  Play,
  Settings,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FREEPLAY_CAPSULE_BF,
  FREEPLAY_CAPSULE_PICO,
  FREEPLAY_PICO_BACKING,
  parseSimpleSparrowMap,
} from '../game/freeplayAssets';
import { getBpmDifficultyTier } from '../game/rules';
import {
  DIFFICULTY_LABELS,
  getSongConfig,
  getSongsForPlayableChar,
  isPicoSong,
} from '../game/songs';
import type { CustomModSummary } from '../game/modStore';
import type {
  Difficulty,
  GameMode,
  LoadProgress,
  PlayableCharFilter,
  ScrollDirection,
  SongId,
} from '../game/types';
import { FreeplayAlbumCard } from './FreeplayAlbumCard';
import { type DjActionState, FreeplayDjCanvas } from './FreeplayDjCanvas';

interface SongSelectProps {
  selectedSongId: SongId;
  playableChar: PlayableCharFilter;
  gameMode: GameMode;
  difficulty: Difficulty;
  scrollDirection: ScrollDirection;
  bestScore: number;
  songRanks?: Partial<Record<SongId, string>>;
  muted: boolean;
  isLoading: boolean;
  loadProgress: LoadProgress;
  loadError: string | null;
  customMods: CustomModSummary[];
  onSelectSong: (songId: SongId) => void;
  onOpenCharSelect: () => void;
  onGameModeChange: (m: GameMode) => void;
  onDifficultyChange: (d: Difficulty) => void;
  onScrollChange: (s: ScrollDirection) => void;
  onPlay: () => void;
  onPlayMod: (modId: string) => void;
  onOpenMods: () => void;
  onBack: () => void;
  onOpenOptions: () => void;
  onToggleMute: () => void;
}

function getCapsuleRankBadge(rank?: string): { letter: string; bg: string; color: string; title: string } | null {
  if (!rank) return null;
  if (rank === 'S+') return { letter: 'P', bg: '#facc15', color: '#090814', title: 'Perfect' };
  if (rank === 'S') return { letter: 'E', bg: '#38bdf8', color: '#090814', title: 'Excellent' };
  if (rank === 'A' || rank === 'B') return { letter: 'G', bg: '#4ade80', color: '#090814', title: 'Great' };
  return { letter: 'F', bg: '#f43f5e', color: '#ffffff', title: 'Clear' };
}

type CategoryFilter = 'all' | 'erect' | 'story';

const DIFFICULTY_STYLES: Record<Difficulty, { badge: string; text: string; short: string }> = {
  easy: { badge: 'bg-[#4ade80] text-[#090814]', text: 'text-[#15803d]', short: 'EASY' },
  normal: { badge: 'bg-[#38bdf8] text-[#090814]', text: 'text-[#0369a1]', short: 'NORM' },
  hard: { badge: 'bg-[#fb923c] text-[#090814]', text: 'text-[#c2410c]', short: 'HARD' },
  erect: { badge: 'bg-[#f43f5e] text-white', text: 'text-[#be123c]', short: 'ERECT' },
  nightmare: { badge: 'bg-[#7c3aed] text-[#fde047]', text: 'text-[#6d28d9]', short: 'NIGHT' },
};

interface CapsuleFrames {
  selected: string;
  idle: string;
}

const capsuleCache: Partial<Record<PlayableCharFilter, CapsuleFrames>> = {};

async function loadCapsuleFrames(char: PlayableCharFilter): Promise<CapsuleFrames | null> {
  if (capsuleCache[char]) return capsuleCache[char]!;
  const cfg = char === 'pico' ? FREEPLAY_CAPSULE_PICO : FREEPLAY_CAPSULE_BF;
  try {
    const [xmlText, img] = await Promise.all([
      fetch(cfg.xmlUrl).then((r) => (r.ok ? r.text() : Promise.reject(new Error('capsule xml')))),
      new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.decoding = 'async';
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('capsule png'));
        el.src = cfg.pngUrl;
      }),
    ]);
    const list = parseSimpleSparrowMap(xmlText);
    const selFrame =
      list.find((f) => f.name.startsWith('mp3 capsule w backing0')) ?? list[0];
    const idleFrame =
      list.find((f) => f.name.includes('NOT SELECTED')) ?? list[list.length - 1] ?? selFrame;

    const crop = (f: typeof selFrame) => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, f.width);
      c.height = Math.max(1, f.height);
      const ctx = c.getContext('2d');
      if (!ctx) return '';
      ctx.drawImage(img, f.x, f.y, f.width, f.height, 0, 0, f.width, f.height);
      return c.toDataURL('image/png');
    };

    const result: CapsuleFrames = {
      selected: crop(selFrame),
      idle: crop(idleFrame),
    };
    capsuleCache[char] = result;
    return result;
  } catch {
    return null;
  }
}

function OpponentMiniIcon({ opponent }: { opponent: string }) {
  if (opponent === 'tankman') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <path d="M6,22 Q6,6 20,6 Q34,6 34,22 L33,34 L7,34 Z" fill="#18181b" stroke="#090814" strokeWidth="3" />
        <path d="M10,16 L30,16 L29,25 Q20,22 11,25 Z" fill="#f8fafc" stroke="#090814" strokeWidth="2" />
        <path d="M14,30 Q20,33 26,30" fill="none" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (opponent === 'dad') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <path d="M7,20 L6,10 L14,12 L20,4 L26,12 L34,10 L32,20 Z" fill="#4f5469" stroke="#090814" strokeWidth="2.5" />
        <ellipse cx="20" cy="23" rx="11" ry="12" fill="#d6a4eb" stroke="#090814" strokeWidth="2.5" />
        <circle cx="16" cy="22" r="2" fill="#ef4444" />
        <circle cx="24" cy="22" r="2" fill="#ef4444" />
      </svg>
    );
  }
  if (opponent === 'mom') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <path d="M6,28 L6,14 L14,6 L26,6 L34,14 L34,28 Z" fill="#7f1d1d" stroke="#090814" strokeWidth="2.5" />
        <ellipse cx="20" cy="23" rx="10" ry="10" fill="#d896e8" stroke="#090814" strokeWidth="2.5" />
        <circle cx="16" cy="22" r="1.8" fill="#ef4444" />
        <circle cx="24" cy="22" r="1.8" fill="#ef4444" />
      </svg>
    );
  }
  if (opponent === 'darnell') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <path d="M7,20 L5,12 L13,10 L16,5 L23,9 L31,7 L34,18 Z" fill="#18181b" stroke="#090814" strokeWidth="2.5" />
        <circle cx="20" cy="23" r="11" fill="#73422c" stroke="#090814" strokeWidth="2.5" />
        <circle cx="17" cy="22" r="2.5" fill="#fff" />
        <circle cx="24" cy="22" r="2.5" fill="#fff" />
        <circle cx="17.5" cy="22" r="1.2" fill="#090814" />
        <circle cx="24.5" cy="22" r="1.2" fill="#090814" />
      </svg>
    );
  }
  if (opponent === 'kb') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect x="7" y="8" width="26" height="24" rx="5" fill="#525b70" stroke="#090814" strokeWidth="2.5" />
        <rect x="11" y="13" width="18" height="12" rx="2.5" fill="#0e101c" />
        <rect x="13.5" y="16" width="5" height="3.5" rx="1" fill="#ff2a4d" />
        <rect x="21.5" y="16" width="5" height="3.5" rx="1" fill="#ff2a4d" />
        <rect x="14.5" y="21.5" width="11" height="2.2" rx="1" fill="#ff2a4d" />
      </svg>
    );
  }
  if (opponent === 'qt') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <path d="M8,22 Q8,8 20,7 Q32,8 32,22 L33,33 L7,33 Z" fill="#f9a8d4" stroke="#090814" strokeWidth="2.5" />
        <ellipse cx="20" cy="24" rx="10" ry="9" fill="#fde6d8" stroke="#090814" strokeWidth="2.2" />
        <path d="M10,20 Q15,12 20,16 Q25,12 30,20 L28,13 Q20,8 12,13 Z" fill="#f472b6" stroke="#090814" strokeWidth="2" />
        <circle cx="29" cy="14" r="3" fill="#ef4444" stroke="#090814" strokeWidth="1.6" />
        <circle cx="16" cy="23" r="2" fill="#090814" />
        <circle cx="24" cy="23" r="2" fill="#090814" />
      </svg>
    );
  }
  if (opponent === 'spooky-dark') {
    return (
      <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" aria-hidden="true">
        {/* Skid (skull) left */}
        <circle cx="13" cy="23" r="8.5" fill="#13162b" stroke="#090814" strokeWidth="2.2" />
        <ellipse cx="10.2" cy="22.5" rx="2" ry="2.4" fill="#60a5fa" />
        <ellipse cx="15.8" cy="22.5" rx="2" ry="2.4" fill="#60a5fa" />
        <path d="M10.5,27 Q13,29 15.5,27" fill="none" stroke="#93c5fd" strokeWidth="1.6" strokeLinecap="round" />
        {/* Pump (pumpkin) right */}
        <ellipse cx="26.5" cy="20" rx="9.5" ry="8.5" fill="#1f1428" stroke="#090814" strokeWidth="2.2" />
        <path d="M25.5,11.5 L27.5,7" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="21.5,18.5 25,18 23.5,21.5" fill="#fbbf24" />
        <polygon points="31.5,18.5 28,18 29.5,21.5" fill="#fbbf24" />
        <path d="M21.5,23.5 L24,25 L26.5,23.5 L29,25 L31.5,23.5" fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" aria-hidden="true">
      <path d="M6,21 L4,13 L12,12 L14,5 L22,9 L28,4 L32,12 L36,15 L32,22 Z" fill="#f97316" stroke="#090814" strokeWidth="2.5" />
      <ellipse cx="20" cy="24" rx="11" ry="10" fill="#f1c6a7" stroke="#090814" strokeWidth="2.5" />
      <circle cx="16" cy="23" r="3" fill="#fff" stroke="#090814" strokeWidth="1.8" />
      <circle cx="24" cy="23" r="3" fill="#fff" stroke="#090814" strokeWidth="1.8" />
    </svg>
  );
}

export function SongSelect({
  selectedSongId,
  playableChar,
  gameMode,
  difficulty,
  scrollDirection,
  bestScore,
  songRanks = {},
  muted,
  isLoading,
  loadProgress,
  loadError,
  customMods,
  onSelectSong,
  onOpenCharSelect,
  onGameModeChange,
  onDifficultyChange,
  onScrollChange,
  onPlay,
  onPlayMod,
  onOpenMods,
  onBack,
  onOpenOptions,
  onToggleMute,
}: SongSelectProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [djAction, setDjAction] = useState<DjActionState>('intro');
  const [confirmingPlay, setConfirmingPlay] = useState(false);
  const [capsules, setCapsules] = useState<CapsuleFrames | null>(
    capsuleCache[playableChar] ?? null
  );
  const confirmTimerRef = useRef<number | null>(null);
  const charSelectTimerRef = useRef<number | null>(null);
  const pendingPlayRef = useRef(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  const clearConfirmTimer = () => {
    if (confirmTimerRef.current !== null) {
      window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearConfirmTimer();
    pendingPlayRef.current = false;
    setConfirmingPlay(false);
    setDjAction('intro');
    setCapsules(capsuleCache[playableChar] ?? null);
    let active = true;
    void loadCapsuleFrames(playableChar).then((frames) => {
      if (active && frames) setCapsules(frames);
    });
    return () => {
      active = false;
    };
  }, [playableChar]);

  useEffect(() => {
    return () => {
      clearConfirmTimer();
      if (charSelectTimerRef.current !== null) {
        window.clearTimeout(charSelectTimerRef.current);
      }
    };
  }, []);

  const finishConfirmPlay = () => {
    if (!pendingPlayRef.current) return;
    clearConfirmTimer();
    pendingPlayRef.current = false;
    setConfirmingPlay(false);
    onPlay();
  };

  const triggerPlay = () => {
    if (isLoading) return;
    if (pendingPlayRef.current) {
      finishConfirmPlay();
      return;
    }
    pendingPlayRef.current = true;
    setConfirmingPlay(true);
    setDjAction('confirm');
    confirmTimerRef.current = window.setTimeout(() => {
      finishConfirmPlay();
    }, 1350);
  };

  const triggerCharSelect = () => {
    clearConfirmTimer();
    pendingPlayRef.current = false;
    setConfirmingPlay(false);
    setDjAction('charSelect');
    if (charSelectTimerRef.current !== null) {
      window.clearTimeout(charSelectTimerRef.current);
    }
    charSelectTimerRef.current = window.setTimeout(() => {
      charSelectTimerRef.current = null;
      onOpenCharSelect();
    }, 180);
  };

  const charSongs = getSongsForPlayableChar(playableChar);
  const filteredSongs = charSongs.filter((s) => {
    if (category === 'erect') return s.id.includes('erect');
    if (category === 'story') return !s.id.includes('erect');
    return true;
  });
  const displaySongs = filteredSongs.length > 0 ? filteredSongs : charSongs;

  const filteredMods = customMods.filter((m) =>
    playableChar === 'pico' ? isPicoSong(m.playerChar) : !isPicoSong(m.playerChar)
  );

  const activeSong = getSongConfig(selectedSongId);
  const pct =
    loadProgress.total > 0 ? Math.round((loadProgress.loaded / loadProgress.total) * 100) : 0;

  const cycleDifficulty = (dir: -1 | 1) => {
    const diffs = activeSong.difficulties;
    const idx = diffs.indexOf(difficulty);
    const nextIdx = idx < 0 ? 0 : (idx + dir + diffs.length) % diffs.length;
    onDifficultyChange(diffs[nextIdx]);
  };

  // Scroll the selected song capsule into view when changed
  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const el = container.querySelector<HTMLElement>(`[data-song-option="${selectedSongId}"]`);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedSongId]);

  // Complete keyboard navigation scoped to SongSelect
  const keyStateRef = useRef({
    displaySongs,
    selectedSongId,
    isLoading,
    onSelectSong,
    cycleDifficulty,
    triggerPlay,
    triggerCharSelect,
    onBack,
  });
  keyStateRef.current = {
    displaySongs,
    selectedSongId,
    isLoading,
    onSelectSong,
    cycleDifficulty,
    triggerPlay,
    triggerCharSelect,
    onBack,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;

      const s = keyStateRef.current;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (s.displaySongs.length === 0) return;
        const idx = s.displaySongs.findIndex((song) => song.id === s.selectedSongId);
        const nextIdx =
          idx < 0
            ? s.displaySongs.length - 1
            : (idx - 1 + s.displaySongs.length) % s.displaySongs.length;
        s.onSelectSong(s.displaySongs[nextIdx].id);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        if (s.displaySongs.length === 0) return;
        const idx = s.displaySongs.findIndex((song) => song.id === s.selectedSongId);
        const nextIdx = idx < 0 ? 0 : (idx + 1) % s.displaySongs.length;
        s.onSelectSong(s.displaySongs[nextIdx].id);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        s.cycleDifficulty(-1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        s.cycleDifficulty(1);
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        s.triggerPlay();
      } else if (e.code === 'Tab') {
        e.preventDefault();
        s.triggerCharSelect();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        s.onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const formattedScore = String(Math.max(0, Math.round(bestScore))).padStart(7, '0');
  const clearedPct = bestScore > 0 ? Math.min(100, Math.round((bestScore / 150000) * 100)) : 0;
  const charAccent = playableChar === 'pico' ? '#4ade80' : '#38bdf8';
  const activeDiffStyle = DIFFICULTY_STYLES[difficulty];

  return (
    <div className="fixed inset-0 z-20 flex flex-col overflow-hidden bg-[#181036] text-white select-none">
      {/* Diagonal Split Backdrop matching Freeplay aesthetic */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            playableChar === 'pico'
              ? 'linear-gradient(112deg, #facc15 0%, #fdea5b 36%, #fde047 41.5%, #090814 41.7%, #14223a 42.4%, #101f36 75%, #0a1426 100%)'
              : 'linear-gradient(112deg, #facc15 0%, #fdea5b 36%, #fde047 41.5%, #090814 41.7%, #1e1342 42.4%, #281959 75%, #160e33 100%)',
        }}
      />

      {/* Real Pico Freeplay backing loops subtly layered on the right pane */}
      {playableChar === 'pico' && (
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[62%] overflow-hidden opacity-25">
          <img
            src={FREEPLAY_PICO_BACKING.glowPng}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover mix-blend-screen"
          />
          <img
            src={FREEPLAY_PICO_BACKING.middleLoopPng}
            alt=""
            aria-hidden="true"
            className="absolute left-0 top-[28%] w-full object-cover"
          />
          <img
            src={FREEPLAY_PICO_BACKING.lowerLoopPng}
            alt=""
            aria-hidden="true"
            className="absolute bottom-6 left-0 w-full object-cover"
          />
          <img
            src={FREEPLAY_PICO_BACKING.blueBarPng}
            alt=""
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-3 w-full object-cover"
          />
        </div>
      )}

      {/* Subtle diagonal repeating watermark on yellow left pane */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[44%] overflow-hidden opacity-[0.14]">
        <div className="flex h-full flex-col justify-between py-14 -rotate-6 scale-125 font-display text-6xl tracking-tight text-[#854d0e]">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="whitespace-nowrap">
              {playableChar === 'pico' ? 'PICO MIX · PICO MIX' : 'FREEPLAY · BOYFRIEND'}
            </div>
          ))}
        </div>
      </div>

      {/* Top Black Header Bar */}
      <header className="relative z-10 flex h-14 shrink-0 items-center justify-between border-b-[4px] border-[#090814] bg-black px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Volver al menú principal"
            className="flex h-9 items-center gap-1.5 rounded-lg border-2 border-slate-700 bg-[#1a1829] px-3 text-xs font-extrabold text-white hover:border-[#facc15] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-[#facc15]" />
            <span className="hidden sm:inline">VOLVER</span>
          </button>
          <span className="font-display text-xl sm:text-2xl tracking-wider text-white">
            FREEPLAY
          </span>
          <span
            className="hidden sm:inline-block rounded-md px-2 py-0.5 font-mono-num text-[11px] font-black text-[#090814]"
            style={{ backgroundColor: charAccent }}
          >
            {playableChar === 'pico' ? 'PICO' : 'BOYFRIEND'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-open-char-select="true"
            onClick={triggerCharSelect}
            className="flex h-9 items-center gap-2 rounded-lg border-2 border-[#facc15] bg-[#2a2304] px-3 text-xs font-black tracking-wide text-[#facc15] hover:bg-[#3f3506] cursor-pointer whitespace-nowrap"
          >
            <span>TAB</span>
            <span className="hidden sm:inline">· {playableChar === 'pico' ? 'PICO' : 'BF'}</span>
          </button>
          <button
            type="button"
            data-mods="true"
            onClick={onOpenMods}
            aria-label="Abrir gestor de mods"
            className="flex h-9 items-center gap-1.5 rounded-lg border-2 border-emerald-500/70 bg-[#0d251b] px-3 text-xs font-extrabold text-[#4ade80] hover:bg-[#133828] cursor-pointer"
          >
            <PackagePlus className="h-4 w-4" />
            <span className="hidden md:inline">MODS{customMods.length > 0 ? ` (${customMods.length})` : ''}</span>
          </button>
          <button
            type="button"
            onClick={onOpenOptions}
            aria-label="Abrir opciones"
            className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-slate-700 bg-[#1a1829] text-[#facc15] hover:border-[#facc15] cursor-pointer"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-slate-700 bg-[#1a1829] hover:border-sky-400 cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-rose-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-sky-400" />
            )}
          </button>
        </div>
      </header>

      {/* Main Diagonal Split Body */}
      <div className="relative z-10 grid flex-1 min-h-0 grid-cols-1 md:grid-cols-12">
        {/* LEFT PANE (Yellow): Difficulty Switcher + Real Animated DJ + Compact Controls */}
        <section className="flex flex-col items-center justify-between px-4 py-2 md:col-span-5 md:py-3">
          {/* Difficulty Switcher + Available Difficulty Pills */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => cycleDifficulty(-1)}
                aria-label="Dificultad anterior"
                className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#090814] hover:bg-slate-100 cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6 stroke-[3]" />
              </button>
              <div className="min-w-[148px] rounded-2xl border-[4px] border-[#090814] bg-[#f8fafc] px-5 py-1.5 text-center shadow-[0_4px_0_#090814]">
                <div
                  data-difficulty={difficulty}
                  className={`font-display text-2xl uppercase tracking-wide ${activeDiffStyle.text}`}
                >
                  {DIFFICULTY_LABELS[difficulty]}
                </div>
              </div>
              <button
                type="button"
                onClick={() => cycleDifficulty(1)}
                aria-label="Siguiente dificultad"
                className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#090814] hover:bg-slate-100 cursor-pointer"
              >
                <ChevronRight className="h-6 w-6 stroke-[3]" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1">
              {activeSong.difficulties.map((d) => {
                const isSelected = d === difficulty;
                const style = DIFFICULTY_STYLES[d];
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onDifficultyChange(d)}
                    className={`rounded-md border-2 px-2 py-0.5 font-mono-num text-[10px] font-black tracking-wide transition-transform cursor-pointer ${
                      isSelected
                        ? `${style.badge} border-[#090814] scale-105 shadow-[0_2px_0_#090814]`
                        : 'border-[#090814]/40 bg-black/75 text-slate-300 hover:text-white'
                    }`}
                  >
                    {style.short}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real Animated DJ Freeplay BF / Pico */}
          <div className="hidden md:flex flex-col items-center justify-center my-auto">
            <FreeplayDjCanvas
              playableChar={playableChar}
              action={djAction}
              onActionDone={(finished) => {
                if (finished === 'intro') setDjAction('idle');
                if (finished === 'confirm') finishConfirmPlay();
              }}
            />
            <button
              type="button"
              onClick={triggerCharSelect}
              className="comic-btn -mt-1 rounded-xl bg-[#090814] px-4 py-1 font-mono-num text-xs font-extrabold tracking-wider hover:bg-[#1e1b36] cursor-pointer"
              style={{ color: charAccent }}
            >
              [TAB] CAMBIAR PERSONAJE ({playableChar === 'pico' ? 'PICO' : 'BF'})
            </button>
          </div>

          {/* 1P/2P & Scroll compact switches */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border-[3px] border-[#090814] bg-[#090814] p-1">
              <button
                type="button"
                data-mode="1p"
                aria-pressed={gameMode === '1p'}
                onClick={() => onGameModeChange('1p')}
                className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                  gameMode === '1p' ? 'bg-[#38bdf8] text-[#090814]' : 'text-slate-300'
                }`}
              >
                <User className="h-3.5 w-3.5" />
                1P
              </button>
              <button
                type="button"
                data-mode="2p"
                aria-pressed={gameMode === '2p'}
                onClick={() => onGameModeChange('2p')}
                className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                  gameMode === '2p' ? 'bg-[#4ade80] text-[#090814]' : 'text-slate-300'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                2P
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-xl border-[3px] border-[#090814] bg-[#090814] p-1">
              {(['upscroll', 'downscroll'] as ScrollDirection[]).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  aria-pressed={scrollDirection === dir}
                  onClick={() => onScrollChange(dir)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                    scrollDirection === dir ? 'bg-[#facc15] text-[#090814]' : 'text-slate-300'
                  }`}
                >
                  {dir === 'upscroll' ? 'UP' : 'DOWN'}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT PANE: Highscore + Filters + Real Song Capsules + Real Album Card & Play */}
        <section className="flex min-h-0 flex-1 flex-col gap-3 px-4 py-4 md:col-span-7 md:pr-7 md:py-5">
          {/* Top-right Highscore & Cleared Counter */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'ALL' },
                  { id: 'story', label: 'MIX' },
                  { id: 'erect', label: 'ERECT' },
                ] as Array<{ id: CategoryFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`rounded-lg border-2 px-3 py-1 font-display text-xs tracking-wider cursor-pointer ${
                    category === tab.id
                      ? 'border-[#090814] bg-[#facc15] text-[#090814]'
                      : 'border-white/20 bg-black/40 text-slate-200 hover:border-white/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 rounded-xl border-[3px] border-[#090814] bg-[#0b0e26]/95 px-3.5 py-1.5 shadow-[0_3px_0_#090814]">
              <div className="text-right">
                <div className="text-[9px] font-black tracking-widest text-cyan-300">
                  HIGHSCORE
                </div>
                <div className="font-mono-num text-lg leading-none font-black tracking-wider text-white">
                  {formattedScore}
                </div>
              </div>
              <div className="h-7 w-[2px] bg-white/15" />
              <div className="text-center">
                <div className="text-[9px] font-black tracking-widest text-pink-300">
                  CLEARED
                </div>
                <div className="font-mono-num text-lg leading-none font-black text-[#facc15]">
                  {clearedPct}%
                </div>
              </div>
            </div>
          </div>

          {/* Song Capsules + Real Album Preview Side Row */}
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Scrollable Real Sparrow Song Capsules */}
            <div
              ref={listRef}
              className="flex flex-col gap-2 overflow-y-auto pr-1 lg:col-span-8"
              role="listbox"
              aria-label="Lista de canciones"
            >
              {displaySongs.map((song) => {
                const active = song.id === selectedSongId;
                const capSrc = capsules ? (active ? capsules.selected : capsules.idle) : null;
                const bpmTier = getBpmDifficultyTier(song.bpm);
                const diffNum = String(bpmTier.stars).padStart(2, '0');
                const rankBadge = getCapsuleRankBadge(songRanks[song.id]);
                const titleSizeClass =
                  song.title.length >= 18
                    ? 'text-[12.5px] sm:text-[14px]'
                    : song.title.length >= 13
                    ? 'text-[14px] sm:text-[16px]'
                    : 'text-[16px] sm:text-[18px]';
                return (
                  <button
                    key={song.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    data-song-option={song.id}
                    onClick={() => onSelectSong(song.id)}
                    className={`relative w-full shrink-0 overflow-hidden text-left transition-transform cursor-pointer ${
                      capSrc
                        ? active
                          ? 'h-[82px] sm:h-[88px] scale-[1.015] translate-x-0.5'
                          : 'h-[78px] sm:h-[84px] opacity-92 hover:opacity-100'
                        : active
                        ? 'h-[74px] scale-[1.015] translate-x-0.5 rounded-2xl border-[3px] bg-[#1e295a] shadow-[0_5px_0_#090814]'
                        : 'h-[72px] rounded-2xl border-[3px] border-[#090814] bg-[#0f1330]/92 hover:bg-[#19204d]'
                    }`}
                    style={capSrc ? undefined : { borderColor: active ? song.accentColor : '#090814' }}
                  >
                    {capSrc && (
                      <img
                        src={capSrc}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none absolute inset-0 h-full w-full object-fill"
                      />
                    )}
                    {/* Song icon & title strictly inside the MP3 capsule's inner LCD screen */}
                    <div
                      className={`absolute z-10 flex items-center gap-2 overflow-hidden ${
                        capSrc
                          ? 'left-[9.5%] right-[19%] top-[14%] bottom-[34%] px-1.5'
                          : 'inset-y-0 left-3.5 right-24'
                      }`}
                    >
                      <div className="shrink-0 scale-90">
                        <OpponentMiniIcon opponent={song.opponentChar} />
                      </div>
                      <div className="min-w-0 flex-1 overflow-hidden">
                        <div
                          className={`truncate font-display leading-[1.05] tracking-wide ink-outline-sm ${titleSizeClass}`}
                          style={{ color: active ? '#facc15' : '#f8fafc' }}
                          title={song.title}
                        >
                          {song.title}
                        </div>
                        <div className="mt-0.5 truncate text-[9.5px] sm:text-[10.5px] leading-none font-bold text-slate-200/95 ink-outline-sm">
                          {song.opponentLabel} · {song.stageLabel}
                        </div>
                      </div>
                      {rankBadge && (
                        <span
                          title={rankBadge.title}
                          data-song-rank={rankBadge.letter}
                          className="shrink-0 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border-[2.5px] border-[#090814] font-display text-lg sm:text-xl leading-none shadow-[0_2px_0_#090814]"
                          style={{ backgroundColor: rankBadge.bg, color: rankBadge.color }}
                        >
                          {rankBadge.letter}
                        </span>
                      )}
                    </div>
                    {/* Far-right difficulty badge inside the capsule's right slot (no BPM) */}
                    <div
                      className={`absolute z-10 flex flex-col items-center justify-center font-mono-num ${
                        capSrc
                          ? 'right-[3.5%] w-[14.5%] top-[14%] bottom-[32%]'
                          : 'right-2.5 top-2 bottom-2 w-20'
                      }`}
                    >
                      <div
                        className="flex flex-col items-center justify-center rounded-md border-2 border-[#090814] px-1.5 py-0.5 leading-none shadow-[0_2px_0_#090814]"
                        style={{ backgroundColor: bpmTier.bg, color: bpmTier.text }}
                      >
                        <span className="text-[14px] sm:text-[16px] font-black tracking-tight">
                          {diffNum}
                        </span>
                        <span className="text-[7px] sm:text-[7.5px] font-black tracking-wider uppercase whitespace-nowrap">
                          {bpmTier.label}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}

              {filteredMods.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onPlayMod(mod.id)}
                  className="flex items-center justify-between gap-2.5 rounded-2xl border-[3px] border-[#4ade80] bg-[#102920]/95 px-3 py-2 text-left -skew-x-6 hover:bg-[#173c2f] cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-2.5 skew-x-6">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4ade80] text-[#090814]">
                      <PackagePlus className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-display text-base text-[#4ade80]">
                        {mod.title}
                      </div>
                      <div className="truncate text-[10px] font-semibold text-slate-300">
                        MOD · {mod.artist}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 skew-x-6 font-mono-num text-xs font-black text-emerald-300">
                    {mod.bpm}
                  </div>
                </button>
              ))}
            </div>

            {/* Selected Track Real Album Cover & Animated Text Card */}
            <FreeplayAlbumCard
              albumId={activeSong.album}
              title={activeSong.title}
              accentColor={activeSong.accentColor}
              subtitle={activeSong.subtitle}
              bpm={activeSong.bpm}
              stageLabel={activeSong.stageLabel}
              matchupLabel={`${activeSong.playerLabel} vs ${activeSong.opponentLabel}`}
            />
          </div>

          {/* Bottom Play Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              data-start="true"
              disabled={isLoading}
              onClick={triggerPlay}
              className="comic-btn flex max-w-full flex-1 sm:flex-none items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-[#3ef047] px-6 py-3 font-display text-lg sm:text-xl tracking-wide text-[#090814] hover:bg-[#62ff6a] disabled:opacity-75 cursor-pointer"
            >
              <Play className="h-5 w-5 shrink-0 fill-[#090814]" />
              <span className="truncate">
                {isLoading
                  ? `CARGANDO ${pct}%`
                  : confirmingPlay
                  ? '¡VAMOS!'
                  : `JUGAR ${activeSong.title}`}
              </span>
            </button>

            <span className="hidden sm:inline text-xs font-bold text-slate-200 ink-outline-sm">
              ↑↓ elegir · ←→ dificultad · Enter jugar · Tab {playableChar === 'pico' ? 'BF' : 'Pico'}
            </span>
          </div>

          {isLoading && (
            <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-[#090814] bg-[#0b0a18]">
              <div
                className="h-full origin-left bg-[#38bdf8] transition-transform duration-150"
                style={{ transform: `scaleX(${Math.max(0.05, pct / 100)})` }}
              />
            </div>
          )}

          {loadError && (
            <p
              role="alert"
              className="rounded-xl border-2 border-rose-500 bg-rose-950/90 px-4 py-2 text-xs font-semibold text-rose-100"
            >
              {loadError}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
