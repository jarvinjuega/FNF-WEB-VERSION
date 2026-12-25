import { type RefObject, useState } from 'react';
import { Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { MAX_HEALTH, formatSongTime } from '../game/rules';
import { DIFFICULTY_LABELS, getSongConfig } from '../game/songs';
import type {
  ActiveModHudSummary,
  Difficulty,
  GameMode,
  LaneIndex,
  PlayerStats,
  ScrollDirection,
  SongId,
} from '../game/types';

interface GameHudProps {
  songId: SongId;
  activeMod?: ActiveModHudSummary | null;
  gameMode: GameMode;
  difficulty: Difficulty;
  scrollDirection: ScrollDirection;
  flipIcons: boolean;
  botplay: boolean;
  noFail: boolean;
  p1: PlayerStats;
  p2: PlayerStats;
  songTimeMs: number;
  songDurationMs: number;
  muted: boolean;
  isLowHealth: boolean;
  isPicoLosing: boolean;
  tankmanBloody?: boolean;
  healthFillRef: RefObject<HTMLDivElement | null>;
  healthGhostRef: RefObject<HTMLDivElement | null>;
  iconPairRef: RefObject<HTMLDivElement | null>;
  onPause: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onTouchPress: (lane: LaneIndex) => void;
  onTouchRelease: (lane: LaneIndex) => void;
}

const ICON_PICO_URL = '/assets/aistudio/icon-pico_584dc42d.png';
const ICON_BF_URL = '/assets/aistudio/icon-bf_bcb1a018.png';

const TOUCH_ARROWS: Array<{ lane: LaneIndex; label: string; color: string; rotate: string }> = [
  { lane: 0, label: 'Izquierda', color: '#f43fb8', rotate: 'rotate(180deg)' },
  { lane: 1, label: 'Abajo', color: '#06d6ff', rotate: 'rotate(90deg)' },
  { lane: 2, label: 'Arriba', color: '#3ef047', rotate: 'rotate(-90deg)' },
  { lane: 3, label: 'Derecha', color: '#ff3b4a', rotate: 'rotate(0deg)' },
];

function KbIcon({ losing }: { losing: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_3px_0_#090814]" aria-hidden="true">
      <rect x="8" y="18" width="6" height="22" rx="3" fill="#333b4f" stroke="#090814" strokeWidth="3.5" />
      <rect x="50" y="18" width="6" height="22" rx="3" fill="#333b4f" stroke="#090814" strokeWidth="3.5" />
      <rect x="12" y="12" width="40" height="40" rx="10" fill={losing ? '#475569' : '#68728c'} stroke="#090814" strokeWidth="4" />
      <rect x="18" y="19" width="28" height="26" rx="5" fill="#0e101c" stroke="#090814" strokeWidth="3" />
      {losing ? (
        <g stroke="#ff2a4d" strokeWidth="3.5" strokeLinecap="round">
          <line x1="22" y1="25" x2="29" y2="32" />
          <line x1="29" y1="25" x2="22" y2="32" />
          <line x1="35" y1="25" x2="42" y2="32" />
          <line x1="42" y1="25" x2="35" y2="32" />
          <line x1="23" y1="39" x2="41" y2="39" />
        </g>
      ) : (
        <>
          <rect x="22" y="25" width="8" height="6" rx="1.5" fill="#ff2a4d" />
          <rect x="34" y="25" width="8" height="6" rx="1.5" fill="#ff2a4d" />
          <rect x="23" y="36" width="18" height="4.5" rx="1.5" fill="#ff2a4d" />
        </>
      )}
    </svg>
  );
}

function QtIcon({ losing }: { losing: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_3px_0_#090814]" aria-hidden="true">
      {/* Hair back */}
      <path
        d="M12,34 Q10,12 32,10 Q54,12 52,34 L54,50 L44,54 L20,54 L10,50 Z"
        fill="#f9a8d4"
        stroke="#090814"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Head */}
      <ellipse cx="32" cy="36" rx="17" ry="15" fill="#fde6d8" stroke="#090814" strokeWidth="3.8" />
      {/* Cute bangs */}
      <path
        d="M15,31 Q22,19 32,25 Q42,19 49,31 L47,20 Q32,12 17,20 Z"
        fill="#f472b6"
        stroke="#090814"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Hair clip / bow */}
      <circle cx="46" cy="22" r="5" fill="#ef4444" stroke="#090814" strokeWidth="2.8" />
      {/* Shirt collar */}
      <path d="M18,50 Q32,46 46,50 L48,59 L16,59 Z" fill="#fef3c7" stroke="#090814" strokeWidth="3.2" strokeLinejoin="round" />
      {/* Eyes & expression */}
      {losing ? (
        <g stroke="#090814" strokeWidth="3.2" strokeLinecap="round">
          <line x1="22" y1="32" x2="29" y2="39" />
          <line x1="29" y1="32" x2="22" y2="39" />
          <line x1="35" y1="32" x2="42" y2="39" />
          <line x1="42" y1="32" x2="35" y2="39" />
        </g>
      ) : (
        <>
          <circle cx="25" cy="35" r="3.6" fill="#090814" />
          <circle cx="39" cy="35" r="3.6" fill="#090814" />
          <circle cx="26" cy="34" r="1.2" fill="#ffffff" />
          <circle cx="40" cy="34" r="1.2" fill="#ffffff" />
        </>
      )}
      <path
        d={losing ? 'M27,45 Q32,42 37,45' : 'M26,43 Q32,47 38,43'}
        fill="none"
        stroke="#090814"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SpookyDarkIcon({ losing }: { losing: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_3px_0_#090814]" aria-hidden="true">
      {/* Skid (skull) left */}
      <circle cx="22" cy="36" r="14" fill="#13162b" stroke="#090814" strokeWidth="3.5" />
      {losing ? (
        <g stroke="#60a5fa" strokeWidth="2.8" strokeLinecap="round">
          <line x1="14" y1="32" x2="20" y2="38" />
          <line x1="20" y1="32" x2="14" y2="38" />
          <line x1="24" y1="32" x2="30" y2="38" />
          <line x1="30" y1="32" x2="24" y2="38" />
        </g>
      ) : (
        <>
          <ellipse cx="17.5" cy="34.5" rx="3.2" ry="4" fill="#60a5fa" />
          <ellipse cx="26.5" cy="34.5" rx="3.2" ry="4" fill="#60a5fa" />
        </>
      )}
      <path d={losing ? 'M17,44 Q22,41 27,44' : 'M17,42 Q22,46 27,42'} fill="none" stroke="#93c5fd" strokeWidth="2.2" strokeLinecap="round" />
      {/* Pump (pumpkin) right */}
      <ellipse cx="43" cy="32" rx="15" ry="13.5" fill="#1f1428" stroke="#090814" strokeWidth="3.5" />
      <path d="M41.5,18.5 L44.5,11" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
      {losing ? (
        <g stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round">
          <line x1="34" y1="27" x2="40" y2="33" />
          <line x1="40" y1="27" x2="34" y2="33" />
          <line x1="46" y1="27" x2="52" y2="33" />
          <line x1="52" y1="27" x2="46" y2="33" />
        </g>
      ) : (
        <>
          <polygon points="35,29 41,28 38.5,33.5" fill="#fbbf24" />
          <polygon points="51,29 45,28 47.5,33.5" fill="#fbbf24" />
        </>
      )}
      <path d="M35,38 L39,40.5 L43,38 L47,40.5 L51,38" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

function DadIcon({ losing }: { losing: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_3px_0_#090814]" aria-hidden="true">
      {/* Devilish swept hair */}
      <path
        d="M12,30 L10,16 L22,18 L30,6 L38,16 L52,12 L48,28 L52,38 L12,38 Z"
        fill="#4f5469"
        stroke="#090814"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Head */}
      <ellipse cx="32" cy="36" rx="17" ry="18" fill={losing ? '#b487d9' : '#d6a4eb'} stroke="#090814" strokeWidth="4" />
      {/* Dark suit collar */}
      <path
        d="M15,52 L32,48 L49,52 L50,60 L14,60 Z"
        fill="#1f1d2e"
        stroke="#090814"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Stubble */}
      <path d="M22,46 Q32,51 42,46" fill="none" stroke="#3f3f46" strokeWidth="2" strokeDasharray="2 2.5" />
      {/* Evil glowing red eyes */}
      {losing ? (
        <g stroke="#090814" strokeWidth="3.5" strokeLinecap="round">
          <line x1="22" y1="30" x2="29" y2="37" />
          <line x1="29" y1="30" x2="22" y2="37" />
          <line x1="36" y1="30" x2="43" y2="37" />
          <line x1="43" y1="30" x2="36" y2="37" />
        </g>
      ) : (
        <>
          <polygon points="19,29 30,31 28,39 20,38" fill="#090814" />
          <polygon points="35,31 46,29 45,38 37,39" fill="#090814" />
          <circle cx="25" cy="34.5" r="2.2" fill="#ef4444" />
          <circle cx="40" cy="34.5" r="2.2" fill="#ef4444" />
        </>
      )}
      {/* Grin / frown */}
      {losing ? (
        <path d="M25,46 Q32,41 39,46" fill="none" stroke="#090814" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M24,42 Q32,48 41,42" fill="#ffffff" stroke="#090814" strokeWidth="2.5" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function DarnellIcon({ losing }: { losing: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_3px_0_#090814]" aria-hidden="true">
      {/* Spiky hair */}
      <path
        d="M12,32 L6,20 L16,18 L14,8 L27,13 L34,4 L40,14 L52,10 L50,22 L58,28 L52,36 Z"
        fill="#18181b"
        stroke="#090814"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Head */}
      <circle cx="32" cy="35" r="18" fill={losing ? '#6d4b63' : '#73422c'} stroke="#090814" strokeWidth="4" />
      {/* Purple hoodie collar */}
      <path
        d="M16,52 Q32,45 48,52 L50,60 L14,60 Z"
        fill="#7c3aed"
        stroke="#090814"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Eyes */}
      {losing ? (
        <g stroke="#090814" strokeWidth="3.5" strokeLinecap="round">
          <line x1="25" y1="30" x2="32" y2="37" />
          <line x1="32" y1="30" x2="25" y2="37" />
          <line x1="37" y1="30" x2="44" y2="37" />
          <line x1="44" y1="30" x2="37" y2="37" />
        </g>
      ) : (
        <>
          <circle cx="29" cy="33" r="4.5" fill="#fff" stroke="#090814" strokeWidth="2.5" />
          <circle cx="40" cy="33" r="4" fill="#fff" stroke="#090814" strokeWidth="2.5" />
          <circle cx="30.5" cy="33" r="2" fill="#090814" />
          <circle cx="41.5" cy="33" r="1.8" fill="#090814" />
        </>
      )}
      {/* Mouth */}
      {losing ? (
        <path d="M27,45 Q35,40 42,45" fill="none" stroke="#090814" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M27,42 Q35,47 43,41" fill="none" stroke="#090814" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
}

function MomIcon({ losing }: { losing: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_3px_0_#090814]" aria-hidden="true">
      {/* Flowing auburn-red hair */}
      <path
        d="M8,46 L6,26 L16,12 L28,6 L34,2 L32,9 L44,10 L54,20 L58,38 L50,52 L14,52 Z"
        fill="#7f1d1d"
        stroke="#090814"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Highlight locks */}
      <path d="M18,16 Q29,11 40,15" fill="none" stroke="#b91c1c" strokeWidth="3" strokeLinecap="round" />
      {/* Gold hoop earring */}
      <circle cx="15" cy="40" r="4.5" fill="none" stroke="#facc15" strokeWidth="3" />
      {/* Face */}
      <ellipse cx="34" cy="34" rx="16" ry="15" fill={losing ? '#a855f7' : '#d896e8'} stroke="#090814" strokeWidth="4" />
      {/* Glowing eyes */}
      {losing ? (
        <g stroke="#090814" strokeWidth="3.5" strokeLinecap="round">
          <line x1="25" y1="29" x2="32" y2="36" />
          <line x1="32" y1="29" x2="25" y2="36" />
          <line x1="38" y1="29" x2="45" y2="36" />
          <line x1="45" y1="29" x2="38" y2="36" />
        </g>
      ) : (
        <>
          <polygon points="24,30 33,31 28,36" fill="#090814" />
          <polygon points="37,31 46,29 42,36" fill="#090814" />
          <circle cx="29" cy="32.5" r="2" fill="#ef4444" />
          <circle cx="41.5" cy="32.5" r="2" fill="#ef4444" />
        </>
      )}
      {/* Lips */}
      {losing ? (
        <path d="M29,44 Q35,40 41,44" fill="none" stroke="#be123c" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M28,41 Q35,47 43,40" fill="#e11d48" stroke="#090814" strokeWidth="2.5" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function PicoIcon({ losing }: { losing: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_3px_0_#090814]" aria-hidden="true">
      {/* Spiky orange hair */}
      <path
        d="M10,36 L4,22 L17,21 L14,7 L29,14 L38,4 L45,17 L58,15 L52,29 L60,36 L48,44 L14,44 Z"
        fill="#f97316"
        stroke="#090814"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Head */}
      <ellipse cx="32" cy="36" rx="18" ry="16" fill={losing ? '#d8b4fe' : '#f1c6a7'} stroke="#090814" strokeWidth="4" />
      {/* Green collar */}
      <path d="M18,50 Q32,45 46,50 L48,59 L16,59 Z" fill="#4ade80" stroke="#090814" strokeWidth="3.5" strokeLinejoin="round" />
      {losing ? (
        <g stroke="#090814" strokeWidth="3.5" strokeLinecap="round">
          <line x1="22" y1="31" x2="29" y2="38" />
          <line x1="29" y1="31" x2="22" y2="38" />
          <line x1="36" y1="31" x2="43" y2="38" />
          <line x1="43" y1="31" x2="36" y2="38" />
        </g>
      ) : (
        <>
          <circle cx="25" cy="34" r="4.8" fill="#ffffff" stroke="#090814" strokeWidth="2.8" />
          <circle cx="40" cy="34" r="4.8" fill="#ffffff" stroke="#090814" strokeWidth="2.8" />
        </>
      )}
      <path
        d={losing ? 'M25,46 Q32,41 39,46' : 'M25,43 Q32,48 40,42'}
        fill="none"
        stroke="#090814"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BfIcon({ losing }: { losing: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_3px_0_#090814]" aria-hidden="true">
      {/* Backward red cap */}
      <path d="M14,26 Q30,8 50,24 L58,28 L12,30 Z" fill="#ef4444" stroke="#090814" strokeWidth="4" strokeLinejoin="round" />
      {/* Cyan spiky hair */}
      <path d="M10,36 L8,24 L20,26 L24,18 L34,26 L44,24 L42,38 Z" fill="#38bdf8" stroke="#090814" strokeWidth="3.5" strokeLinejoin="round" />
      {/* Head */}
      <circle cx="32" cy="37" r="17" fill={losing ? '#bae6fd' : '#f1c6a7'} stroke="#090814" strokeWidth="4" />
      {losing ? (
        <g stroke="#090814" strokeWidth="3.5" strokeLinecap="round">
          <line x1="22" y1="32" x2="29" y2="39" />
          <line x1="29" y1="32" x2="22" y2="39" />
          <line x1="36" y1="32" x2="43" y2="39" />
          <line x1="43" y1="32" x2="36" y2="39" />
        </g>
      ) : (
        <>
          <circle cx="26" cy="35" r="3.2" fill="#090814" />
          <circle cx="39" cy="35" r="3.2" fill="#090814" />
        </>
      )}
      <path
        d={losing ? 'M26,47 Q32,42 38,47' : 'M25,44 Q32,49 39,43'}
        fill="none"
        stroke="#090814"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TankmanIcon({ losing, bloody }: { losing: boolean; bloody: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_3px_0_#090814]" aria-hidden="true">
      {/* Helmet */}
      <path
        d="M11,34 Q10,10 32,9 Q54,10 53,34 L50,52 L14,52 Z"
        fill="#18181b"
        stroke="#090814"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Visor */}
      <path
        d="M16,24 L48,24 L46,38 Q32,33 18,38 Z"
        fill={losing ? '#cbd5e1' : '#f8fafc'}
        stroke="#090814"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Chin / Mouth */}
      {losing ? (
        <path d="M24,47 Q32,42 40,47" fill="none" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <path d="M22,42 Q32,49 42,42" fill="#f8fafc" stroke="#090814" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {bloody && (
        <g>
          <path d="M18,22 L44,44" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
          <circle cx="42" cy="40" r="3" fill="#dc2626" />
          <circle cx="24" cy="46" r="2.2" fill="#ef4444" />
        </g>
      )}
    </svg>
  );
}

function PicoNeneIcon({ losing }: { losing: boolean }) {
  return (
    <div className="relative h-14 w-14">
      <PicoIcon losing={losing} />
      <svg
        viewBox="0 0 32 32"
        className="pointer-events-none absolute -top-1 -right-1 h-7 w-7 drop-shadow-[0_2px_0_#090814]"
        aria-hidden="true"
      >
        <path d="M6,22 Q4,8 16,6 Q28,8 26,22 Z" fill="#1e1b4b" stroke="#090814" strokeWidth="3" />
        <path d="M7,13 Q16,9 25,13" fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" />
        <circle cx="16" cy="18" r="7" fill="#fde2cc" stroke="#090814" strokeWidth="2.5" />
        <circle cx="13.5" cy="17.5" r="1.4" fill="#090814" />
        <circle cx="18.5" cy="17.5" r="1.4" fill="#090814" />
      </svg>
    </div>
  );
}

export function GameHud({
  songId,
  activeMod = null,
  gameMode,
  difficulty,
  scrollDirection,
  flipIcons,
  botplay,
  noFail,
  p1,
  p2,
  songTimeMs,
  songDurationMs,
  muted,
  isLowHealth,
  isPicoLosing,
  tankmanBloody = false,
  healthFillRef,
  healthGhostRef,
  iconPairRef,
  onPause,
  onRestart,
  onToggleMute,
  onTouchPress,
  onTouchRelease,
}: GameHudProps) {
  const baseSong = getSongConfig(songId);
  const songTitle = activeMod ? activeMod.title : baseSong.title;
  const oppChar = activeMod ? activeMod.opponentChar : baseSong.opponentChar;
  const playerChar = activeMod ? activeMod.playerChar : baseSong.playerChar;
  const accentColor = activeMod ? '#4ade80' : baseSong.accentColor;
  const oppBarColor =
    oppChar === 'dad'
      ? '#a855f7'
      : oppChar === 'mom'
      ? '#d8558c'
      : oppChar === 'tankman'
      ? tankmanBloody
        ? '#ef4444'
        : '#facc15'
      : oppChar === 'darnell'
      ? '#a855f7'
      : oppChar === 'kb'
      ? '#ef4444'
      : oppChar === 'qt'
      ? '#f472b6'
      : oppChar === 'spooky-dark'
      ? '#fbbf24'
      : oppChar === 'garcello'
      ? '#14b8a6'
      : '#86efac';
  const playerBarColor =
    playerChar === 'pico' || playerChar === 'pico-holding-nene' ? '#4ade80' : '#06d6ff';
  const oppLabel =
    oppChar === 'tankman'
      ? tankmanBloody
        ? 'TANKMAN!'
        : 'TANKMAN'
      : oppChar === 'spooky-dark'
      ? 'SPOOKY KIDS'
      : oppChar.toUpperCase();
  const playerLabel = playerChar === 'pico-holding-nene' ? 'PICO & NENE' : playerChar.toUpperCase();
  const song = {
    title: songTitle,
    accentColor,
    healthBarOppBg: activeMod ? oppBarColor : oppChar === 'tankman' && tankmanBloody ? '#ef4444' : baseSong.healthBarOppBg,
    healthBarPlayerFill: activeMod ? playerBarColor : baseSong.healthBarPlayerFill,
    opponentLabel: activeMod ? oppLabel : oppChar === 'tankman' && tankmanBloody ? 'TANKMAN!' : baseSong.opponentLabel,
    playerLabel: activeMod ? playerLabel : baseSong.playerLabel,
  };
  const [picoIconErr, setPicoIconErr] = useState(false);
  const [bfIconErr, setBfIconErr] = useState(false);
  const isDarnellOpp = oppChar === 'darnell';
  const isMomOpp = oppChar === 'mom';
  const isDadOpp = oppChar === 'dad';
  const isTankmanOpp = oppChar === 'tankman';
  const isPicoNenePlayer = playerChar === 'pico-holding-nene';
  const isPicoPlayer = playerChar === 'pico' || isPicoNenePlayer;
  const is2p = gameMode === '2p';
  const progress =
    songDurationMs > 0 ? Math.max(0, Math.min(1, songTimeMs / songDurationMs)) : 0;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 md:p-5">
      {/* Top cluster */}
      <div className="flex items-start justify-between gap-4">
        <div className="hidden sm:flex flex-col">
          <span className="font-display text-sm tracking-wide text-white ink-outline-sm">
            {song.title} {is2p ? '· 2P' : ''}
          </span>
          <span
            className="text-xs font-bold ink-outline-sm"
            style={{ color: song.accentColor }}
          >
            {DIFFICULTY_LABELS[difficulty]} ·{' '}
            {scrollDirection === 'downscroll' ? 'Downscroll' : 'Upscroll'}
            {!is2p && botplay ? ' · BOTPLAY' : !is2p && noFail ? ' · SIN FALLO' : ''}
          </span>
        </div>

        {/* Top-center Song Timebar */}
        <div className="mx-auto flex flex-col items-center gap-1 w-48 sm:w-72">
          <div className="w-full h-3.5 rounded-full border-[2.5px] border-[#090814] bg-[#131126] overflow-hidden shadow-[0_3px_0_#090814]">
            <div
              className="h-full origin-left transition-transform duration-100"
              style={{ transform: `scaleX(${progress})`, backgroundColor: song.accentColor }}
            />
          </div>
          <span className="font-mono-num text-xs font-extrabold text-white ink-outline-sm">
            {formatSongTime(songTimeMs)} / {formatSongTime(songDurationMs)}
          </span>
        </div>

        {/* Top-right compact square utility icons */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Activar sonido' : 'Silenciar'}
            title="Silenciar [M]"
            className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-[#1e1b36] text-white hover:bg-[#2d2752] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-sky-400" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            aria-label="Reiniciar canción"
            title="Reiniciar [R]"
            className="comic-btn cursor-cross flex h-10 w-10 items-center justify-center rounded-xl bg-[#1e1b36] text-white hover:bg-[#2d2752] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-amber-300" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pausar juego"
            title="Pausa [Esc / P]"
            className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-[#1e1b36] text-white hover:bg-[#2d2752] cursor-pointer"
          >
            <Pause className="h-4 w-4 text-emerald-300" />
          </button>
        </div>
      </div>

      {/* Bottom contrast scrim */}
      <div
        className="fixed inset-x-0 bottom-0 h-32 pointer-events-none -z-10"
        style={{ background: 'linear-gradient(0deg, rgba(9, 8, 20, 0.78) 0%, rgba(9, 8, 20, 0) 100%)' }}
      />

      {/* Bottom cluster: Health Bar + Icons + Stats */}
      <div className="flex flex-col items-center gap-2 pb-1">
        <div className="relative w-full max-w-[540px] px-4">
          <div
            className="relative h-5 w-full rounded-full border-[3.5px] border-[#090814] overflow-hidden shadow-[0_4px_0_#090814]"
            style={{ backgroundColor: song.healthBarOppBg }}
          >
            <div
              ref={healthGhostRef}
              className="absolute inset-y-0 right-0 w-full bg-rose-500/85 origin-right"
              style={{ transform: 'scaleX(0.5)' }}
            />
            <div
              ref={healthFillRef}
              className="absolute inset-y-0 right-0 w-full origin-right"
              style={{
                transform: 'scaleX(0.5)',
                backgroundColor: isLowHealth && !is2p ? '#fb7185' : song.healthBarPlayerFill,
              }}
            />
          </div>

          {/* Dynamic Icons: Pico vs BF (Blammed Erect) or Darnell vs Pico (2Hot) */}
          <div
            ref={iconPairRef}
            className="pointer-events-none absolute top-1/2 left-4 right-4 h-0"
          >
            <div
              className="absolute top-0 flex -translate-x-1/2 -translate-y-1/2 items-center"
              style={{ left: '50%' }}
            >
              {/* LEFT icon (opponent) */}
              {isTankmanOpp ? (
                <div
                  aria-label={isPicoLosing ? 'Tankman perdiendo' : 'Tankman'}
                  className="relative h-14 w-14 -mr-2 flex items-center justify-center"
                  data-icon="tankman"
                  data-icon-state={isPicoLosing ? 'dead' : tankmanBloody ? 'bloody' : 'alive'}
                >
                  <TankmanIcon losing={isPicoLosing} bloody={tankmanBloody} />
                </div>
              ) : isDadOpp ? (
                <div
                  aria-label={isPicoLosing ? 'Daddy Dearest perdiendo' : 'Daddy Dearest'}
                  className="relative h-14 w-14 -mr-2 flex items-center justify-center"
                  data-icon="dad"
                  data-icon-state={isPicoLosing ? 'dead' : 'alive'}
                >
                  <DadIcon losing={isPicoLosing} />
                </div>
              ) : isDarnellOpp ? (
                <div
                  aria-label={isPicoLosing ? 'Darnell perdiendo' : 'Darnell'}
                  className="relative h-14 w-14 -mr-2 flex items-center justify-center"
                  data-icon="darnell"
                  data-icon-state={isPicoLosing ? 'dead' : 'alive'}
                >
                  <DarnellIcon losing={isPicoLosing} />
                </div>
              ) : isMomOpp ? (
                <div
                  aria-label={isPicoLosing ? 'Mom perdiendo' : 'Mom'}
                  className="relative h-14 w-14 -mr-2 flex items-center justify-center"
                  data-icon="mom"
                  data-icon-state={isPicoLosing ? 'dead' : 'alive'}
                >
                  <MomIcon losing={isPicoLosing} />
                </div>
              ) : oppChar === 'kb' ? (
                <div
                  aria-label={isPicoLosing ? 'KB perdiendo' : 'KB'}
                  className="relative h-14 w-14 -mr-2 flex items-center justify-center"
                  data-icon="kb"
                  data-icon-state={isPicoLosing ? 'dead' : 'alive'}
                >
                  <KbIcon losing={isPicoLosing} />
                </div>
              ) : oppChar === 'qt' ? (
                <div
                  aria-label={isPicoLosing ? 'QT perdiendo' : 'QT'}
                  className="relative h-14 w-14 -mr-2 flex items-center justify-center"
                  data-icon="qt"
                  data-icon-state={isPicoLosing ? 'dead' : 'alive'}
                >
                  <QtIcon losing={isPicoLosing} />
                </div>
              ) : oppChar === 'spooky-dark' ? (
                <div
                  aria-label={isPicoLosing ? 'Spooky Kids perdiendo' : 'Spooky Kids'}
                  className="relative h-14 w-14 -mr-2 flex items-center justify-center"
                  data-icon="spooky-dark"
                  data-icon-state={isPicoLosing ? 'dead' : 'alive'}
                >
                  <SpookyDarkIcon losing={isPicoLosing} />
                </div>
              ) : (
                <div
                  aria-label={isPicoLosing ? 'Pico perdiendo' : 'Pico'}
                  className="relative h-14 w-14 overflow-hidden -mr-2 flex items-center justify-center"
                  data-icon="pico"
                  data-icon-state={isPicoLosing ? 'dead' : 'alive'}
                  data-icon-flipped="false"
                >
                  {picoIconErr ? (
                    <PicoIcon losing={isPicoLosing} />
                  ) : (
                    <img
                      src={ICON_PICO_URL}
                      alt="Pico"
                      draggable={false}
                      onError={() => setPicoIconErr(true)}
                      className="max-w-none h-14 w-28 object-cover"
                      style={{
                        transform: isPicoLosing ? 'translateX(-50%)' : 'translateX(0%)',
                      }}
                    />
                  )}
                </div>
              )}

              {/* RIGHT icon (player) */}
              {isPicoNenePlayer ? (
                <div
                  aria-label={isLowHealth ? 'Pico y Nene perdiendo' : 'Pico y Nene'}
                  className="relative h-14 w-14 -ml-2 flex items-center justify-center"
                  data-icon="pico-nene"
                  data-icon-state={isLowHealth ? 'dead' : 'alive'}
                  style={{ transform: flipIcons ? 'scaleX(-1)' : 'none' }}
                >
                  <PicoNeneIcon losing={isLowHealth} />
                </div>
              ) : isPicoPlayer ? (
                <div
                  aria-label={isLowHealth ? 'Pico perdiendo' : 'Pico'}
                  className="relative h-14 w-14 overflow-hidden -ml-2 flex items-center justify-center"
                  data-icon="pico"
                  data-icon-state={isLowHealth ? 'dead' : 'alive'}
                  data-icon-flipped={flipIcons ? 'true' : 'false'}
                  style={{ transform: flipIcons ? 'scaleX(-1)' : 'none' }}
                >
                  {picoIconErr ? (
                    <PicoIcon losing={isLowHealth} />
                  ) : (
                    <img
                      src={ICON_PICO_URL}
                      alt="Pico"
                      draggable={false}
                      onError={() => setPicoIconErr(true)}
                      className="max-w-none h-14 w-28 object-cover"
                      style={{
                        transform: isLowHealth ? 'translateX(-50%)' : 'translateX(0%)',
                      }}
                    />
                  )}
                </div>
              ) : (
                <div
                  aria-label={isLowHealth ? 'Boyfriend perdiendo' : 'Boyfriend'}
                  className="relative h-14 w-14 overflow-hidden -ml-2 flex items-center justify-center"
                  data-icon="bf"
                  data-icon-state={isLowHealth ? 'dead' : 'alive'}
                  data-icon-flipped={flipIcons ? 'true' : 'false'}
                  style={{ transform: flipIcons ? 'scaleX(-1)' : 'none' }}
                >
                  {bfIconErr ? (
                    <BfIcon losing={isLowHealth} />
                  ) : (
                    <img
                      src={ICON_BF_URL}
                      alt="Boyfriend"
                      draggable={false}
                      onError={() => setBfIconErr(true)}
                      className="max-w-none h-14 w-28 object-cover"
                      style={{
                        transform: isLowHealth ? 'translateX(-50%)' : 'translateX(0%)',
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats line */}
        {is2p ? (
          <div
            aria-live="off"
            className="mt-1 flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-2 text-xs sm:text-sm font-extrabold text-white ink-outline-sm"
          >
            <div className="flex flex-wrap items-center gap-x-2.5" data-testid="p1-hud-stats">
              <span style={{ color: song.healthBarOppBg }}>
                J1 {song.opponentLabel} (WASD)
              </span>
              <span className="font-mono-num text-white">{p1.score.toLocaleString('es-ES')}</span>
              <span aria-hidden="true" className="opacity-60">·</span>
              <span>
                F <span className="font-mono-num text-rose-400">{p1.misses}</span>
              </span>
              <span aria-hidden="true" className="opacity-60">·</span>
              <span className="font-mono-num text-[#86efac]">{p1.accuracy.toFixed(0)}%</span>
              {p1.combo > 0 && (
                <span className="font-mono-num text-[#facc15]">×{p1.combo}</span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-x-2.5" data-testid="p2-hud-stats">
              <span style={{ color: song.healthBarPlayerFill }}>
                J2 {song.playerLabel} (←↓↑→)
              </span>
              <span className="font-mono-num text-white">{p2.score.toLocaleString('es-ES')}</span>
              <span aria-hidden="true" className="opacity-60">·</span>
              <span>
                F <span className="font-mono-num text-rose-400">{p2.misses}</span>
              </span>
              <span aria-hidden="true" className="opacity-60">·</span>
              <span className="font-mono-num text-[#38bdf8]">{p2.accuracy.toFixed(0)}%</span>
              {p2.combo > 0 && (
                <span className="font-mono-num text-[#facc15]">×{p2.combo}</span>
              )}
            </div>
          </div>
        ) : (
          <div
            aria-live="off"
            className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5 text-sm sm:text-base font-extrabold text-white ink-outline-sm"
          >
            <span>
              Puntuación <span className="font-mono-num" style={{ color: song.accentColor }}>{p2.score.toLocaleString('es-ES')}</span>
            </span>
            <span aria-hidden="true" className="opacity-60">·</span>
            <span>
              Fallos <span className="font-mono-num text-rose-400">{p2.misses}</span>
            </span>
            <span aria-hidden="true" className="opacity-60">·</span>
            <span>
              Precisión <span className="font-mono-num text-[#4ade80]">{p2.accuracy.toFixed(1)}%</span>
            </span>
            {p2.combo > 0 && (
              <>
                <span aria-hidden="true" className="opacity-60">·</span>
                <span>
                  Combo <span className="font-mono-num text-[#facc15]">{p2.combo}</span>
                </span>
              </>
            )}
          </div>
        )}

        {/* Touch arrow buttons for 1P mobile viewports */}
        {!is2p && (
          <div className="mt-1 flex md:hidden w-full max-w-sm items-center justify-between gap-2 pointer-events-auto">
            {TOUCH_ARROWS.map(({ lane, label, color, rotate }) => (
              <button
                key={lane}
                type="button"
                aria-label={`Nota ${label}`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  onTouchPress(lane);
                }}
                onPointerUp={() => onTouchRelease(lane)}
                onPointerLeave={() => onTouchRelease(lane)}
                onPointerCancel={() => onTouchRelease(lane)}
                className="flex h-14 flex-1 items-center justify-center rounded-xl border-[3px] border-[#090814] bg-[#16142a]/90 active:scale-95"
              >
                <svg
                  viewBox="0 0 36 36"
                  className="h-8 w-8"
                  style={{ transform: rotate }}
                  aria-hidden="true"
                >
                  <polygon
                    points="32,18 16,4 16,12 4,12 4,24 16,24 16,32"
                    fill={color}
                    stroke="#090814"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ))}
          </div>
        )}

        <span className="sr-only">Vida máxima {MAX_HEALTH}</span>
      </div>
    </div>
  );
}
