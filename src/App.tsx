/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { FastForward } from 'lucide-react';
import { CharacterSelect } from './components/CharacterSelect';
import { CutscenePlayer } from './components/CutscenePlayer';
import { DeathOverlay } from './components/DeathOverlay';
import { GameHud } from './components/GameHud';
import { ModsModal } from './components/ModsModal';
import { OptionsModal } from './components/OptionsModal';
import { PauseModal } from './components/PauseModal';
import { SongSelect } from './components/SongSelect';
import { TitleScreen } from './components/TitleScreen';
import { VictoryModal } from './components/VictoryModal';
import { WeekSelect } from './components/WeekSelect';
import { DEFAULT_GAME_SETTINGS, FnFGameEngine } from './game/engine';
import { type CustomModSummary, deleteCustomMod, listCustomMods } from './game/modStore';
import { MAX_HEALTH, START_HEALTH } from './game/rules';
import { isValidSongId } from './game/songs';
import type { GameSettings, HudSnapshot, PlayerStats } from './game/types';

const EMPTY_PLAYER: PlayerStats = {
  score: 0,
  combo: 0,
  maxCombo: 0,
  misses: 0,
  accuracy: 100,
  rank: 'S+',
  ratings: { sick: 0, good: 0, bad: 0, shit: 0, miss: 0 },
  lastJudgment: null,
};

const INITIAL_HUD: HudSnapshot = {
  ...DEFAULT_GAME_SETTINGS,
  phase: 'title',
  deathSubPhase: 'dies',
  score: 0,
  bestScore: 0,
  isNewHighScore: false,
  songRanks: {},
  combo: 0,
  maxCombo: 0,
  misses: 0,
  health: START_HEALTH,
  accuracy: 100,
  rank: 'S+',
  ratings: { sick: 0, good: 0, bad: 0, shit: 0, miss: 0 },
  p1: EMPTY_PLAYER,
  p2: EMPTY_PLAYER,
  songTimeMs: 0,
  songDurationMs: 107294,
  lastJudgment: null,
  bfAnim: 'idle',
  picoAnim: 'idle',
  playableChar: 'bf',
  tankmanBloody: false,
  endingSubtitle: '',
  loadProgress: { loaded: 0, total: 8, label: 'Preparando escenario...' },
  loadError: null,
  activeWeekId: null,
  activeWeekStep: 0,
  activeCutscene: null,
  activeMod: null,
  weekCompleted: false,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<FnFGameEngine | null>(null);

  const healthFillRef = useRef<HTMLDivElement | null>(null);
  const healthGhostRef = useRef<HTMLDivElement | null>(null);
  const iconPairRef = useRef<HTMLDivElement | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [modsOpen, setModsOpen] = useState(false);
  const [customMods, setCustomMods] = useState<CustomModSummary[]>([]);
  const [isLowHealth, setIsLowHealth] = useState(false);
  const [isPicoLosing, setIsPicoLosing] = useState(false);
  const lowHealthRef = useRef(false);
  const picoLosingRef = useRef(false);

  const refreshMods = () => {
    void listCustomMods().then((mods) => setCustomMods(mods));
  };

  useEffect(() => {
    refreshMods();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new FnFGameEngine(canvas, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onHealthFrame: (health, ghostHealth, beatBounce, isLow) => {
        const fillRatio = Math.max(0, Math.min(1, health / MAX_HEALTH));
        const ghostRatio = Math.max(0, Math.min(1, ghostHealth / MAX_HEALTH));

        if (healthFillRef.current) {
          healthFillRef.current.style.transform = `scaleX(${fillRatio})`;
        }
        if (healthGhostRef.current) {
          healthGhostRef.current.style.transform = `scaleX(${ghostRatio})`;
        }
        if (iconPairRef.current) {
          const iconInner = iconPairRef.current.firstElementChild as HTMLElement | null;
          if (iconInner) {
            const leftPct = (1 - fillRatio) * 100;
            const bopScale = 1 + beatBounce * 0.16;
            iconInner.style.left = `${leftPct}%`;
            iconInner.style.transform = `translate(-50%, -50%) scale(${bopScale})`;
          }
        }
        if (lowHealthRef.current !== isLow) {
          lowHealthRef.current = isLow;
          setIsLowHealth(isLow);
        }
        const oppLosing = fillRatio > 0.8;
        if (picoLosingRef.current !== oppLosing) {
          picoLosingRef.current = oppLosing;
          setIsPicoLosing(oppLosing);
        }
      },
    });

    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    const songParam = params.get('song');
    const validSong = isValidSongId(songParam) ? songParam : undefined;
    if (validSong) {
      engine.selectSong(validSong);
    }
    if (params.get('autostart') === '1') {
      engine.requestAutostart(validSong);
    } else if (params.get('weeks') === '1') {
      engine.openWeekSelect();
    } else if (params.get('select') === '1') {
      engine.openSongSelect();
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const currentSettings: GameSettings = {
    songId: hud.songId,
    gameMode: hud.gameMode,
    difficulty: hud.difficulty,
    scrollDirection: hud.scrollDirection,
    scrollSpeedMultiplier: hud.scrollSpeedMultiplier,
    noteOffsetMs: hud.noteOffsetMs,
    ghostTapping: hud.ghostTapping,
    botplay: hud.botplay,
    noFail: hud.noFail,
    cameraZoomEnabled: hud.cameraZoomEnabled,
    flashingLights: hud.flashingLights,
    hitsounds: hud.hitsounds,
    middleScroll: hud.middleScroll,
    flipIcons: hud.flipIcons,
    cursorSkin: hud.cursorSkin,
    muted: hud.muted,
    trackVolumes: hud.trackVolumes,
  };

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#090814]">
      <canvas
        ref={canvasRef}
        data-testid="fnf-canvas"
        aria-label="Escenario del juego FNF"
        className="block h-full w-full touch-none"
      />

      {hud.phase === 'title' && (
        <TitleScreen
          gameMode={hud.gameMode}
          difficulty={hud.difficulty}
          scrollDirection={hud.scrollDirection}
          bestScore={hud.bestScore}
          muted={hud.muted}
          isLoading={false}
          loadProgress={hud.loadProgress}
          loadError={hud.loadError}
          onStart={() => {
            setOptionsOpen(false);
            engineRef.current?.openSongSelect();
          }}
          onOpenWeeks={() => {
            setOptionsOpen(false);
            engineRef.current?.openWeekSelect();
          }}
          onOpenMods={() => setModsOpen(true)}
          onGameModeChange={(m) => engineRef.current?.setGameMode(m)}
          onDifficultyChange={(d) => engineRef.current?.setDifficulty(d)}
          onScrollChange={(s) => engineRef.current?.setScrollDirection(s)}
          onOpenOptions={() => setOptionsOpen(true)}
          onToggleMute={() => engineRef.current?.toggleMute()}
        />
      )}

      {hud.phase === 'weekSelect' && (
        <WeekSelect
          muted={hud.muted}
          isLoading={false}
          loadProgress={hud.loadProgress}
          loadError={hud.loadError}
          onStartWeek={(weekId) => {
            setOptionsOpen(false);
            engineRef.current?.startWeek(weekId);
          }}
          onBack={() => engineRef.current?.returnToTitle()}
          onOpenOptions={() => setOptionsOpen(true)}
          onToggleMute={() => engineRef.current?.toggleMute()}
        />
      )}

      {hud.phase === 'cutscene' && hud.activeCutscene && (
        <CutscenePlayer
          key={hud.activeCutscene.videoUrl}
          cutscene={hud.activeCutscene}
          muted={hud.muted}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onFinish={() => engineRef.current?.finishCutscene()}
        />
      )}

      {hud.phase === 'picoIntro' && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-end justify-end p-6">
          <button
            type="button"
            data-skip-intro="true"
            onClick={() => engineRef.current?.finishPicoIntro(true)}
            className="pointer-events-auto comic-btn flex h-11 items-center gap-2 rounded-xl bg-[#facc15] px-5 font-display text-base tracking-wide text-[#090814] hover:bg-[#fde047] cursor-pointer"
          >
            <FastForward className="h-4 w-4 fill-[#090814]" />
            Saltar intro
          </button>
        </div>
      )}

      {hud.phase === 'tankmanEnding' && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-end gap-5 p-6">
          {hud.endingSubtitle && (
            <div className="max-w-2xl rounded-2xl border-[3px] border-[#090814] bg-black/80 px-5 py-2.5 text-center font-display text-xl sm:text-2xl tracking-wide text-[#facc15] ink-outline-sm">
              {hud.endingSubtitle}
            </div>
          )}
          <div className="flex w-full justify-end">
            <button
              type="button"
              data-skip-ending="true"
              onClick={() => engineRef.current?.finishTankmanEnding()}
              className="pointer-events-auto comic-btn flex h-11 items-center gap-2 rounded-xl bg-[#facc15] px-5 font-display text-base tracking-wide text-[#090814] hover:bg-[#fde047] cursor-pointer"
            >
              <FastForward className="h-4 w-4 fill-[#090814]" />
              Saltar final
            </button>
          </div>
        </div>
      )}

      {hud.phase === 'charSelect' && (
        <CharacterSelect
          currentChar={hud.playableChar}
          onSelectChar={(char) => engineRef.current?.setPlayableChar(char)}
          onClose={() => engineRef.current?.closeCharSelect()}
        />
      )}

      {(hud.phase === 'songSelect' || hud.phase === 'loading') && (
        <SongSelect
          selectedSongId={hud.songId}
          playableChar={hud.playableChar}
          gameMode={hud.gameMode}
          difficulty={hud.difficulty}
          scrollDirection={hud.scrollDirection}
          bestScore={hud.bestScore}
          songRanks={hud.songRanks}
          muted={hud.muted}
          isLoading={hud.phase === 'loading'}
          loadProgress={hud.loadProgress}
          loadError={hud.loadError}
          customMods={customMods}
          onSelectSong={(id) => engineRef.current?.selectSong(id)}
          onOpenCharSelect={() => engineRef.current?.openCharSelect()}
          onGameModeChange={(m) => engineRef.current?.setGameMode(m)}
          onDifficultyChange={(d) => engineRef.current?.setDifficulty(d)}
          onScrollChange={(s) => engineRef.current?.setScrollDirection(s)}
          onPlay={() => {
            setOptionsOpen(false);
            void engineRef.current?.startSong();
          }}
          onPlayMod={(modId) => {
            setOptionsOpen(false);
            setModsOpen(false);
            void engineRef.current?.startCustomMod(modId);
          }}
          onOpenMods={() => setModsOpen(true)}
          onBack={() => engineRef.current?.returnToTitle()}
          onOpenOptions={() => setOptionsOpen(true)}
          onToggleMute={() => engineRef.current?.toggleMute()}
        />
      )}

      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <GameHud
          songId={hud.songId}
          activeMod={hud.activeMod}
          gameMode={hud.gameMode}
          difficulty={hud.difficulty}
          scrollDirection={hud.scrollDirection}
          flipIcons={hud.flipIcons}
          botplay={hud.botplay}
          noFail={hud.noFail}
          p1={hud.p1}
          p2={hud.p2}
          songTimeMs={hud.songTimeMs}
          songDurationMs={hud.songDurationMs}
          muted={hud.muted}
          isLowHealth={isLowHealth}
          isPicoLosing={isPicoLosing}
          tankmanBloody={hud.tankmanBloody}
          healthFillRef={healthFillRef}
          healthGhostRef={healthGhostRef}
          iconPairRef={iconPairRef}
          onPause={() => engineRef.current?.pauseSong()}
          onRestart={() => {
            setOptionsOpen(false);
            void engineRef.current?.startSong();
          }}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onTouchPress={(lane) => engineRef.current?.pressLane(lane, 'player')}
          onTouchRelease={(lane) => engineRef.current?.releaseLane(lane, 'player')}
        />
      )}

      {hud.phase === 'paused' && !optionsOpen && (
        <PauseModal
          settings={currentSettings}
          onResume={() => void engineRef.current?.resumeSong()}
          onRestart={() => void engineRef.current?.startSong()}
          onTitle={() => {
            setOptionsOpen(false);
            engineRef.current?.openSongSelect();
          }}
          onOpenOptions={() => setOptionsOpen(true)}
          onScrollChange={(s) => engineRef.current?.setScrollDirection(s)}
          onGhostTappingChange={(v) => engineRef.current?.setGhostTapping(v)}
          onTrackVolumeChange={(id, val) => engineRef.current?.setTrackVolume(id, val)}
        />
      )}

      {optionsOpen && (
        <OptionsModal
          settings={currentSettings}
          onUpdate={(patch) => engineRef.current?.updateSettings(patch)}
          onTrackVolumeChange={(id, val) => engineRef.current?.setTrackVolume(id, val)}
          onReset={() => engineRef.current?.resetDefaultOptions()}
          onClose={() => setOptionsOpen(false)}
        />
      )}

      {modsOpen && (
        <ModsModal
          mods={customMods}
          onModsChanged={refreshMods}
          onPlayMod={(modId) => {
            setModsOpen(false);
            setOptionsOpen(false);
            void engineRef.current?.startCustomMod(modId);
          }}
          onDeleteMod={(modId) => {
            engineRef.current?.clearActiveModIfDeleted(modId);
            void deleteCustomMod(modId).then(() => refreshMods());
          }}
          onClose={() => setModsOpen(false)}
        />
      )}

      {hud.phase === 'death' && (
        <DeathOverlay
          subPhase={hud.deathSubPhase}
          score={hud.p2.score}
          misses={hud.p2.misses}
          onRetry={() => engineRef.current?.confirmDeathRetry()}
          onTitle={() => engineRef.current?.openSongSelect()}
        />
      )}

      {hud.phase === 'victory' && (
        <VictoryModal
          songId={hud.songId}
          activeMod={hud.activeMod}
          gameMode={hud.gameMode}
          difficulty={hud.difficulty}
          bestScore={hud.bestScore}
          isNewHighScore={hud.isNewHighScore}
          p1={hud.p1}
          p2={hud.p2}
          isWeekInProgress={hud.activeWeekId !== null}
          weekCompleted={hud.weekCompleted}
          onNextWeekStep={() => engineRef.current?.advanceWeekStep()}
          onPlayAgain={() => void engineRef.current?.startSong()}
          onTitle={() => engineRef.current?.openSongSelect()}
        />
      )}
    </main>
  );
}
