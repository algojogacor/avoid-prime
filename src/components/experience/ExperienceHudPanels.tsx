'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { ACHIEVEMENTS } from '@/data/achievements';
import { CHARACTER_3D_SPECS, type ExperienceBeatId } from '@/data/experience';
import { MATCH_RECORDS } from '@/data/matches';
import { ORGANIZATION, TIMELINE_EVENTS } from '@/data/organization';
import { ALL_ROLES } from '@/data/roster';
import {
  computeMatchSummary,
  computeRosterSummary,
  getLeadershipTeam,
  getResolvedRoster,
} from '@/data/selectors';
import type { InspectCameraPreset } from '@/components/experience/MatchdayWorldEngine';
import type { CharacterKey, PlayerRole, PlayerWithCharacter, SquadTier } from '@/types/roster';

export interface ExperienceHudPanelsProps {
  readonly activeBeat: ExperienceBeatId;
  readonly inspectedPlayer: PlayerWithCharacter | null;
  readonly loadedCharacters: readonly CharacterKey[];
  readonly animationsPaused: boolean;
  readonly audioEnabled: boolean;
  readonly onNavigateBeat: (beat: ExperienceBeatId) => void;
  readonly onSelectPlayer: (player: PlayerWithCharacter) => void;
  readonly onCloseInspect: () => void;
  readonly onPrevPlayer: () => void;
  readonly onNextPlayer: () => void;
  readonly onRotateInspect: (deltaRad: number) => void;
  readonly onCameraPreset: (preset: InspectCameraPreset) => void;
  readonly onToggleAnimations: () => void;
  readonly onPlayGoalStinger: () => void;
}

const LEADERSHIP_LABEL: Record<'captain' | 'vice_captain', string> = {
  captain: 'Captain',
  vice_captain: 'Vice Captain',
};

export function ExperienceHudPanels({
  activeBeat,
  inspectedPlayer,
  loadedCharacters,
  animationsPaused,
  audioEnabled,
  onNavigateBeat,
  onSelectPlayer,
  onCloseInspect,
  onPrevPlayer,
  onNextPlayer,
  onRotateInspect,
  onCameraPreset,
  onToggleAnimations,
  onPlayGoalStinger,
}: ExperienceHudPanelsProps): React.JSX.Element {
  const players = useMemo(() => getResolvedRoster(), []);
  const leadership = useMemo(() => getLeadershipTeam(players), [players]);
  const rosterSummary = useMemo(() => computeRosterSummary(players), [players]);
  const matchSummary = useMemo(() => computeMatchSummary(MATCH_RECORDS), []);

  const [squadFilter, setSquadFilter] = useState<'all' | SquadTier>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | PlayerRole>('all');
  const [matchFilter, setMatchFilter] = useState<'all' | 'W' | 'L'>('all');
  const [mobilePanelCollapsed, setMobilePanelCollapsed] = useState(false);

  const filteredPlayers = useMemo(
    () =>
      players.filter((p) => {
        if (squadFilter !== 'all' && p.squadTier !== squadFilter) return false;
        if (roleFilter !== 'all' && !p.roles.includes(roleFilter)) return false;
        return true;
      }),
    [players, squadFilter, roleFilter]
  );

  const filteredMatches = useMemo(() => {
    if (matchFilter === 'all') return MATCH_RECORDS;
    return MATCH_RECORDS.filter((r) => r.results.includes(matchFilter));
  }, [matchFilter]);

  // -------------------------------------------------------------------------
  // Player Inspection Overlay (Active when a player is selected in 3D)
  // -------------------------------------------------------------------------
  if (inspectedPlayer) {
    const charSpec = CHARACTER_3D_SPECS[inspectedPlayer.characterKey];
    const isCharLoaded = loadedCharacters.includes(inspectedPlayer.characterKey);
    const sharedMembers = players.filter(
      (p) => p.characterKey === inspectedPlayer.characterKey && p.id !== inspectedPlayer.id
    );

    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col justify-end p-3 sm:p-5 md:inset-y-16 md:right-0 md:left-auto md:w-[390px] md:justify-center">
        {/* Mobile collapse button */}
        <div className="pointer-events-auto mb-2 flex items-center justify-between gap-2 md:hidden">
          <button
            type="button"
            onClick={onCloseInspect}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-border-strong bg-bg-canvas/90 px-3 font-heading text-xs font-bold tracking-[0.05em] text-ink-primary uppercase backdrop-blur-md"
          >
            <span>&larr; Skuad 3D</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePanelCollapsed((v) => !v)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-border-accent bg-bg-canvas/90 px-3 font-heading text-xs font-bold tracking-[0.05em] text-accent-ink uppercase backdrop-blur-md"
          >
            <span>{mobilePanelCollapsed ? 'Buka Info Pemain' : 'Lihat 3D Penuh'}</span>
          </button>
        </div>

        {/* 360 Turntable & Camera Preset Controls (Always accessible, WCAG 2.5.7 non-drag) */}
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
                <span>&larr; Kembali ke Skuad</span>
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
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-border-subtle bg-surface-subtle px-2 py-0.5 font-heading text-xs font-semibold tracking-[0.04em] text-ink-secondary uppercase">
                    {inspectedPlayer.squadTier === 'main' ? 'Tim Utama' : 'Cadangan'}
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
                  className="font-sans text-sm font-medium text-accent-ink break-all"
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
                <dd className="font-semibold text-ink-primary">
                  {inspectedPlayer.character.name} · ID #{inspectedPlayer.character.id}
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
                  <dt className="text-ink-muted">Berbagi Karakter</dt>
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

            <p className="mt-4 border-t border-border-subtle pt-3 text-xs leading-relaxed text-ink-muted">
              Biografi dan statistik performa individu belum dipublikasikan. Geser layar
              atau gunakan tombol kontrol di atas untuk memutar model 3D secara bebas.
            </p>
          </aside>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Scene Beat HUD Panels
  // -------------------------------------------------------------------------
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 p-3 sm:p-5">
      {/* Beat 0: Arrival / Tunnel Reveal */}
      {activeBeat === 'arrival' && (
        <div className="mx-auto flex w-full max-w-[1280px] flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="pointer-events-auto max-w-[34rem] border border-border-subtle bg-bg-canvas/86 p-4 backdrop-blur-md sm:p-6">
            <p className="font-heading text-xs font-semibold tracking-[0.12em] text-accent-ink uppercase">
              {ORGANIZATION.parentOrganization} · {ORGANIZATION.waveIdentity} · Berdiri{' '}
              {ORGANIZATION.establishedDisplay}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold leading-[1.06] tracking-[-0.02em] text-ink-primary sm:text-4xl">
              A New Wave. A New Chapter.
            </h1>
            <p className="mt-2.5 font-sans text-sm leading-relaxed text-ink-secondary sm:text-base">
              {ORGANIZATION.brandMessage} Klik karakter 3D di lapangan atau jelajahi
              seluruh {rosterSummary.totalPlayers} anggota skuad AVOID Prime di Flash Peak.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                data-testid="arrival-cta-squad"
                onClick={() => onNavigateBeat('squad')}
                className="chamfer-peak inline-flex min-h-[44px] cursor-pointer items-center justify-center bg-accent-primary px-5 font-heading text-sm font-bold tracking-[0.05em] text-ink-on-accent uppercase hover:bg-accent-primary-hover"
              >
                Jelajahi Skuad 3D ({rosterSummary.totalPlayers})
              </button>
              <button
                type="button"
                onClick={() => {
                  const captain = players.find((p) => p.id === 'arya') ?? players[0];
                  if (captain) onSelectPlayer(captain);
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center border border-border-strong bg-surface-card px-4 font-heading text-sm font-semibold tracking-[0.04em] text-ink-primary uppercase hover:border-accent-primary"
              >
                Inspeksi Captain Arya
              </button>
            </div>
          </div>

          <div className="pointer-events-auto hidden border border-border-subtle bg-bg-canvas/82 px-4 py-3 backdrop-blur-md lg:flex lg:items-center lg:gap-5">
            <div>
              <div className="font-heading text-xs font-semibold tracking-[0.06em] text-ink-muted uppercase">
                Skuad
              </div>
              <div className="font-display text-xl font-bold text-ink-primary tabular-nums">
                {rosterSummary.totalPlayers} Pemain
              </div>
            </div>
            <div className="h-7 w-px bg-border-subtle" />
            <div>
              <div className="font-heading text-xs font-semibold tracking-[0.06em] text-ink-muted uppercase">
                Prestasi
              </div>
              <div className="font-display text-xl font-bold text-accent-ink tabular-nums">
                {ACHIEVEMENTS.length} Turnamen
              </div>
            </div>
            <div className="h-7 w-px bg-border-subtle" />
            <div>
              <div className="font-heading text-xs font-semibold tracking-[0.06em] text-ink-muted uppercase">
                Rekor Tercatat
              </div>
              <div className="font-display text-xl font-bold text-status-win tabular-nums">
                {matchSummary.wins}W – {matchSummary.losses}L
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Beat 1: Club Dossier / Origin */}
      {activeBeat === 'origin' && (
        <div className="pointer-events-auto mx-auto max-h-[54dvh] w-full max-w-[1100px] overflow-y-auto border border-border-subtle bg-bg-canvas/90 p-5 backdrop-blur-md sm:p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-heading text-xs font-semibold tracking-[0.12em] text-accent-ink uppercase">
                Club Dossier · {ORGANIZATION.waveIdentity}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
                A New Wave. A New Chapter.
              </h2>
              <div className="mt-2.5 space-y-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
                {ORGANIZATION.aboutSummary.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border-subtle pt-4 sm:grid-cols-2">
                {TIMELINE_EVENTS.map((ev) => (
                  <div key={ev.id} className="border border-border-subtle bg-surface-card/70 p-3">
                    <div className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                      {ev.dateDisplay}
                    </div>
                    <div className="mt-0.5 font-display text-sm font-bold text-ink-primary">
                      {ev.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {ev.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border-subtle pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <h3 className="font-heading text-sm font-bold tracking-[0.08em] text-ink-primary uppercase">
                Struktur Kepemimpinan
              </h3>
              <div className="mt-3 space-y-2.5">
                {leadership.map((leader) => (
                  <button
                    key={leader.id}
                    type="button"
                    onClick={() => onSelectPlayer(leader)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 border border-border-subtle bg-surface-card/85 p-3 text-left transition-colors hover:border-accent-primary"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Image
                        src={leader.character.faceIconSrc}
                        alt={leader.character.portraitAlt}
                        width={40}
                        height={40}
                        className="h-10 w-10 shrink-0 border border-border-strong object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-base font-bold text-ink-primary">
                            {leader.displayName}
                          </span>
                          <span className="bg-accent-muted px-1.5 py-0.5 font-heading text-[11px] font-bold text-accent-ink uppercase">
                            {leader.leadershipRole ? LEADERSHIP_LABEL[leader.leadershipRole] : ''}
                          </span>
                        </div>
                        <p className="truncate text-xs text-ink-secondary">{leader.ign}</p>
                      </div>
                    </div>
                    <span className="shrink-0 font-heading text-xs font-semibold text-accent-ink uppercase">
                      3D &rarr;
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Beat 2: The Team / 3D Lineup */}
      {activeBeat === 'squad' && (
        <div className="pointer-events-auto mx-auto w-full max-w-[1280px] border border-border-subtle bg-bg-canvas/90 p-3.5 backdrop-blur-md sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-ink-primary sm:text-xl">
                Skuad 3D AVOID Prime ({filteredPlayers.length}/{players.length} Anggota)
              </h2>
              <p className="text-xs text-ink-muted">
                Pilih pemain di bawah atau klik langsung karakter 3D di arena untuk inspeksi 360°.
                Model terunduh: {loadedCharacters.length}/7 karakter Flash Peak.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', 'Semua'],
                  ['main', `Utama (${rosterSummary.mainCount})`],
                  ['substitute', `Cadangan (${rosterSummary.substituteCount})`],
                ] as const
              ).map(([tier, label]) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSquadFilter(tier)}
                  aria-pressed={squadFilter === tier}
                  className={`min-h-[34px] cursor-pointer border px-2.5 font-heading text-xs font-semibold tracking-[0.04em] uppercase ${
                    squadFilter === tier
                      ? 'border-accent-primary bg-accent-primary text-ink-on-accent'
                      : 'border-border-subtle bg-surface-card text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {label}
                </button>
              ))}
              <div className="mx-1 hidden h-5 w-px bg-border-subtle sm:block" />
              <button
                type="button"
                onClick={() => setRoleFilter('all')}
                aria-pressed={roleFilter === 'all'}
                className={`min-h-[34px] cursor-pointer border px-2 font-heading text-xs font-semibold uppercase ${
                  roleFilter === 'all'
                    ? 'border-border-strong bg-surface-subtle text-ink-primary'
                    : 'border-border-subtle bg-surface-card text-ink-muted hover:text-ink-primary'
                }`}
              >
                All
              </button>
              {ALL_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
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

          {/* Horizontal scrollable strip of all filtered players */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {filteredPlayers.map((player) => {
              const ready = loadedCharacters.includes(player.characterKey);
              return (
                <button
                  key={player.id}
                  type="button"
                  data-testid={`squad-3d-player-${player.id}`}
                  onClick={() => onSelectPlayer(player)}
                  className="flex min-w-[168px] shrink-0 cursor-pointer items-center gap-2.5 border border-border-subtle bg-surface-card/90 p-2.5 text-left transition-colors hover:border-accent-primary hover:bg-surface-subtle"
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
                      {player.leadershipRole === 'vice_captain' && (
                        <span className="border border-border-accent bg-accent-muted px-1 font-heading text-[10px] font-bold text-accent-ink uppercase">
                          VC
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

      {/* Beat 3: Honours Room */}
      {activeBeat === 'honours' && (
        <div className="pointer-events-auto mx-auto max-h-[52dvh] w-full max-w-[1060px] overflow-y-auto border border-border-subtle bg-bg-canvas/90 p-5 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <div>
              <p className="font-heading text-xs font-semibold tracking-[0.12em] text-accent-ink uppercase">
                Ruang Prestasi · Plakat Arsip Resmi
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold text-ink-primary">
                Pencapaian Turnamen Terverifikasi
              </h2>
            </div>
            {audioEnabled && (
              <button
                type="button"
                onClick={onPlayGoalStinger}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-border-accent bg-accent-muted px-3.5 font-heading text-xs font-bold tracking-[0.05em] text-accent-ink uppercase hover:bg-accent-primary hover:text-ink-on-accent"
              >
                Putar Fanfare Kemenangan
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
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
                  <span className="text-xs text-ink-muted">Turnamen Flash Peak</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-ink-primary">
                  {ach.eventName}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  {ach.availabilityNote}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Beat 4: Matchday Archive */}
      {activeBeat === 'matches' && (
        <div className="pointer-events-auto mx-auto max-h-[54dvh] w-full max-w-[1160px] overflow-y-auto border border-border-subtle bg-bg-canvas/92 p-4 backdrop-blur-md sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <div>
              <h2 className="font-display text-xl font-bold text-ink-primary sm:text-2xl">
                Arsip Pertandingan ({matchSummary.wins}W – {matchSummary.losses}L)
              </h2>
              <p className="text-xs text-ink-muted">
                {matchSummary.qualifierLabel} · {matchSummary.totalOpponents} lawan ·{' '}
                {matchSummary.totalMatches} hasil terdokumentasi.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(
                [
                  ['all', `Semua (${matchSummary.totalMatches})`],
                  ['W', `Menang (${matchSummary.wins})`],
                  ['L', `Kalah (${matchSummary.losses})`],
                ] as const
              ).map(([f, label]) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setMatchFilter(f)}
                  aria-pressed={matchFilter === f}
                  className={`min-h-[36px] cursor-pointer border px-3 font-heading text-xs font-semibold uppercase ${
                    matchFilter === f
                      ? 'border-accent-primary bg-accent-primary text-ink-on-accent'
                      : 'border-border-subtle bg-surface-card text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {label}
                </button>
              ))}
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

      {/* Beat 5: Dugout / Community */}
      {activeBeat === 'community' && (
        <div className="pointer-events-auto mx-auto max-h-[52dvh] w-full max-w-[960px] overflow-y-auto border border-border-subtle bg-bg-canvas/90 p-5 backdrop-blur-md">
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-accent-ink uppercase">
            Dugout &amp; Komunitas · {ORGANIZATION.parentOrganization}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
            {ORGANIZATION.brandMessage}
          </h2>
          <p className="mt-2.5 max-w-[68ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
            Sejak berdiri pada {ORGANIZATION.establishedDisplay}, AVOID Prime
            dibangun dengan fondasi kompetitif namun menjunjung tinggi rasa percaya,
            kebersamaan, dan kekeluargaan antar-anggota dalam perjalanan di Flash Peak.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
            <p className="text-xs text-ink-muted">
              {ORGANIZATION.channelStatusNote}
            </p>
            <button
              type="button"
              onClick={() => onNavigateBeat('squad')}
              className="chamfer-peak inline-flex min-h-[42px] cursor-pointer items-center justify-center bg-accent-primary px-4 font-heading text-xs font-bold tracking-[0.05em] text-ink-on-accent uppercase hover:bg-accent-primary-hover"
            >
              Kembali ke Skuad 3D
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
