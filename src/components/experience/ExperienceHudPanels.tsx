'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { ACHIEVEMENTS, LATEST_ACHIEVEMENT } from '@/data/achievements';
import { ACADEMY_PROFILE } from '@/data/academy';
import { DIVISION_BY_ID } from '@/data/divisions';
import {
  CHARACTER_3D_SPECS,
  type ExperienceBeatId,
  type Playable3DDivisionId,
} from '@/data/experience';
import { MATCHES_BY_DIVISION } from '@/data/matches';
import { ORGANIZATION_PROFILE } from '@/data/organization';
import { ALL_ROLES } from '@/data/roster';
import {
  formatSquadTierLabel,
  getMatchArchiveSummary,
  getOrganizationHubSummary,
  getRosterSummary,
} from '@/data/selectors';
import { TOURNAMENT_LIVE_STATE, TOURNAMENT_OVERVIEW } from '@/data/tournament';
import type { InspectCameraPreset } from '@/components/experience/MatchdayWorldEngine';
import type {
  CharacterKey,
  PlayerRole,
  PlayerWithCharacter,
  SquadTier,
} from '@/types/roster';

export interface ExperienceHudPanelsProps {
  readonly activeBeat: ExperienceBeatId;
  readonly selectedDivision: Playable3DDivisionId;
  readonly divisionPlayers: readonly PlayerWithCharacter[];
  readonly inspectedPlayer: PlayerWithCharacter | null;
  readonly loadedCharacters: readonly CharacterKey[];
  readonly animationsPaused: boolean;
  readonly audioEnabled: boolean;
  readonly onNavigateBeat: (beat: ExperienceBeatId) => void;
  readonly onSelectDivision: (divisionId: Playable3DDivisionId) => void;
  readonly onSelectPlayer: (player: PlayerWithCharacter) => void;
  readonly onCloseInspect: () => void;
  readonly onPrevPlayer: () => void;
  readonly onNextPlayer: () => void;
  readonly onRotateInspect: (deltaRad: number) => void;
  readonly onCameraPreset: (preset: InspectCameraPreset) => void;
  readonly onToggleAnimations: () => void;
  readonly onPlayGoalStinger: () => void;
  readonly onNavigateStandard: (href?: string) => void;
}

const LEADERSHIP_LABEL: Record<'captain' | 'vice_captain', string> = {
  captain: 'Captain',
  vice_captain: 'Vice-Captain',
};

const DIVISION_TABS: readonly {
  readonly id: Playable3DDivisionId;
  readonly label: string;
}[] = [
  { id: 'prime', label: 'AVOID Prime' },
  { id: 'impact', label: 'AVOID Impact' },
  { id: 'nova', label: 'AVOID Nova' },
];

export function ExperienceHudPanels({
  activeBeat,
  selectedDivision,
  divisionPlayers,
  inspectedPlayer,
  loadedCharacters,
  animationsPaused,
  audioEnabled,
  onNavigateBeat,
  onSelectDivision,
  onSelectPlayer,
  onCloseInspect,
  onPrevPlayer,
  onNextPlayer,
  onRotateInspect,
  onCameraPreset,
  onToggleAnimations,
  onPlayGoalStinger,
  onNavigateStandard,
}: ExperienceHudPanelsProps): React.JSX.Element {
  const hubStats = useMemo(() => getOrganizationHubSummary(), []);
  const rosterSummary = useMemo(
    () => getRosterSummary(divisionPlayers),
    [divisionPlayers]
  );

  const [archiveDivision, setArchiveDivision] = useState<'prime' | 'impact'>('prime');
  const activeRecords = MATCHES_BY_DIVISION[archiveDivision];
  const matchSummary = useMemo(
    () => getMatchArchiveSummary(activeRecords),
    [activeRecords]
  );

  const [squadFilter, setSquadFilter] = useState<'all' | SquadTier>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | PlayerRole>('all');
  const [matchFilter, setMatchFilter] = useState<'all' | 'W' | 'D' | 'L'>('all');
  const [mobilePanelCollapsed, setMobilePanelCollapsed] = useState(false);

  const filteredPlayers = useMemo(
    () =>
      divisionPlayers.filter((p) => {
        if (squadFilter !== 'all' && p.squadTier !== squadFilter) return false;
        if (roleFilter !== 'all' && !p.roles.includes(roleFilter)) return false;
        return true;
      }),
    [divisionPlayers, squadFilter, roleFilter]
  );

  const filteredMatches = useMemo(() => {
    if (matchFilter === 'all') return activeRecords;
    return activeRecords.filter((r) => r.results.includes(matchFilter));
  }, [activeRecords, matchFilter]);

  // -------------------------------------------------------------------------
  // Player Inspection Overlay
  // -------------------------------------------------------------------------
  if (inspectedPlayer) {
    const charSpec = CHARACTER_3D_SPECS[inspectedPlayer.characterKey];
    const isCharLoaded = loadedCharacters.includes(inspectedPlayer.characterKey);
    const sharedMembers = divisionPlayers.filter(
      (p) => p.characterKey === inspectedPlayer.characterKey && p.id !== inspectedPlayer.id
    );

    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col justify-end p-3 sm:p-5 md:inset-y-16 md:right-0 md:left-auto md:w-[390px] md:justify-center">
        <div className="pointer-events-auto mb-2 flex items-center justify-between gap-2 md:hidden">
          <button
            type="button"
            onClick={onCloseInspect}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-border-strong bg-bg-canvas/90 px-3 font-heading text-xs font-bold tracking-[0.05em] text-ink-primary uppercase backdrop-blur-md"
          >
            <span>&larr; Divisi 3D</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePanelCollapsed((v) => !v)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-border-accent bg-bg-canvas/90 px-3 font-heading text-xs font-bold tracking-[0.05em] text-accent-ink uppercase backdrop-blur-md"
          >
            <span>{mobilePanelCollapsed ? 'Buka Info Pemain' : 'Lihat 3D Penuh'}</span>
          </button>
        </div>

        <div
          aria-label="Kontrol kamera inspeksi 3D"
          className="pointer-events-auto mb-2 flex flex-wrap items-center justify-center gap-1.5 border border-border-subtle bg-bg-canvas/88 p-2 backdrop-blur-md md:justify-start"
        >
          <button
            type="button"
            onClick={() => onRotateInspect(-Math.PI / 6)}
            aria-label="Putar kamera ke kiri"
            className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center border border-border-subtle bg-surface-card px-2.5 font-heading text-xs font-semibold text-ink-primary hover:border-accent-primary"
          >
            &lsaquo; Putar
          </button>
          <button
            type="button"
            onClick={() => onRotateInspect(Math.PI / 6)}
            aria-label="Putar kamera ke kanan"
            className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center border border-border-subtle bg-surface-card px-2.5 font-heading text-xs font-semibold text-ink-primary hover:border-accent-primary"
          >
            Putar &rsaquo;
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('closeup')}
            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center border border-border-subtle bg-surface-card px-2.5 font-heading text-xs font-semibold text-ink-secondary hover:border-accent-primary hover:text-ink-primary"
          >
            Wajah
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('full')}
            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center border border-border-subtle bg-surface-card px-2.5 font-heading text-xs font-semibold text-ink-secondary hover:border-accent-primary hover:text-ink-primary"
          >
            Penuh
          </button>
          <button
            type="button"
            onClick={onToggleAnimations}
            aria-pressed={animationsPaused}
            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center border border-border-subtle bg-surface-card px-2.5 font-heading text-xs font-semibold text-accent-ink hover:border-accent-primary"
          >
            {animationsPaused ? 'Putar Idle' : 'Jeda Idle'}
          </button>
        </div>

        {!mobilePanelCollapsed && (
          <aside
            aria-label={`Inspeksi 3D pemain ${inspectedPlayer.displayName}`}
            className="pointer-events-auto max-h-[46dvh] overflow-y-auto border border-border-strong bg-bg-canvas/92 p-4 backdrop-blur-md sm:p-5 md:max-h-[calc(100dvh-11rem)]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <button
                type="button"
                data-testid="inspect-back-button"
                onClick={onCloseInspect}
                className="hidden min-h-[36px] cursor-pointer items-center gap-1.5 border border-border-subtle bg-surface-card px-3 font-heading text-xs font-semibold tracking-[0.05em] text-ink-secondary uppercase hover:border-border-strong hover:text-ink-primary md:inline-flex"
              >
                <span>&larr; Kembali ke Divisi</span>
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="inspect-prev-player"
                  onClick={onPrevPlayer}
                  aria-label="Pemain sebelumnya"
                  className="inline-flex min-h-[36px] min-w-[40px] cursor-pointer items-center justify-center border border-border-subtle bg-surface-card px-2.5 font-heading text-sm font-bold text-ink-primary hover:border-accent-primary"
                >
                  &larr;
                </button>
                <button
                  type="button"
                  data-testid="inspect-next-player"
                  onClick={onNextPlayer}
                  aria-label="Pemain berikutnya"
                  className="inline-flex min-h-[36px] min-w-[40px] cursor-pointer items-center justify-center border border-border-subtle bg-surface-card px-2.5 font-heading text-sm font-bold text-ink-primary hover:border-accent-primary"
                >
                  &rarr;
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-3">
              <Image
                src={inspectedPlayer.character.faceIconSrc}
                alt={inspectedPlayer.character.portraitAlt}
                width={52}
                height={52}
                className="h-13 w-13 shrink-0 border border-border-strong bg-surface-card object-cover"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="border border-border-strong bg-bg-elevated px-2 py-0.5 font-heading text-xs font-semibold text-ink-primary uppercase">
                    {DIVISION_BY_ID[inspectedPlayer.divisionId].shortName}
                  </span>
                  <span className="border border-border-subtle bg-surface-subtle px-2 py-0.5 font-heading text-xs font-semibold tracking-[0.04em] text-ink-secondary uppercase">
                    {formatSquadTierLabel(
                      inspectedPlayer.squadTier,
                      inspectedPlayer.divisionId
                    )}
                  </span>
                  {inspectedPlayer.leadershipRole && (
                    <span className="bg-accent-primary px-2 py-0.5 font-heading text-xs font-bold tracking-[0.05em] text-ink-on-accent uppercase">
                      {LEADERSHIP_LABEL[inspectedPlayer.leadershipRole]}
                    </span>
                  )}
                </div>
                <h2
                  data-testid="inspect-player-name"
                  className="mt-1 font-display text-2xl font-bold leading-tight text-ink-primary"
                >
                  {inspectedPlayer.displayName}
                </h2>
                <p
                  data-testid="inspect-player-ign"
                  className="break-all font-sans text-sm font-medium text-accent-ink"
                >
                  {inspectedPlayer.ign}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-2.5 border-t border-border-subtle pt-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">Posisi</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {inspectedPlayer.roles.map((r) => (
                    <span
                      key={r}
                      className="border border-border-strong bg-surface-card px-2 py-0.5 font-heading text-xs font-bold tracking-[0.04em] text-ink-primary"
                    >
                      {r}
                    </span>
                  ))}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">Karakter Flash Peak</dt>
                <dd className="text-right font-semibold text-ink-primary">
                  {inspectedPlayer.character.name} · ID #{inspectedPlayer.character.id}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">Pemetaan</dt>
                <dd className="text-xs text-ink-secondary">
                  {inspectedPlayer.characterStatus === 'confirmed'
                    ? 'Karakter utama terkonfirmasi'
                    : 'Perwakilan role posisi'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">Status Model 3D</dt>
                <dd className="font-medium text-status-win">
                  {isCharLoaded
                    ? `Rig & Idle Asli (${charSpec.idleDurationSec}s)`
                    : 'Memuat model 3D...'}
                </dd>
              </div>
              {sharedMembers.length > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">Karakter Sama</dt>
                  <dd className="flex flex-wrap gap-1">
                    {sharedMembers.map((sm) => (
                      <button
                        key={sm.id}
                        type="button"
                        onClick={() => onSelectPlayer(sm)}
                        className="cursor-pointer border border-border-accent/60 bg-accent-muted px-2 py-0.5 font-heading text-xs font-semibold text-accent-ink hover:bg-accent-primary hover:text-ink-on-accent"
                      >
                        Lihat {sm.displayName}
                      </button>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </aside>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Scene Beat HUD Panels
  // -------------------------------------------------------------------------
  const latestAchievement = LATEST_ACHIEVEMENT;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 p-3 sm:p-5">
      {/* Beat 0: Tunnel Reveal / AVOID CITY Hub Overview */}
      {activeBeat === 'tunnel' && (
        <div className="mx-auto flex w-full max-w-[1280px] flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="pointer-events-auto max-w-[36rem] border border-border-subtle bg-bg-canvas/88 p-4 backdrop-blur-md sm:p-6">
            <p className="font-heading text-xs font-semibold tracking-[0.12em] text-accent-ink uppercase">
              {ORGANIZATION_PROFILE.name} · {ORGANIZATION_PROFILE.waveIdentity}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold leading-[1.06] tracking-[-0.02em] text-ink-primary sm:text-4xl">
              {ORGANIZATION_PROFILE.motto}
            </h1>
            <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
              {latestAchievement.placementLabelId} {latestAchievement.eventName}{' '}
              ({latestAchievement.date}) · {latestAchievement.score} vs{' '}
              {latestAchievement.opponentInFinal}. Jelajahi 3 divisi aktif &amp;
              Turnamen Season 1 di stadion 3D.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                data-testid="arrival-cta-squad"
                onClick={() => onNavigateBeat('squad')}
                className="chamfer-peak inline-flex min-h-[44px] cursor-pointer items-center justify-center bg-accent-primary px-5 font-heading text-sm font-bold tracking-[0.05em] text-ink-on-accent uppercase hover:bg-accent-primary-hover"
              >
                Lihat Lineup 3D Lintas Divisi
              </button>
              <button
                type="button"
                onClick={() => onNavigateStandard('/tournament')}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center border border-border-strong bg-surface-card px-4 font-heading text-sm font-semibold tracking-[0.04em] text-ink-primary uppercase hover:border-accent-primary"
              >
                Turnamen S1 ({TOURNAMENT_LIVE_STATE.filledSlots}/
                {TOURNAMENT_LIVE_STATE.totalSlots})
              </button>
            </div>
          </div>

          <div className="pointer-events-auto hidden border border-border-subtle bg-bg-canvas/85 px-4 py-3 backdrop-blur-md lg:flex lg:items-center lg:gap-5">
            <div>
              <div className="font-heading text-xs font-semibold tracking-[0.06em] text-ink-muted uppercase">
                Divisi
              </div>
              <div className="font-display text-xl font-bold text-ink-primary tabular-nums">
                {hubStats.activeCompetitveDivisions} + Academy
              </div>
            </div>
            <div className="h-7 w-px bg-border-subtle" />
            <div>
              <div className="font-heading text-xs font-semibold tracking-[0.06em] text-ink-muted uppercase">
                Pemain
              </div>
              <div className="font-display text-xl font-bold text-ink-primary tabular-nums">
                {hubStats.totalRegisteredPlayers} Aktif
              </div>
            </div>
            <div className="h-7 w-px bg-border-subtle" />
            <div>
              <div className="font-heading text-xs font-semibold tracking-[0.06em] text-accent-ink uppercase">
                Trofi
              </div>
              <div className="font-display text-xl font-bold text-accent-ink tabular-nums">
                {hubStats.totalTrophies} Gelar
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Beat 1: Cross-Division 3D Lineup */}
      {activeBeat === 'squad' && (
        <div className="pointer-events-auto mx-auto w-full max-w-[1280px] border border-border-subtle bg-bg-canvas/90 p-3.5 backdrop-blur-md sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <div className="flex flex-wrap items-center gap-2">
              {DIVISION_TABS.map((divTab) => {
                const isActive = selectedDivision === divTab.id;
                return (
                  <button
                    key={divTab.id}
                    type="button"
                    onClick={() => {
                      onSelectDivision(divTab.id);
                      setSquadFilter('all');
                      setRoleFilter('all');
                    }}
                    className={`min-h-[36px] cursor-pointer border px-3 font-heading text-xs font-bold tracking-[0.05em] uppercase ${
                      isActive
                        ? 'border-accent-primary bg-accent-primary text-ink-on-accent'
                        : 'border-border-strong bg-surface-card text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {divTab.label}
                  </button>
                );
              })}
              <span className="ml-1 text-xs text-ink-muted">
                · {loadedCharacters.length}/11 model 3D aktif
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', 'Semua'],
                  ['main', `Inti (${rosterSummary.mainCount})`],
                  ['substitute', `Rotasi (${rosterSummary.substituteCount})`],
                ] as const
              ).map(([tier, label]) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSquadFilter(tier)}
                  aria-pressed={squadFilter === tier}
                  className={`min-h-[34px] cursor-pointer border px-2.5 font-heading text-xs font-semibold tracking-[0.04em] uppercase ${
                    squadFilter === tier
                      ? 'border-accent-primary bg-accent-muted text-accent-ink'
                      : 'border-border-subtle bg-surface-card text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {label}
                </button>
              ))}
              {ALL_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter((cur) => (cur === r ? 'all' : r))}
                  aria-pressed={roleFilter === r}
                  className={`min-h-[34px] cursor-pointer border px-2 font-heading text-xs font-semibold uppercase ${
                    roleFilter === r
                      ? 'border-border-strong bg-surface-subtle text-ink-primary'
                      : 'border-border-subtle bg-surface-card text-ink-muted hover:text-ink-primary'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {filteredPlayers.map((player) => {
              const ready = loadedCharacters.includes(player.characterKey);
              return (
                <button
                  key={player.id}
                  type="button"
                  data-testid={`squad-3d-player-${player.id}`}
                  onClick={() => onSelectPlayer(player)}
                  className="flex min-w-[172px] shrink-0 cursor-pointer items-center gap-2.5 border border-border-subtle bg-surface-card/90 p-2.5 text-left transition-colors hover:border-accent-primary hover:bg-surface-subtle"
                >
                  <Image
                    src={player.character.faceIconSrc}
                    alt={player.character.portraitAlt}
                    width={38}
                    height={38}
                    className="h-9.5 w-9.5 shrink-0 border border-border-strong object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-display text-sm font-bold text-ink-primary">
                        {player.displayName}
                      </span>
                      {player.leadershipRole === 'captain' && (
                        <span className="bg-accent-primary px-1 font-heading text-[10px] font-bold text-ink-on-accent uppercase">
                          CPT
                        </span>
                      )}
                    </div>
                    <div className="truncate text-[11px] text-ink-secondary">
                      {player.roles.join('/')} · {player.character.name}
                    </div>
                    <div className="truncate text-[10px] text-ink-muted">
                      {ready ? player.ign : 'Memuat 3D...'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Beat 2: Honours Room (3 Trophies incl. Infinity League S2) */}
      {activeBeat === 'honours' && (
        <div className="pointer-events-auto mx-auto max-h-[54dvh] w-full max-w-[1160px] overflow-y-auto border border-border-subtle bg-bg-canvas/90 p-5 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <div>
              <p className="font-heading text-xs font-semibold tracking-[0.12em] text-accent-ink uppercase">
                Ruang Prestasi · Back-to-Back Champion AVOID Prime
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold text-ink-primary">
                3 Pencapaian Resmi Terverifikasi
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {audioEnabled && (
                <button
                  type="button"
                  onClick={onPlayGoalStinger}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-border-accent bg-accent-muted px-3.5 font-heading text-xs font-bold tracking-[0.05em] text-accent-ink uppercase hover:bg-accent-primary hover:text-ink-on-accent"
                >
                  Putar Fanfare Kemenangan
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigateStandard('/divisions')}
                className="inline-flex min-h-[38px] cursor-pointer items-center border border-border-strong bg-surface-card px-3 font-heading text-xs font-bold tracking-[0.04em] text-ink-primary uppercase hover:border-accent-primary"
              >
                Detail di Halaman Divisi &rarr;
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {ACHIEVEMENTS.map((ach) => (
              <article
                key={ach.id}
                className={`border bg-surface-card/85 p-4 ${
                  ach.placement === 1 ? 'border-border-accent' : 'border-border-strong'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 font-heading text-xs font-bold tracking-[0.06em] uppercase ${
                      ach.placement === 1
                        ? 'bg-accent-primary text-ink-on-accent'
                        : 'bg-surface-subtle text-status-silver'
                    }`}
                  >
                    {ach.placementLabelId}
                  </span>
                  <span className="font-heading text-xs font-semibold text-ink-muted tabular-nums">
                    {ach.date ?? 'Flash Peak'}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-ink-primary">
                  {ach.eventName}
                </h3>
                {ach.score ? (
                  <p className="mt-1 font-heading text-sm font-bold text-status-win">
                    Skor: {ach.score} vs {ach.opponentInFinal}
                  </p>
                ) : null}
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  {ach.details ?? ach.availabilityNote}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Beat 3: Matchday Archive & Tournament S1 */}
      {activeBeat === 'archive' && (
        <div className="pointer-events-auto mx-auto max-h-[54dvh] w-full max-w-[1160px] overflow-y-auto border border-border-subtle bg-bg-canvas/92 p-4 backdrop-blur-md sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <div>
              <h2 className="font-display text-xl font-bold text-ink-primary sm:text-2xl">
                Arsip {archiveDivision === 'prime' ? 'AVOID Prime' : 'AVOID Impact'} (
                {matchSummary.wins}W{matchSummary.draws > 0 ? `-${matchSummary.draws}D` : ''}-
                {matchSummary.losses}L) · Turnamen S1 ({TOURNAMENT_LIVE_STATE.filledSlots}/
                {TOURNAMENT_LIVE_STATE.totalSlots})
              </h2>
              <p className="text-xs text-ink-muted">
                {matchSummary.totalOpponents} lawan · Prizepool Turnamen S1{' '}
                {TOURNAMENT_OVERVIEW.totalPrizepoolIdr}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['prime', 'impact'] as const).map((div) => (
                <button
                  key={div}
                  type="button"
                  onClick={() => {
                    setArchiveDivision(div);
                    setMatchFilter('all');
                  }}
                  className={`min-h-[34px] cursor-pointer border px-2.5 font-heading text-xs font-bold uppercase ${
                    archiveDivision === div
                      ? 'border-accent-primary bg-accent-primary text-ink-on-accent'
                      : 'border-border-subtle bg-surface-card text-ink-secondary'
                  }`}
                >
                  {div === 'prime' ? 'Prime (15)' : 'Impact (4)'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onNavigateStandard('/tournament')}
                className="min-h-[34px] cursor-pointer border border-border-accent bg-accent-muted px-3 font-heading text-xs font-bold text-accent-ink uppercase hover:bg-accent-primary hover:text-ink-on-accent"
              >
                Buka Turnamen S1 &rarr;
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMatches.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-3 border border-border-subtle bg-surface-card/85 px-3.5 py-2.5"
              >
                <span className="truncate font-display text-sm font-bold text-ink-primary">
                  vs {rec.opponent}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  {rec.results.map((res, idx) => (
                    <span
                      key={`${rec.id}-${idx}`}
                      className={`inline-flex h-6 min-w-[26px] items-center justify-center border font-heading text-xs font-bold ${
                        res === 'W'
                          ? 'border-status-win/50 bg-status-win-bg text-status-win'
                          : res === 'D'
                            ? 'border-status-draw/50 bg-status-draw-bg text-status-draw'
                            : 'border-status-loss/50 bg-status-loss-bg text-status-loss'
                      }`}
                    >
                      {res}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Beat 4: Academy & Community */}
      {activeBeat === 'community' && (
        <div className="pointer-events-auto mx-auto max-h-[52dvh] w-full max-w-[980px] overflow-y-auto border border-border-subtle bg-bg-canvas/90 p-5 backdrop-blur-md">
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-accent-ink uppercase">
            {ACADEMY_PROFILE.title} · {ACADEMY_PROFILE.scheduleDay} {ACADEMY_PROFILE.scheduleTime}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
            {ACADEMY_PROFILE.slogan}
          </h2>
          <p className="mt-2.5 max-w-[68ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
            {ACADEMY_PROFILE.selectionFormat}. Syarat Open Recruitment: Rating{' '}
            <strong className="text-ink-primary">7.2+</strong>, Rank{' '}
            <strong className="text-ink-primary">World Class 25+</strong>, Ranked{' '}
            <strong className="text-ink-primary">100+</strong>, siap memakai marga{' '}
            <strong className="text-accent-ink">{ACADEMY_PROFILE.clanTagFormat}</strong>.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => onNavigateStandard('/academy')}
              className="chamfer-peak inline-flex min-h-[42px] cursor-pointer items-center justify-center bg-accent-primary px-4 font-heading text-xs font-bold tracking-[0.05em] text-ink-on-accent uppercase hover:bg-accent-primary-hover"
            >
              Buka Halaman Akademi &rarr;
            </button>
            <button
              type="button"
              onClick={() => onNavigateStandard('/community')}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center border border-border-strong bg-surface-card px-4 font-heading text-xs font-bold tracking-[0.05em] text-ink-primary uppercase hover:border-accent-primary"
            >
              Manajemen &amp; Komunitas &rarr;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
