'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { DivisionProfile } from '@/types/divisions';
import type { DivisionId } from '@/types/organization';
import type {
  Achievement,
  MatchArchiveSummary,
  MatchRecord,
} from '@/types/records';
import type { PlayerWithCharacter, RosterSummary } from '@/types/roster';
import { Container } from '@/components/ui/Container';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/components/ui/cn';
import { SquadExplorer } from '@/components/roster/SquadExplorer';
import { MatchArchiveExplorer } from '@/components/matches/MatchArchiveExplorer';
import { ACADEMY_PROFILE } from '@/data/academy';

export interface DivisionBundle {
  readonly profile: DivisionProfile;
  readonly players: readonly PlayerWithCharacter[];
  readonly rosterSummary: RosterSummary;
  readonly achievements: readonly Achievement[];
  readonly matches: readonly MatchRecord[];
  readonly matchSummary: MatchArchiveSummary;
}

export interface DivisionsHubProps {
  readonly bundles: Readonly<Record<DivisionId, DivisionBundle>>;
  readonly orderedIds: readonly DivisionId[];
}

function isValidDivisionId(value: string | null): value is DivisionId {
  return (
    value === 'prime' ||
    value === 'impact' ||
    value === 'nova' ||
    value === 'academy'
  );
}

export function DivisionsHub({
  bundles,
  orderedIds,
}: DivisionsHubProps): React.JSX.Element {
  const searchParams = useSearchParams();
  const queryTab = searchParams.get('tab');
  const [activeId, setActiveId] = useState<DivisionId>(
    isValidDivisionId(queryTab) ? queryTab : 'prime'
  );

  useEffect(() => {
    if (isValidDivisionId(queryTab)) {
      setActiveId(queryTab);
    }
  }, [queryTab]);

  const current = bundles[activeId];
  const { profile, players, rosterSummary, achievements, matches, matchSummary } =
    current;

  const rosterHeadings =
    activeId === 'prime'
      ? {
          main: 'Skuad Inti · Lima Utama',
          sub: 'Rotasi Aktif · 9 Pemain Prime',
        }
      : activeId === 'impact'
        ? {
            main: 'Core Lineup · Kapten All-Role',
            sub: 'Skuad Multi-Role & Pertahanan',
          }
        : {
            main: 'Roster Utama (5 Pemain)',
            sub: 'Roster Sub (3 Pemain)',
          };

  return (
    <div className="bg-bg-canvas py-10 lg:py-14">
      <Container size="wide">
        <header className="border-b border-border-subtle pb-7">
          <p className="font-heading text-xs font-bold tracking-[0.08em] text-accent-ink uppercase">
            STRUKTUR SKUAD ORGANISASI · AVOID CITY
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-ink-primary uppercase sm:text-4xl lg:text-5xl">
            Divisi &amp; Roster Resmi
          </h1>
          <p className="mt-3 max-w-[66ch] text-base leading-relaxed text-ink-secondary">
            Eksplorasi susunan pemain, peran posisi Flash Peak, pencapaian turnamen,
            serta arsip hasil pertandingan dari setiap divisi di bawah naungan AVOID CITY.
          </p>

          {/* Interactive Division Tabs */}
          <div
            role="tablist"
            aria-label="Pilih divisi AVOID CITY"
            className="mt-6 flex flex-wrap gap-2.5"
          >
            {orderedIds.map((id) => {
              const item = bundles[id].profile;
              const isSelected = id === activeId;
              const playerCount = bundles[id].players.length;

              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  id={`division-tab-${id}`}
                  aria-selected={isSelected}
                  aria-controls={`division-panel-${id}`}
                  onClick={() => setActiveId(id)}
                  className={cn(
                    'inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border px-4 font-heading text-base font-bold tracking-[0.04em] uppercase transition-[background-color,border-color,color,transform] duration-[var(--dur-micro)] active:translate-y-px',
                    isSelected
                      ? 'chamfer-peak border-accent-primary bg-accent-primary text-ink-on-accent'
                      : 'border-border-strong bg-surface-card text-ink-secondary hover:border-ink-primary hover:bg-surface-subtle hover:text-ink-primary'
                  )}
                >
                  <span>{item.name}</span>
                  <span
                    className={cn(
                      'rounded-[2px] px-1.5 py-0.5 text-xs tabular-nums',
                      isSelected
                        ? 'bg-ink-on-accent/15 text-ink-on-accent'
                        : 'bg-bg-elevated text-ink-muted'
                    )}
                  >
                    {id === 'academy' ? '5v5' : `${playerCount}`}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        <section
          id={`division-panel-${activeId}`}
          role="tabpanel"
          aria-labelledby={`division-tab-${activeId}`}
          className="mt-8 space-y-12"
        >
          {/* Division Profile Summary Card */}
          <div className="grid grid-cols-1 gap-6 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-6 lg:grid-cols-12 lg:p-7">
            <div className="flex flex-col justify-between gap-4 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge variant="accent">{profile.tierLabel}</StatusBadge>
                  <StatusBadge variant="neutral">{profile.statusLabel}</StatusBadge>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <Image
                    src={profile.crestSrc}
                    alt={`Logo ${profile.name}`}
                    width={64}
                    height={64}
                    className="h-16 w-16 shrink-0 object-contain"
                  />
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">
                      {profile.name}
                    </h2>
                    <p className="font-heading text-base font-semibold text-accent-ink">
                      {profile.tagline}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                  {profile.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border-subtle pt-4 text-sm">
                <span>
                  <span className="text-ink-muted">Kapten / Lead: </span>
                  <strong className="font-semibold text-ink-primary">
                    {profile.captainIgn}
                  </strong>{' '}
                  <span className="text-ink-muted">({profile.captainLabel})</span>
                </span>
                {profile.establishedDisplay ? (
                  <span>
                    <span className="text-ink-muted">Berdiri: </span>
                    <strong className="font-semibold text-ink-primary">
                      {profile.establishedDisplay}
                    </strong>
                  </span>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-border-subtle bg-bg-elevated p-5 lg:col-span-5">
              <div>
                <h3 className="font-heading text-xs font-bold tracking-[0.08em] text-accent-ink uppercase">
                  Karakteristik &amp; Gaya Bermain
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                  {profile.playstyleNotes.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent-primary"
                      />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-4 border-t border-border-subtle pt-3 text-xs leading-relaxed text-ink-muted">
                {profile.rosterNote}
              </p>
            </div>
          </div>

          {activeId === 'academy' ? (
            <div className="rounded-[var(--radius-sm)] border border-border-accent/60 bg-bg-elevated p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <StatusBadge variant="accent">
                    {ACADEMY_PROFILE.scheduleDay} · {ACADEMY_PROFILE.scheduleTime}
                  </StatusBadge>
                  <h3 className="mt-3 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
                    Sistem Seleksi &amp; Promosi Academy 5v5
                  </h3>
                  <p className="mt-2.5 text-base leading-relaxed text-ink-secondary">
                    {ACADEMY_PROFILE.selectionFormat}. {ACADEMY_PROFILE.evaluatorNote}
                  </p>
                  <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {ACADEMY_PROFILE.requirements.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-[var(--radius-xs)] border border-border-subtle bg-surface-card p-3"
                      >
                        <dt className="text-xs text-ink-muted">{req.label}</dt>
                        <dd className="mt-1 font-heading text-lg font-bold text-accent-ink">
                          {req.requirementValue}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="flex flex-col gap-3 lg:col-span-4">
                  <a
                    href={ACADEMY_PROFILE.inviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamfer-peak inline-flex min-h-[48px] items-center justify-center bg-accent-primary px-5 font-heading text-base font-bold tracking-[0.04em] text-ink-on-accent uppercase no-underline transition-[background-color] duration-[var(--dur-micro)] hover:bg-accent-primary-hover"
                  >
                    Masuk Grup Seleksi WA
                  </a>
                  <Link
                    href="/academy"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface-card px-5 font-heading text-sm font-semibold tracking-[0.04em] text-ink-primary uppercase no-underline transition-[background-color] duration-[var(--dur-micro)] hover:bg-surface-subtle"
                  >
                    Panduan Lengkap Akademi
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Division Squad Roster */}
              <div>
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl">
                      Susunan Pemain {profile.name}
                    </h2>
                    <p className="mt-1 text-sm text-ink-secondary sm:text-base">
                      Klik kartu pemain untuk membuka detail peran, salin IGN Unicode,
                      dan lihat karakter Flash Peak yang terpasang.
                    </p>
                  </div>
                  <span className="font-heading text-sm font-semibold text-accent-ink tabular-nums">
                    Total: {rosterSummary.totalPlayers} Pemain Aktif
                  </span>
                </div>

                <SquadExplorer
                  key={`squad-${activeId}`}
                  players={players}
                  summary={rosterSummary}
                  mainHeading={rosterHeadings.main}
                  subHeading={rosterHeadings.sub}
                />
              </div>

              {/* Division Achievements (when documented) */}
              {achievements.length > 0 ? (
                <div className="border-t border-border-subtle pt-10">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl">
                      Prestasi &amp; Gelar {profile.name}
                    </h2>
                    <span className="font-heading text-sm font-semibold text-accent-ink tabular-nums">
                      {achievements.length} Podium Terverifikasi
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                    {achievements.map((item) => (
                      <article
                        key={item.id}
                        className={cn(
                          'flex flex-col justify-between rounded-[var(--radius-sm)] border bg-surface-card p-5',
                          item.placement === 1
                            ? 'border-border-accent/70'
                            : 'border-border-subtle'
                        )}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <StatusBadge
                              variant={item.placement === 1 ? 'accent' : 'neutral'}
                            >
                              {item.placementLabelId}
                            </StatusBadge>
                            {item.date ? (
                              <span className="font-heading text-xs font-semibold text-ink-muted tabular-nums">
                                {item.date}
                              </span>
                            ) : null}
                          </div>

                          <h3 className="mt-3 font-display text-xl font-bold text-ink-primary">
                            {item.eventName}
                          </h3>
                          {item.score ? (
                            <p className="mt-1.5 font-heading text-base font-bold text-status-win tabular-nums">
                              Skor Final: {item.score}
                              {item.opponentInFinal ? ` vs ${item.opponentInFinal}` : ''}
                            </p>
                          ) : null}
                          {item.details ? (
                            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                              {item.details}
                            </p>
                          ) : null}
                        </div>

                        <div className="mt-4 border-t border-border-subtle pt-3 text-xs text-ink-muted">
                          {item.documentation ? (
                            <a
                              href={item.documentation.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[36px] items-center font-heading text-sm font-bold text-accent-ink no-underline hover:underline"
                            >
                              {item.documentation.label} &rarr;
                            </a>
                          ) : (
                            <span>{item.availabilityNote}</span>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Division Match Archive */}
              <div className="border-t border-border-subtle pt-10">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl">
                      Arsip Laga {profile.name}
                    </h2>
                    <p className="mt-1 text-sm text-ink-secondary sm:text-base">
                      {profile.archiveNote}
                    </p>
                  </div>

                  {matchSummary.totalMatches > 0 ? (
                    <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card px-4 py-2.5 text-sm font-semibold tabular-nums">
                      <span className="text-status-win">
                        {matchSummary.wins} Menang
                      </span>
                      {matchSummary.draws > 0 ? (
                        <span className="text-status-draw">
                          {matchSummary.draws} Seri
                        </span>
                      ) : null}
                      <span className="text-status-loss">
                        {matchSummary.losses} Kalah
                      </span>
                      <span className="border-l border-border-subtle pl-3 text-accent-ink">
                        {matchSummary.winRatePercent}% Win Rate
                      </span>
                    </div>
                  ) : null}
                </div>

                <MatchArchiveExplorer
                  key={`matches-${activeId}`}
                  records={matches}
                  totalOpponents={matchSummary.totalOpponents}
                  emptyMessage={`Belum ada catatan tanding yang diterbitkan untuk ${profile.name}. Data akan diperbarui seiring agenda scrim dan turnamen resmi berlangsung.`}
                />
              </div>
            </>
          )}
        </section>
      </Container>
    </div>
  );
}
