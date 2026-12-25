import { useEffect, useState } from 'react';
import { Home, Play, Trophy } from 'lucide-react';
import { determineTwoPlayerWinner } from '../game/rules';
import {
  RESULTS_DIFF_URLS,
  RESULTS_HEADER_PNG_URL,
  RESULTS_HEADER_XML_URL,
  RESULTS_HIGHSCORE_PNG_URL,
  RESULTS_HIGHSCORE_XML_URL,
  RESULTS_RANK_SCROLL_URLS,
  RESULTS_RANK_TEXT_URLS,
  RESULTS_RATINGS_POPIN_PNG_URL,
  RESULTS_RATINGS_POPIN_XML_URL,
  RESULTS_SCORE_POPIN_PNG_URL,
  RESULTS_SCORE_POPIN_XML_URL,
  RESULTS_SOUND_SYSTEM_PNG_URL,
  RESULTS_SOUND_SYSTEM_XML_URL,
  RESULTS_TOP_BAR_URL,
  getResultsRankAccent,
  getResultsRankBackdrop,
  getResultsRankKey,
} from '../game/resultsAssets';
import { DIFFICULTY_LABELS, getSongConfig } from '../game/songs';
import type {
  ActiveModHudSummary,
  Difficulty,
  GameMode,
  PlayerStats,
  RankGrade,
  SongId,
} from '../game/types';
import {
  ClearPercentSprite,
  DigitalScoreStrip,
  ResultsAnimatedSprite,
  ResultsCharacterCanvas,
  TallieNumberCanvas,
} from './ResultsSprites';

interface VictoryModalProps {
  songId: SongId;
  activeMod?: ActiveModHudSummary | null;
  gameMode: GameMode;
  difficulty: Difficulty;
  bestScore: number;
  isNewHighScore?: boolean;
  p1: PlayerStats;
  p2: PlayerStats;
  onPlayAgain: () => void;
  onTitle: () => void;
  isWeekInProgress?: boolean;
  weekCompleted?: boolean;
  onNextWeekStep?: () => void;
}

const RANK_COLORS: Record<RankGrade, string> = {
  'S+': '#facc15',
  S: '#38bdf8',
  A: '#4ade80',
  B: '#a78bfa',
  C: '#fb923c',
  D: '#f87171',
  F: '#f43f5e',
};

function SideColumn({
  label,
  accent,
  stats,
  isWinner,
}: {
  label: string;
  accent: string;
  stats: PlayerStats;
  isWinner: boolean;
}) {
  return (
    <div
      className={`rounded-xl border-[3px] p-4 ${
        isWinner ? 'border-[#facc15] bg-[#1c1a36]' : 'border-[#090814] bg-[#100e21]'
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-display text-sm tracking-wide" style={{ color: accent }}>
          {isWinner && <Trophy className="h-4 w-4 text-[#facc15]" />}
          {label}
        </span>
        <span
          className="rounded-lg border-2 border-[#090814] bg-[#090814] px-2 py-0.5 font-display text-base"
          style={{ color: RANK_COLORS[stats.rank] }}
        >
          {stats.rank}
        </span>
      </div>
      <div className="font-mono-num text-2xl font-extrabold text-white">
        {stats.score.toLocaleString('es-ES')}
      </div>
      <div className="mt-1 flex items-center justify-between font-mono-num text-xs font-bold text-slate-300">
        <span>{stats.accuracy.toFixed(1)}%</span>
        <span>Máx ×{stats.maxCombo}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-0.5 border-t border-white/10 pt-2 font-mono-num text-[11px] font-bold">
        <span className="text-sky-400">S:{stats.ratings.sick}</span>
        <span className="text-emerald-400">G:{stats.ratings.good}</span>
        <span className="text-amber-300">B:{stats.ratings.bad}</span>
        <span className="text-orange-400">SH:{stats.ratings.shit}</span>
        <span className="text-rose-400">M:{stats.ratings.miss}</span>
      </div>
    </div>
  );
}

export function VictoryModal({
  songId,
  activeMod = null,
  gameMode,
  difficulty,
  bestScore,
  isNewHighScore = false,
  p1,
  p2,
  onPlayAgain,
  onTitle,
  isWeekInProgress = false,
  weekCompleted = false,
  onNextWeekStep,
}: VictoryModalProps) {
  const baseSong = getSongConfig(songId);
  const song = activeMod
    ? {
        title: activeMod.title,
        accentColor: '#4ade80',
        opponentLabel: activeMod.opponentChar.toUpperCase(),
        playerLabel: activeMod.playerChar.toUpperCase(),
        playerChar: activeMod.playerChar,
        healthBarOppBg:
          activeMod.opponentChar === 'pico'
            ? '#86efac'
            : activeMod.opponentChar === 'mom'
            ? '#d8558c'
            : activeMod.opponentChar === 'kb'
            ? '#ef4444'
            : activeMod.opponentChar === 'qt'
            ? '#f472b6'
            : activeMod.opponentChar === 'spooky-dark'
            ? '#fbbf24'
            : '#a855f7',
        healthBarPlayerFill:
          activeMod.playerChar === 'pico' || activeMod.playerChar === 'pico-holding-nene'
            ? '#4ade80'
            : '#06d6ff',
      }
    : baseSong;

  const is2p = gameMode === '2p';
  const isPicoPlayer = song.playerChar === 'pico' || song.playerChar === 'pico-holding-nene';
  const winner = determineTwoPlayerWinner(p1.score, p2.score, p1.accuracy, p2.accuracy);
  const rankKey = getResultsRankKey(p2.rank, p2.accuracy);
  const rankAccent = getResultsRankAccent(rankKey);
  const backdrop = getResultsRankBackdrop(rankKey);
  const totalNotes =
    p2.ratings.sick + p2.ratings.good + p2.ratings.bad + p2.ratings.shit + p2.ratings.miss;

  // Smooth count-up progress for the official FNF results reveal
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (is2p) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 950;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [is2p]);

  // Keyboard shortcuts (Enter to replay/continue, Escape to return to song select)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter') {
        e.preventDefault();
        if (isWeekInProgress && !weekCompleted && onNextWeekStep) {
          onNextWeekStep();
        } else {
          onPlayAgain();
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onTitle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isWeekInProgress, weekCompleted, onNextWeekStep, onPlayAgain, onTitle]);

  const headline = weekCompleted
    ? '¡WEEKEND 1 COMPLETADO!'
    : is2p
    ? winner === 'p1'
      ? `¡GANA J1 ${song.opponentLabel}!`
      : winner === 'p2'
      ? `¡GANA J2 ${song.playerLabel}!`
      : '¡EMPATE!'
    : song.title;

  if (is2p) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="victory-title"
        className="fixed inset-0 z-30 flex items-center justify-center bg-[#090814]/88 p-4"
      >
        <div className="comic-card w-full max-w-xl rounded-2xl bg-[#18162c] p-6 text-white">
          <p className="text-xs font-bold" style={{ color: song.accentColor }}>
            {song.title} · {DIFFICULTY_LABELS[difficulty]} · Duelo 2P
          </p>
          <h2 id="victory-title" className="mt-0.5 font-display text-3xl text-white ink-outline-sm">
            {headline}
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SideColumn
              label={`J1 ${song.opponentLabel} (WASD)`}
              accent={song.healthBarOppBg}
              stats={p1}
              isWinner={winner === 'p1'}
            />
            <SideColumn
              label={`J2 ${song.playerLabel} (←↓↑→)`}
              accent={song.healthBarPlayerFill}
              stats={p2}
              isWinner={winner === 'p2'}
            />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onPlayAgain}
              className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-[#3ef047] py-3 font-display text-base text-[#090814] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-[#090814]" />
              Jugar de nuevo
            </button>
            <button
              type="button"
              onClick={onTitle}
              className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-[#2a254d] py-3 text-sm font-bold text-white cursor-pointer"
            >
              <Home className="h-4 w-4" />
              Menú principal
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      data-results-rank={rankKey}
      className="fixed inset-0 z-30 flex flex-col overflow-hidden text-white"
      style={{
        background: `linear-gradient(155deg, ${backdrop.top} 0%, ${backdrop.bottom} 100%)`,
      }}
    >
      {/* Subtle tilted dark diagonal backing on the left stats side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-[56%] bg-[#0b0818]/92"
        style={{ clipPath: 'polygon(0 0, 100% 0, 88% 100%, 0% 100%)' }}
      />

      {/* Right-edge vertical scrolling rank marquee */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-2 hidden sm:flex items-center overflow-hidden opacity-40"
      >
        <img
          src={RESULTS_RANK_TEXT_URLS[rankKey]}
          alt=""
          draggable={false}
          className="h-[110%] w-auto object-contain"
        />
      </div>

      {/* Top official black slanted results bar */}
      <div className="relative z-10 flex shrink-0 items-center justify-between px-4 sm:px-8 pt-3 pb-2">
        <img
          src={RESULTS_TOP_BAR_URL}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full object-cover object-top"
        />
        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <ResultsAnimatedSprite
            xmlUrl={RESULTS_HEADER_XML_URL}
            pngUrl={RESULTS_HEADER_PNG_URL}
            fps={24}
            className="h-12 sm:h-14 w-auto shrink-0"
            alt="RESULTS"
          />
          <div className="min-w-0">
            <h2
              id="victory-title"
              className="truncate font-display text-xl sm:text-3xl leading-tight text-white ink-outline-sm"
            >
              {weekCompleted ? '¡WEEKEND 1!' : song.title}
            </h2>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <img
                src={RESULTS_DIFF_URLS[difficulty]}
                alt={DIFFICULTY_LABELS[difficulty]}
                draggable={false}
                className="h-4 w-auto object-contain"
              />
              <span aria-hidden="true">·</span>
              <span style={{ color: rankAccent }}>{rankKey}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">Rango {p2.rank}</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 hidden md:flex items-center overflow-hidden max-w-[360px]">
          <img
            src={RESULTS_RANK_SCROLL_URLS[rankKey]}
            alt={rankKey}
            draggable={false}
            className="h-8 w-auto object-contain drop-shadow-[0_3px_0_#090814]"
          />
        </div>
      </div>

      {/* Main split body: Left stats sheet + Right animated BF/Pico rank showcase */}
      <div className="relative z-10 grid flex-1 min-h-0 grid-cols-1 md:grid-cols-12 items-center gap-4 px-5 sm:px-9 pb-4">
        {/* Left column: official spritesheet stats */}
        <div className="md:col-span-6 flex flex-col justify-center gap-3 max-w-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ClearPercentSprite percent={p2.accuracy * progress} />
            {isNewHighScore && (
              <ResultsAnimatedSprite
                xmlUrl={RESULTS_HIGHSCORE_XML_URL}
                pngUrl={RESULTS_HIGHSCORE_PNG_URL}
                fps={24}
                loop
                loopFromFrame={16}
                className="h-12 w-auto"
                alt="Nuevo récord"
              />
            )}
          </div>

          {/* Categories pop-in + Tallies */}
          <div className="flex items-center gap-4">
            <ResultsAnimatedSprite
              xmlUrl={RESULTS_RATINGS_POPIN_XML_URL}
              pngUrl={RESULTS_RATINGS_POPIN_PNG_URL}
              fps={24}
              className="hidden sm:block h-44 w-auto shrink-0"
              alt="Categorías"
            />
            <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-1.5 rounded-xl bg-white/5 px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-300">Total</span>
                <TallieNumberCanvas value={Math.round(totalNotes * progress)} color="#ffffff" className="h-6 w-auto" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-amber-300">Combo</span>
                <TallieNumberCanvas value={Math.round(p2.maxCombo * progress)} color="#fde047" className="h-6 w-auto" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-sky-300">Sick</span>
                <TallieNumberCanvas value={Math.round(p2.ratings.sick * progress)} color="#38bdf8" className="h-6 w-auto" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-emerald-300">Good</span>
                <TallieNumberCanvas value={Math.round(p2.ratings.good * progress)} color="#4ade80" className="h-6 w-auto" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-amber-200">Bad</span>
                <TallieNumberCanvas value={Math.round(p2.ratings.bad * progress)} color="#fbbf24" className="h-6 w-auto" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-orange-300">Shit</span>
                <TallieNumberCanvas value={Math.round(p2.ratings.shit * progress)} color="#fb923c" className="h-6 w-auto" />
              </div>
              <div className="col-span-2 flex items-center justify-between gap-2 border-t border-white/10 pt-1">
                <span className="text-xs font-extrabold text-rose-300">Missed</span>
                <TallieNumberCanvas value={Math.round(p2.ratings.miss * progress)} color="#fb7185" className="h-6 w-auto" />
              </div>
            </div>
          </div>

          {/* Score pop-in & Digital Score strip */}
          <div className="flex flex-col gap-1 pt-1">
            <div className="flex items-center justify-between gap-3">
              <ResultsAnimatedSprite
                xmlUrl={RESULTS_SCORE_POPIN_XML_URL}
                pngUrl={RESULTS_SCORE_POPIN_PNG_URL}
                fps={24}
                className="h-8 w-auto"
                alt="Puntuación"
              />
              <span className="font-mono-num text-xs font-bold text-slate-300">
                Récord {bestScore.toLocaleString('es-ES')}
              </span>
            </div>
            <DigitalScoreStrip
              score={Math.round(p2.score * progress)}
              className="h-12 sm:h-14 w-auto max-w-full"
            />
          </div>

          {/* Action buttons */}
          <div className="mt-1 grid grid-cols-2 gap-3 max-w-md">
            {isWeekInProgress && !weekCompleted && onNextWeekStep ? (
              <button
                type="button"
                data-start="true"
                onClick={onNextWeekStep}
                className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-[#fb923c] py-3 font-display text-base text-[#090814] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-[#090814]" />
                Continuar semana
              </button>
            ) : (
              <button
                type="button"
                data-start="true"
                onClick={onPlayAgain}
                className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-[#3ef047] py-3 font-display text-base text-[#090814] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-[#090814]" />
                Jugar de nuevo
              </button>
            )}
            <button
              type="button"
              onClick={onTitle}
              className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-[#2a254d] py-3 text-sm font-bold text-white cursor-pointer"
            >
              <Home className="h-4 w-4" />
              Menú principal
            </button>
          </div>
        </div>

        {/* Right column: Giant animated BF / Pico rank showcase + sound system */}
        <div className="md:col-span-6 relative hidden md:flex h-full min-h-[420px] items-end justify-center overflow-visible">
          <ResultsAnimatedSprite
            xmlUrl={RESULTS_SOUND_SYSTEM_XML_URL}
            pngUrl={RESULTS_SOUND_SYSTEM_PNG_URL}
            fps={24}
            loop
            loopFromFrame={45}
            className="pointer-events-none absolute -left-10 bottom-0 h-72 w-auto opacity-90"
            alt=""
          />
          <div className="relative z-10 h-[112%] max-h-[760px] w-[115%] max-w-[760px] translate-y-4">
            <ResultsCharacterCanvas isPico={isPicoPlayer} rankKey={rankKey} />
          </div>
        </div>
      </div>
    </div>
  );
}
