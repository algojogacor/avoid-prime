'use client';

import { useRef, useState, useTransition } from 'react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/components/ui/cn';
import { PlayerDetailDialog } from '@/components/roster/PlayerDetailDialog';
import { SafePlayerImage } from '@/components/roster/SafePlayerImage';
import { ALL_ROLES } from '@/data/roster';
import {
  filterPlayers,
  formatLeadershipLabel,
  formatRoleFullName,
  formatSquadTierLabel,
} from '@/data/selectors';
import type {
  PlayerRole,
  PlayerWithCharacter,
  RosterSummary,
  SquadTier,
} from '@/types/roster';

export interface SquadExplorerProps {
  readonly players: readonly PlayerWithCharacter[];
  readonly summary: RosterSummary;
  readonly mainHeading?: string;
  readonly subHeading?: string;
}

type TierFilter = 'all' | SquadTier;
type RoleFilter = 'all' | PlayerRole;

interface DossierCardProps {
  readonly player: PlayerWithCharacter;
  readonly onSelect: (
    player: PlayerWithCharacter,
    buttonEl: HTMLButtonElement
  ) => void;
  readonly layout?: 'captain-wide' | 'portrait' | 'mobile-compact';
  readonly tighterPortraitCrop?: boolean;
  readonly showTierBadge?: boolean;
  readonly constrainTopRowPortrait?: boolean;
}

function DossierCard({
  player,
  onSelect,
  layout = 'portrait',
  tighterPortraitCrop = false,
  showTierBadge = true,
  constrainTopRowPortrait = false,
}: DossierCardProps) {
  const leadershipLabel = formatLeadershipLabel(player.leadershipRole);
  const tierLabel = formatSquadTierLabel(player.squadTier, player.divisionId);
  const isCaptain = player.leadershipRole === 'captain';
  const isViceCaptain = player.leadershipRole === 'vice_captain';

  const topRuleClass = isCaptain
    ? 'border-t-2 border-t-accent-primary'
    : isViceCaptain
      ? 'border-t-2 border-t-border-accent'
      : '';

  if (layout === 'captain-wide') {
    return (
      <button
        type="button"
        onClick={(e) => onSelect(player, e.currentTarget)}
        className={cn(
          'group flex h-full w-full cursor-pointer flex-col justify-between rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5 text-left transition-[background-color,border-color,transform] duration-[var(--dur-micro)] hover:border-border-accent hover:bg-surface-subtle active:translate-y-px lg:flex-row lg:items-stretch lg:gap-6 lg:p-6',
          topRuleClass
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
          <div className="min-w-0">
            <div className="flex min-h-[28px] flex-wrap items-center gap-2">
              {leadershipLabel ? (
                <StatusBadge variant="accent">{leadershipLabel}</StatusBadge>
              ) : null}
              {showTierBadge ? (
                <StatusBadge variant="neutral">{tierLabel}</StatusBadge>
              ) : null}
            </div>

            <h4 className="mt-4 font-display text-2xl font-bold leading-tight text-ink-primary lg:text-[2.125rem]">
              {player.displayName}
            </h4>
            <p className="mt-1 break-words font-sans text-base tracking-[0.01em] text-ink-secondary">
              {player.ign}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {player.roles.map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated px-2.5 py-1 font-heading text-xs font-bold tracking-[0.04em] text-accent-ink"
                >
                  {formatRoleFullName(role)}
                </span>
              ))}
            </div>

            <dl className="mt-4 space-y-1.5 border-t border-border-subtle pt-3 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-ink-muted">Karakter Flash Peak</dt>
                <dd className="font-semibold text-ink-primary">
                  {player.character.name}
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-ink-muted">Posisi Gim</dt>
                <dd className="font-medium text-ink-secondary">
                  {player.character.inGamePosition}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3.5 text-sm">
            <span className="text-ink-muted">{tierLabel}</span>
            <span className="font-heading font-semibold tracking-[0.03em] text-accent-ink">
              Lihat Profil
            </span>
          </div>
        </div>

        <div
          className="mt-4 aspect-square w-full overflow-hidden rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated lg:mt-0 lg:aspect-auto lg:min-h-[300px] lg:w-[50%] lg:max-w-[340px] lg:shrink-0 lg:self-stretch"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 62%, color-mix(in srgb, var(--ink-primary) 6%, transparent), transparent 72%)',
          }}
        >
          <SafePlayerImage
            key={player.character.portraitSrc}
            src={player.character.portraitSrc}
            alt={player.character.portraitAlt}
            width={player.character.portraitWidth}
            height={player.character.portraitHeight}
            sizes="(max-width: 1023px) 45vw, 340px"
            fallbackRoleCode={player.roles[0]}
            className="h-full w-full object-contain object-bottom"
            fallbackClassName="text-3xl"
          />
        </div>
      </button>
    );
  }

  if (layout === 'mobile-compact') {
    return (
      <button
        type="button"
        onClick={(e) => onSelect(player, e.currentTarget)}
        className={cn(
          'flex w-full cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-4 text-left transition-[background-color,border-color,transform] duration-[var(--dur-micro)] hover:border-border-strong hover:bg-surface-subtle active:translate-y-px',
          topRuleClass
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {leadershipLabel ? (
              <StatusBadge variant={isCaptain ? 'accent' : 'neutral'}>
                {leadershipLabel}
              </StatusBadge>
            ) : null}
            {player.roles.map((role) => (
              <span
                key={role}
                className="inline-flex items-center rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated px-2 py-0.5 font-heading text-xs font-bold tracking-[0.04em] text-ink-primary"
              >
                {role}
              </span>
            ))}
          </div>

          <h4 className="mt-2.5 font-display text-xl font-bold leading-tight text-ink-primary">
            {player.displayName}
          </h4>
          <p className="mt-0.5 break-words font-sans text-sm tracking-[0.01em] text-ink-secondary">
            {player.ign}
          </p>
          <p className="mt-2 text-xs font-medium text-ink-muted">
            {player.character.name} · Ketuk untuk profil
          </p>
        </div>

        <div className="h-32 w-32 shrink-0 overflow-hidden rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated">
          <SafePlayerImage
            key={player.character.portraitSrc}
            src={player.character.portraitSrc}
            alt={player.character.portraitAlt}
            width={128}
            height={128}
            sizes="128px"
            fallbackRoleCode={player.roles[0]}
            className={cn(
              'h-full w-full object-contain object-bottom',
              tighterPortraitCrop && 'translate-y-[5%] scale-[1.08]'
            )}
            fallbackClassName="text-2xl"
          />
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => onSelect(player, e.currentTarget)}
      className={cn(
        'flex h-full w-full cursor-pointer flex-col justify-between rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5 text-left transition-[background-color,border-color,transform] duration-[var(--dur-micro)] hover:border-border-strong hover:bg-surface-subtle active:translate-y-px',
        topRuleClass
      )}
    >
      <div className="w-full min-w-0">
        <div className="flex min-h-[28px] flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {leadershipLabel ? (
              <StatusBadge variant={isCaptain ? 'accent' : 'neutral'}>
                {leadershipLabel}
              </StatusBadge>
            ) : showTierBadge ? (
              <StatusBadge variant="neutral">{tierLabel}</StatusBadge>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {player.roles.map((role) => (
              <span
                key={role}
                className="inline-flex items-center rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated px-2 py-0.5 font-heading text-xs font-bold tracking-[0.04em] text-ink-primary"
              >
                {role}
              </span>
            ))}
          </div>
        </div>

        <div
          className={cn(
            'mt-4 w-full overflow-hidden rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated',
            constrainTopRowPortrait
              ? 'aspect-square lg:aspect-auto lg:h-[300px]'
              : 'aspect-square'
          )}
        >
          <SafePlayerImage
            key={player.character.portraitSrc}
            src={player.character.portraitSrc}
            alt={player.character.portraitAlt}
            width={player.character.portraitWidth}
            height={player.character.portraitHeight}
            sizes="(max-width: 767px) 85vw, (max-width: 1023px) 45vw, 28vw"
            fallbackRoleCode={player.roles[0]}
            className={cn(
              'h-full w-full object-contain object-bottom',
              tighterPortraitCrop && 'translate-y-[5%] scale-[1.08]'
            )}
            fallbackClassName="text-3xl"
          />
        </div>

        <h4 className="mt-4 font-display text-xl font-bold leading-tight text-ink-primary">
          {player.displayName}
        </h4>
        <p className="mt-1 break-words font-sans text-sm tracking-[0.01em] text-ink-secondary">
          {player.ign}
        </p>
      </div>

      <div className="mt-4 flex w-full flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-sm">
        <span className="text-ink-muted">{player.character.name}</span>
        <span className="font-heading font-semibold tracking-[0.03em] text-accent-ink">
          Lihat Profil
        </span>
      </div>
    </button>
  );
}

export function SquadExplorer({
  players,
  summary,
  mainHeading = 'Skuad Inti · Lima Utama',
  subHeading = 'Rotasi & Pendalaman Skuad',
}: SquadExplorerProps) {
  const [tier, setTier] = useState<TierFilter>('all');
  const [role, setRole] = useState<RoleFilter>('all');
  const [selectedPlayer, setSelectedPlayer] =
    useState<PlayerWithCharacter | null>(null);
  const [isPending, startTransition] = useTransition();
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);

  const filteredPlayers = filterPlayers(players, { tier, role });
  const isDefaultView = tier === 'all' && role === 'all';

  function handleTierChange(nextTier: TierFilter) {
    startTransition(() => {
      setTier(nextTier);
    });
  }

  function handleRoleChange(nextRole: RoleFilter) {
    startTransition(() => {
      setRole(nextRole);
    });
  }

  function handleResetFilters() {
    startTransition(() => {
      setTier('all');
      setRole('all');
    });
  }

  function handleOpenPlayer(
    player: PlayerWithCharacter,
    buttonEl: HTMLButtonElement
  ) {
    returnFocusRef.current = buttonEl;
    setSelectedPlayer(player);
  }

  const mainPlayers = filteredPlayers.filter(
    (player) => player.squadTier === 'main'
  );
  const subPlayers = filteredPlayers.filter(
    (player) => player.squadTier === 'substitute'
  );

  const captainPlayer =
    mainPlayers.find((player) => player.leadershipRole === 'captain') ?? null;
  const mainViceCaptain =
    mainPlayers.find((player) => player.leadershipRole === 'vice_captain') ??
    null;
  const coreStarters = mainPlayers.filter(
    (player) => player.leadershipRole === null
  );
  const orderedMainPlayers = [
    captainPlayer,
    mainViceCaptain,
    ...coreStarters,
  ].filter((player): player is PlayerWithCharacter => player !== null);

  const subViceCaptain =
    subPlayers.find((player) => player.leadershipRole === 'vice_captain') ??
    null;
  const dugoutRotation = subPlayers.filter(
    (player) => player.leadershipRole === null
  );

  const tierOptions: readonly {
    readonly value: TierFilter;
    readonly label: string;
  }[] = [
    { value: 'all', label: `Semua (${summary.totalPlayers})` },
    { value: 'main', label: `Inti / Utama (${summary.mainCount})` },
    { value: 'substitute', label: `Rotasi / Sub (${summary.substituteCount})` },
  ];

  const filterButtonClass = (isActive: boolean) =>
    cn(
      'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border px-4 font-heading text-[15px] font-semibold tracking-[0.04em] tabular-nums transition-[background-color,border-color,color,transform] duration-[var(--dur-micro)] active:translate-y-px',
      isActive
        ? 'border-border-accent bg-accent-muted text-accent-ink'
        : 'border-border-strong bg-surface-subtle text-ink-secondary hover:bg-surface-card hover:text-ink-primary'
    );

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-4 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter kategori skuad"
            className="flex flex-wrap gap-2"
          >
            {tierOptions.map((option) => {
              const isActive = tier === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleTierChange(option.value)}
                  className={filterButtonClass(isActive)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter posisi pemain"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={role === 'all'}
              onClick={() => handleRoleChange('all')}
              className={filterButtonClass(role === 'all')}
            >
              Semua Posisi
            </button>
            {ALL_ROLES.map((roleOption) => {
              const isActive = role === roleOption;
              return (
                <button
                  key={roleOption}
                  type="button"
                  aria-pressed={isActive}
                  aria-label={formatRoleFullName(roleOption)}
                  onClick={() => handleRoleChange(roleOption)}
                  className={filterButtonClass(isActive)}
                >
                  {roleOption}
                </button>
              );
            })}
          </div>
        </div>

        <p
          aria-live="polite"
          className="border-t border-border-subtle pt-3 text-sm font-medium tabular-nums text-ink-muted"
        >
          Menampilkan {filteredPlayers.length} dari {summary.totalPlayers}{' '}
          pemain.
        </p>
      </div>

      <div
        className={cn(
          'mt-8 transition-opacity duration-[var(--dur-micro)]',
          isPending && 'opacity-75'
        )}
      >
        {isDefaultView ? (
          <div className="space-y-12">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-heading text-[clamp(1.25rem,1.2vw+0.9rem,1.625rem)] font-bold leading-[1.2] tracking-[0.01em] text-ink-primary">
                  {mainHeading}
                </h3>
                <span className="text-sm font-medium tabular-nums text-ink-muted">
                  {mainPlayers.length} Pemain Inti
                </span>
              </div>

              <div className="mt-4 space-y-3 md:hidden">
                {orderedMainPlayers.map((player) => (
                  <DossierCard
                    key={player.id}
                    player={player}
                    layout="mobile-compact"
                    tighterPortraitCrop={player.characterKey === 'orion' || player.characterKey === 'homer'}
                    onSelect={handleOpenPlayer}
                  />
                ))}
              </div>

              <div className="mt-4 hidden md:block">
                {captainPlayer || mainViceCaptain ? (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
                    {captainPlayer ? (
                      <div
                        className={cn(
                          'min-w-0',
                          mainViceCaptain
                            ? 'md:col-span-1 lg:col-span-7'
                            : 'md:col-span-2 lg:col-span-12'
                        )}
                      >
                        <DossierCard
                          player={captainPlayer}
                          layout="captain-wide"
                          showTierBadge={false}
                          onSelect={handleOpenPlayer}
                        />
                      </div>
                    ) : null}

                    {mainViceCaptain ? (
                      <div className="min-w-0 md:col-span-1 lg:col-span-5">
                        <DossierCard
                          player={mainViceCaptain}
                          layout="portrait"
                          showTierBadge={false}
                          constrainTopRowPortrait
                          onSelect={handleOpenPlayer}
                        />
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {coreStarters.length > 0 ? (
                  <div
                    className={cn(
                      'mt-5 grid grid-cols-1 gap-5',
                      coreStarters.length === 2
                        ? 'md:grid-cols-2'
                        : coreStarters.length === 4
                          ? 'md:grid-cols-2 lg:grid-cols-4'
                          : 'md:grid-cols-3'
                    )}
                  >
                    {coreStarters.map((player) => (
                      <DossierCard
                        key={player.id}
                        player={player}
                        layout="portrait"
                        showTierBadge={false}
                        tighterPortraitCrop={player.characterKey === 'orion' || player.characterKey === 'homer'}
                        onSelect={handleOpenPlayer}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {subPlayers.length > 0 ? (
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-heading text-[clamp(1.25rem,1.2vw+0.9rem,1.625rem)] font-bold leading-[1.2] tracking-[0.01em] text-ink-primary">
                    {subHeading}
                  </h3>
                  <span className="text-sm font-medium tabular-nums text-ink-muted">
                    {subPlayers.length} Pemain
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 items-start gap-5 md:grid-cols-12">
                  {subViceCaptain ? (
                    <>
                      <div className="min-w-0 md:hidden">
                        <DossierCard
                          player={subViceCaptain}
                          layout="mobile-compact"
                          onSelect={handleOpenPlayer}
                        />
                      </div>
                      <div className="hidden min-w-0 md:col-span-5 md:block lg:col-span-4">
                        <DossierCard
                          player={subViceCaptain}
                          layout="portrait"
                          showTierBadge={false}
                          onSelect={handleOpenPlayer}
                        />
                      </div>
                    </>
                  ) : null}

                  {dugoutRotation.length > 0 ? (
                    <ul
                      role="list"
                      className={cn(
                        'min-w-0 divide-y divide-border-subtle rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card',
                        subViceCaptain ? 'md:col-span-7 lg:col-span-8' : 'md:col-span-12'
                      )}
                    >
                    {dugoutRotation.map((player) => (
                      <li key={player.id} className="min-w-0">
                        <button
                          type="button"
                          onClick={(e) =>
                            handleOpenPlayer(player, e.currentTarget)
                          }
                          className="flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-surface-subtle active:translate-y-px sm:gap-4 sm:px-5 sm:py-4"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-4">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[var(--radius-xs)] border border-border-subtle bg-surface-subtle sm:h-14 sm:w-14">
                              <SafePlayerImage
                                key={player.character.faceIconSrc}
                                src={player.character.faceIconSrc}
                                alt={`${player.displayName} (${player.character.name})`}
                                width={56}
                                height={56}
                                sizes="56px"
                                fallbackRoleCode={player.roles[0]}
                                className="h-full w-full object-cover object-bottom"
                                fallbackClassName="text-base"
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                                <span className="font-display text-lg font-bold leading-tight text-ink-primary">
                                  {player.displayName}
                                </span>
                                <span className="break-words font-sans text-sm tracking-[0.01em] text-ink-secondary">
                                  {player.ign}
                                </span>
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                                <span className="font-heading font-bold tracking-[0.04em] text-ink-primary">
                                  {player.roles.join(' / ')}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{player.character.name}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent-ink">
                            <span className="hidden sm:inline font-heading tracking-[0.03em]">
                              Lihat Profil
                            </span>
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 16 16"
                              className="h-4 w-4 stroke-current"
                              fill="none"
                              strokeWidth="1.75"
                              strokeLinecap="square"
                            >
                              <path d="M6 3.5L10.5 8L6 12.5" />
                            </svg>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : filteredPlayers.length === 0 ? (
          <div className="rounded-[var(--radius-sm)] border border-dashed border-border-strong bg-surface-card p-8 text-center sm:text-left">
            <p className="font-heading text-xl font-bold text-ink-primary">
              Tidak ada pemain pada kombinasi filter ini
            </p>
            <p className="mt-2 max-w-[58ch] text-base text-ink-secondary">
              Filter aktif ({tier === 'all' ? 'Semua Skuad' : formatSquadTierLabel(tier)},{' '}
              {role === 'all'
                ? 'Semua Posisi'
                : `posisi ${formatRoleFullName(role)}`}
              ) tidak memiliki anggota yang cocok.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] bg-accent-primary px-5 font-heading text-base font-bold tracking-[0.03em] text-ink-on-accent transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-accent-primary-hover active:translate-y-px"
            >
              Reset Filter Skuad
            </button>
          </div>
        ) : (
          <>
            <h3 className="sr-only">Hasil Filter Skuad</h3>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPlayers.map((player) => (
                <DossierCard
                  key={player.id}
                  player={player}
                  layout="portrait"
                  tighterPortraitCrop={player.id === 'biapis'}
                  onSelect={handleOpenPlayer}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <PlayerDetailDialog
        player={selectedPlayer}
        onClose={() => setSelectedPlayer(null)}
        returnFocusRef={returnFocusRef}
      />
    </div>
  );
}
