'use client';

import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AUDIO_TRACKS,
  EXPERIENCE_BEATS,
  type ExperienceBeatId,
  type Playable3DDivisionId,
} from '@/data/experience';
import { ORGANIZATION_PROFILE } from '@/data/organization';
import {
  getPlayersByDivision,
  getPlayersWithCharacters,
} from '@/data/selectors';
import { ExperienceAudioController } from '@/components/experience/AudioController';
import { ExperienceHudPanels } from '@/components/experience/ExperienceHudPanels';
import {
  MatchdayWorldEngine,
  type InspectCameraPreset,
  type LoadProgressSnapshot,
} from '@/components/experience/MatchdayWorldEngine';
import type { CharacterKey, PlayerWithCharacter } from '@/types/roster';

export interface FullExperienceShellProps {
  readonly initialBeat: ExperienceBeatId;
  readonly onBeatChange: (beat: ExperienceBeatId) => void;
  readonly onSwitchToStandard: (targetHref?: string) => void;
}

export default function FullExperienceShell({
  initialBeat,
  onBeatChange,
  onSwitchToStandard,
}: FullExperienceShellProps): React.JSX.Element {
  const [selectedDivision, setSelectedDivision] =
    useState<Playable3DDivisionId>('prime');

  const divisionPlayers = useMemo(
    () => getPlayersWithCharacters(getPlayersByDivision(selectedDivision)),
    [selectedDivision]
  );

  const canvasHostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<MatchdayWorldEngine | null>(null);
  const audioRef = useRef<ExperienceAudioController | null>(null);

  const [activeBeat, setActiveBeat] = useState<ExperienceBeatId>(initialBeat);
  const [inspectedPlayer, setInspectedPlayer] =
    useState<PlayerWithCharacter | null>(null);
  const [isInitialReady, setIsInitialReady] = useState(false);
  const [showIntroSkip, setShowIntroSkip] = useState(initialBeat === 'tunnel');
  const [loadProgress, setLoadProgress] = useState<LoadProgressSnapshot>({
    stage: 'initial',
    loadedCount: 0,
    totalInitialCount: 5,
    percent: 0,
    currentLabel: 'Menginisialisasi arena 3D AVOID CITY...',
    loadedCharacters: [],
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);

  // Audio state (strictly OFF by default, zero autoplay)
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioTrack, setAudioTrack] = useState<'lobby' | 'match'>('lobby');
  const [audioVolume, setAudioVolume] = useState(0.45);
  const [animationsPaused, setAnimationsPaused] = useState(false);
  const [liveFps, setLiveFps] = useState<number | null>(null);

  const playersRef = useRef(divisionPlayers);
  playersRef.current = divisionPlayers;

  const handleSelectPlayer = useCallback(
    (player: PlayerWithCharacter) => {
      setActiveBeat('squad');
      onBeatChange('squad');
      setInspectedPlayer(player);
      setShowIntroSkip(false);
      void engineRef.current?.inspectCharacter(player.characterKey);
    },
    [onBeatChange]
  );

  const handleCharacterRaySelect = useCallback(
    (charKey: CharacterKey) => {
      const matched =
        playersRef.current.find(
          (p) => p.characterKey === charKey && p.leadershipRole !== null
        ) ?? playersRef.current.find((p) => p.characterKey === charKey);
      if (matched) {
        handleSelectPlayer(matched);
      }
    },
    [handleSelectPlayer]
  );

  const handleSelectDivision = useCallback((divisionId: Playable3DDivisionId) => {
    setSelectedDivision(divisionId);
    setInspectedPlayer(null);
    engineRef.current?.setActiveDivision(divisionId);
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setAnimationsPaused(prefersReduced);
    if (prefersReduced) {
      setShowIntroSkip(false);
    }

    setErrorMessage(null);
    setContextLost(false);
    setIsInitialReady(false);

    const audio = new ExperienceAudioController();
    audioRef.current = audio;

    let engine: MatchdayWorldEngine | null = null;
    try {
      engine = new MatchdayWorldEngine(host, initialBeat, prefersReduced, {
        onProgress: (snap) => setLoadProgress(snap),
        onInitialReady: () => {
          setIsInitialReady(true);
          if (!prefersReduced && initialBeat === 'tunnel') {
            window.setTimeout(() => setShowIntroSkip(false), 2300);
          }
        },
        onCharacterSelect: handleCharacterRaySelect,
        onContextLost: () => setContextLost(true),
        onFatalError: (msg) => setErrorMessage(msg),
        onFpsSample: (fps) => setLiveFps(fps),
      });
      engineRef.current = engine;
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Gagal menginisialisasi renderer WebGL 3D.'
      );
    }

    return () => {
      engine?.dispose();
      engineRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, [initialBeat, handleCharacterRaySelect, retryNonce]);

  const handleNavigateBeat = useCallback(
    (beat: ExperienceBeatId) => {
      setActiveBeat(beat);
      onBeatChange(beat);
      setInspectedPlayer(null);
      setShowIntroSkip(false);
      engineRef.current?.navigateToBeat(beat);
    },
    [onBeatChange]
  );

  const handleCloseInspect = useCallback(() => {
    setInspectedPlayer(null);
    engineRef.current?.navigateToBeat('squad');
  }, []);

  const handleCyclePlayer = useCallback(
    (delta: number) => {
      if (!inspectedPlayer) return;
      const idx = divisionPlayers.findIndex((p) => p.id === inspectedPlayer.id);
      if (idx < 0) return;
      const next =
        divisionPlayers[
          (idx + delta + divisionPlayers.length) % divisionPlayers.length
        ];
      if (next) {
        handleSelectPlayer(next);
      }
    },
    [inspectedPlayer, divisionPlayers, handleSelectPlayer]
  );

  const handleToggleAudio = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    const next = !audioEnabled;
    const started = await audio.setEnabled(next);
    setAudioEnabled(started);
  }, [audioEnabled]);

  const handleSwitchTrack = useCallback(
    async (track: 'lobby' | 'match') => {
      setAudioTrack(track);
      if (audioRef.current && audioEnabled) {
        await audioRef.current.switchTrack(track);
      }
    },
    [audioEnabled]
  );

  const handleVolumeChange = useCallback((vol: number) => {
    setAudioVolume(vol);
    audioRef.current?.setVolume(vol);
  }, []);

  const handleToggleAnimations = useCallback(() => {
    setAnimationsPaused((prev) => {
      const next = !prev;
      engineRef.current?.setAnimationsPaused(next);
      return next;
    });
  }, []);

  const handleRotateInspect = useCallback((deltaRad: number) => {
    engineRef.current?.rotateInspectBy(deltaRad);
  }, []);

  const handleCameraPreset = useCallback((preset: InspectCameraPreset) => {
    engineRef.current?.setInspectCameraPreset(preset);
  }, []);

  const handleSkipIntro = useCallback(() => {
    setShowIntroSkip(false);
    engineRef.current?.skipIntro();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (event.key === 'Escape' && inspectedPlayer) {
        event.preventDefault();
        handleCloseInspect();
        return;
      }
      if (inspectedPlayer && event.key === 'ArrowLeft') {
        event.preventDefault();
        handleCyclePlayer(-1);
        return;
      }
      if (inspectedPlayer && event.key === 'ArrowRight') {
        event.preventDefault();
        handleCyclePlayer(1);
        return;
      }

      const beat = EXPERIENCE_BEATS.find((b) => b.keyHint === event.key);
      if (beat) {
        event.preventDefault();
        handleNavigateBeat(beat.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedPlayer, handleCloseInspect, handleCyclePlayer, handleNavigateBeat]);

  return (
    <div
      data-testid="full-experience-shell"
      data-fps={liveFps ?? ''}
      data-loaded-chars={loadProgress.loadedCharacters.length}
      className="fixed inset-0 z-[450] overflow-hidden bg-bg-canvas text-ink-primary select-none"
    >
      <div
        ref={canvasHostRef}
        data-testid="three-canvas-host"
        className="absolute inset-0 h-full w-full"
      />

      {/* Top Persistent Full Experience HUD Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle/80 bg-bg-canvas/85 px-3 py-2 backdrop-blur-md sm:px-5">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleNavigateBeat('tunnel')}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-left"
          >
            <Image
              src={ORGANIZATION_PROFILE.logoSrc}
              alt={ORGANIZATION_PROFILE.logoAlt}
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <span className="font-display text-sm font-bold tracking-[0.03em] text-ink-primary sm:text-base">
              AVOID CITY
            </span>
          </button>
          <span className="hidden border-l border-border-subtle pl-2.5 font-heading text-xs font-semibold tracking-[0.08em] text-accent-ink uppercase lg:inline">
            Matchday World 3D
          </span>
        </div>

        {/* 5 Zone Navigation Controls */}
        <nav
          aria-label="Navigasi zona 3D AVOID CITY"
          className="pointer-events-auto order-3 flex w-full items-center gap-1 overflow-x-auto pt-1 md:order-2 md:w-auto md:pt-0"
        >
          {EXPERIENCE_BEATS.map((beat) => {
            const isActive = activeBeat === beat.id && !inspectedPlayer;
            return (
              <button
                key={beat.id}
                type="button"
                data-testid={`beat-nav-${beat.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavigateBeat(beat.id)}
                className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 font-heading text-xs font-bold tracking-[0.05em] uppercase transition-colors sm:px-3 ${
                  isActive
                    ? 'border-accent-primary bg-accent-primary text-ink-on-accent'
                    : 'border-border-subtle bg-surface-card/85 text-ink-secondary hover:border-border-strong hover:text-ink-primary'
                }`}
              >
                <span>{beat.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Opt-in Audio + Always-Discoverable Standard Mode Switch */}
        <div className="pointer-events-auto order-2 flex items-center gap-1.5 md:order-3">
          <button
            type="button"
            data-testid="audio-toggle-button"
            aria-pressed={audioEnabled}
            aria-label={
              audioEnabled ? 'Matikan audio Flash Peak' : 'Nyalakan audio Flash Peak'
            }
            onClick={() => void handleToggleAudio()}
            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border px-2.5 font-heading text-xs font-bold tracking-[0.05em] uppercase transition-colors ${
              audioEnabled
                ? 'border-accent-primary bg-accent-muted text-accent-ink'
                : 'border-border-subtle bg-surface-card/90 text-ink-secondary hover:border-border-strong hover:text-ink-primary'
            }`}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M2.5 6H5.5L9.5 2.5V13.5L5.5 10H2.5V6Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {audioEnabled ? (
                <path
                  d="M12 5.2C13 6.2 13 9.8 12 10.8M13.8 3.5C15.4 5.2 15.4 10.8 13.8 12.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M11.5 5.5L15 10.5M15 5.5L11.5 10.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              )}
            </svg>
            <span className="hidden sm:inline">{audioEnabled ? 'Audio ON' : 'Audio OFF'}</span>
          </button>

          {audioEnabled && (
            <div className="hidden items-center gap-1.5 border border-border-subtle bg-surface-card/90 px-2 py-1 xl:flex">
              <button
                type="button"
                onClick={() =>
                  void handleSwitchTrack(audioTrack === 'lobby' ? 'match' : 'lobby')
                }
                title={AUDIO_TRACKS[audioTrack].label}
                className="cursor-pointer font-heading text-[11px] font-semibold tracking-[0.04em] text-accent-ink uppercase"
              >
                {audioTrack === 'lobby' ? 'Lobby' : 'Match'}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audioVolume}
                aria-label="Volume audio"
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-16 accent-[#F5A623]"
              />
            </div>
          )}

          <button
            type="button"
            data-testid="switch-to-standard-button"
            onClick={() => onSwitchToStandard()}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-border-strong bg-surface-card/95 px-3 font-heading text-xs font-bold tracking-[0.05em] text-ink-primary uppercase hover:border-accent-primary hover:bg-surface-subtle"
          >
            <span>Standard Mode</span>
          </button>
        </div>
      </header>

      {isInitialReady && showIntroSkip && !errorMessage && !contextLost && (
        <div className="fixed top-20 right-4 z-30">
          <button
            type="button"
            onClick={handleSkipIntro}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-border-accent bg-bg-canvas/90 px-3.5 font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase backdrop-blur-md hover:bg-accent-primary hover:text-ink-on-accent"
          >
            <span>Lewati Intro &rarr;</span>
          </button>
        </div>
      )}

      {!isInitialReady && !errorMessage && !contextLost && (
        <div
          role="status"
          aria-live="polite"
          data-testid="full-experience-loader"
          className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-bg-canvas/96 px-6 text-center"
        >
          <Image
            src={ORGANIZATION_PROFILE.logoSrc}
            alt={ORGANIZATION_PROFILE.logoAlt}
            width={84}
            height={84}
            className="h-20 w-20 object-contain"
          />
          <p className="mt-4 font-heading text-xs font-semibold tracking-[0.14em] text-accent-ink uppercase">
            AVOID CITY · Matchday World 3D
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink-primary">
            Memuat 11 Karakter Resmi Flash Peak
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">{loadProgress.currentLabel}</p>

          <div className="mt-5 h-2 w-full max-w-sm overflow-hidden border border-border-subtle bg-surface-card">
            <div
              className="h-full bg-accent-primary transition-[width] duration-200"
              style={{ width: `${Math.max(6, loadProgress.percent)}%` }}
            />
          </div>
          <p className="mt-2 font-heading text-xs font-semibold tracking-[0.06em] text-ink-muted tabular-nums">
            {loadProgress.loadedCount} / {loadProgress.totalInitialCount} aset utama (
            {loadProgress.percent}%)
          </p>

          <button
            type="button"
            onClick={() => onSwitchToStandard()}
            className="mt-6 inline-flex min-h-[42px] cursor-pointer items-center border border-border-strong bg-surface-card px-4 font-heading text-xs font-bold tracking-[0.05em] text-ink-primary uppercase hover:bg-surface-subtle"
          >
            Beralih ke Standard Mode
          </button>
        </div>
      )}

      {(errorMessage || contextLost) && (
        <div
          role="alert"
          data-testid="full-experience-error"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-canvas/96 px-6 text-center"
        >
          <div className="max-w-md border border-status-loss/50 bg-bg-elevated p-6">
            <p className="font-heading text-xs font-bold tracking-[0.12em] text-status-loss uppercase">
              {contextLost ? 'Konteks WebGL Terputus' : 'Gagal Memuat Mode 3D'}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-ink-primary">
              Full Experience Tidak Dapat Dilanjutkan
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              {contextLost
                ? 'GPU atau browser melepaskan konteks WebGL. Anda dapat memuat ulang arena 3D atau beralih ke Standard Mode.'
                : errorMessage}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setRetryNonce((n) => n + 1)}
                className="inline-flex min-h-[44px] cursor-pointer items-center border border-border-strong bg-surface-card px-4 font-heading text-xs font-bold tracking-[0.05em] text-ink-primary uppercase hover:bg-surface-subtle"
              >
                Muat Ulang 3D
              </button>
              <button
                type="button"
                onClick={() => onSwitchToStandard()}
                className="chamfer-peak inline-flex min-h-[44px] cursor-pointer items-center bg-accent-primary px-5 font-heading text-xs font-bold tracking-[0.05em] text-ink-on-accent uppercase hover:bg-accent-primary-hover"
              >
                Lanjut ke Standard Mode
              </button>
            </div>
          </div>
        </div>
      )}

      {isInitialReady && !errorMessage && !contextLost && (
        <ExperienceHudPanels
          activeBeat={activeBeat}
          selectedDivision={selectedDivision}
          divisionPlayers={divisionPlayers}
          inspectedPlayer={inspectedPlayer}
          loadedCharacters={loadProgress.loadedCharacters}
          animationsPaused={animationsPaused}
          audioEnabled={audioEnabled}
          onNavigateBeat={handleNavigateBeat}
          onSelectDivision={handleSelectDivision}
          onSelectPlayer={handleSelectPlayer}
          onCloseInspect={handleCloseInspect}
          onPrevPlayer={() => handleCyclePlayer(-1)}
          onNextPlayer={() => handleCyclePlayer(1)}
          onRotateInspect={handleRotateInspect}
          onCameraPreset={handleCameraPreset}
          onToggleAnimations={handleToggleAnimations}
          onPlayGoalStinger={() => void audioRef.current?.playGoalStinger()}
          onNavigateStandard={onSwitchToStandard}
        />
      )}
    </div>
  );
}
