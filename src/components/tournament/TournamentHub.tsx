'use client';

import Image from 'next/image';
import { useState } from 'react';
import type {
  TournamentLiveState,
  TournamentOverview,
} from '@/types/tournament';
import { Container } from '@/components/ui/Container';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/components/ui/cn';
import { TournamentBracketView } from '@/components/tournament/TournamentBracketView';

export interface TournamentHubProps {
  readonly overview: TournamentOverview;
  readonly live: TournamentLiveState;
}

type TournamentTabId = 'teams' | 'schedule' | 'brackets' | 'stats';
type RosterFilter = 'all' | 'verified' | 'pending';

export function TournamentHub({
  overview,
  live,
}: TournamentHubProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TournamentTabId>('teams');
  const [teamQuery, setTeamQuery] = useState('');
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('all');

  const slotFillPercent = Math.min(
    100,
    Math.round((live.filledSlots / live.totalSlots) * 100)
  );
  const openSlotsRemaining = Math.max(0, live.totalSlots - live.filledSlots);

  const normalizedQuery = teamQuery.trim().toLowerCase();
  const visibleTeams = live.teams.filter((team) => {
    if (rosterFilter !== 'all' && team.rosterStatus !== rosterFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      team.teamName.toLowerCase().includes(normalizedQuery) ||
      (team.shortName?.toLowerCase().includes(normalizedQuery) ?? false) ||
      team.captainIgn.toLowerCase().includes(normalizedQuery)
    );
  });

  const tabs: readonly { readonly id: TournamentTabId; readonly label: string }[] = [
    { id: 'teams', label: `Tim Terdaftar (${live.filledSlots}/${live.totalSlots})` },
    { id: 'schedule', label: 'Jadwal & Rulesbook' },
    { id: 'brackets', label: 'Bracket & Mini-Grup' },
    { id: 'stats', label: 'Leaderboard Pemain' },
  ];

  return (
    <div className="bg-bg-canvas py-10 lg:py-14">
      <Container size="wide">
        {/* Hero Banner */}
        <section className="grid grid-cols-1 items-center gap-8 rounded-[var(--radius-sm)] border border-border-accent/55 bg-bg-elevated p-6 lg:grid-cols-12 lg:p-9">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge variant="accent">{live.phaseLabel}</StatusBadge>
              <StatusBadge variant="win">
                {live.filledSlots} / {live.totalSlots} Slot Terisi
              </StatusBadge>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <Image
                src={overview.logoSrc}
                alt="Logo AVOID CITY Tournament Season 1"
                width={76}
                height={76}
                priority
                className="h-16 w-16 shrink-0 object-contain sm:h-[76px] sm:w-[76px]"
              />
              <div>
                <h1 className="font-display text-2xl font-bold leading-tight text-ink-primary uppercase sm:text-4xl">
                  {overview.title}
                </h1>
                <p className="mt-1 font-heading text-base font-semibold text-accent-ink sm:text-lg">
                  {overview.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-[var(--radius-xs)] border border-border-subtle bg-surface-card p-3.5">
                <p className="text-xs text-ink-muted uppercase">Total Prizepool</p>
                <p className="mt-1 font-heading text-2xl font-bold text-accent-ink">
                  {overview.totalPrizepoolIdr}
                </p>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  150k / 90k / 60k
                </p>
              </div>
              <div className="rounded-[var(--radius-xs)] border border-border-subtle bg-surface-card p-3.5">
                <p className="text-xs text-ink-muted uppercase">HTM &amp; Kuota</p>
                <p className="mt-1 font-heading text-2xl font-bold text-ink-primary">
                  {overview.entryFeeIdr} / Tim
                </p>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Kuota penuh {overview.maxTeams} tim
                </p>
              </div>
              <div className="rounded-[var(--radius-xs)] border border-border-subtle bg-surface-card p-3.5">
                <p className="text-xs text-ink-muted uppercase">Tutup Pendaftaran</p>
                <p className="mt-1 font-heading text-lg font-bold text-ink-primary">
                  15 Des 2026
                </p>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  18.00 WIB · TM 20.00 WIB
                </p>
              </div>
            </div>

            {/* Live Capacity Bar */}
            <div className="mt-5 rounded-[var(--radius-xs)] border border-border-subtle bg-surface-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-ink-secondary">
                  Progres Slot Terverifikasi Lunas
                </span>
                <span className="font-heading font-bold text-ink-primary tabular-nums">
                  {live.filledSlots} Tim Terdaftar · {openSlotsRemaining} Slot Tersisa ({slotFillPercent}%)
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={live.filledSlots}
                aria-valuemin={0}
                aria-valuemax={live.totalSlots}
                aria-label="Kuota peserta turnamen terisi"
                className="mt-2.5 h-2.5 w-full overflow-hidden rounded-[2px] bg-bg-canvas"
              >
                <div
                  className="h-full bg-accent-primary transition-[width] duration-[var(--dur-short)]"
                  style={{ width: `${slotFillPercent}%` }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={overview.registrationCtaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="chamfer-peak inline-flex min-h-[48px] items-center justify-center bg-accent-primary px-6 font-heading text-base font-bold tracking-[0.04em] text-ink-on-accent uppercase no-underline transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-accent-primary-hover active:translate-y-px"
              >
                {overview.registrationCtaLabel}
              </a>

              <a
                href={overview.roomCardSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface-card px-5 font-heading text-sm font-semibold tracking-[0.04em] text-ink-primary uppercase no-underline transition-[background-color,border-color] duration-[var(--dur-micro)] hover:border-accent-primary hover:bg-surface-subtle"
              >
                Request UID Room Card (Sheets)
              </a>
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              {overview.participantGroupNote}
            </p>
          </div>

          <div className="flex justify-center lg:col-span-4 lg:justify-end">
            <div className="w-full max-w-[340px] overflow-hidden rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card">
              <Image
                src={overview.posterSrc}
                alt={overview.posterAlt}
                width={1080}
                height={1350}
                priority
                sizes="(max-width: 1023px) 340px, 340px"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Interactive Hub Navigation Tabs */}
        <nav
          aria-label="Menu bagian Turnamen Season 1"
          className="mt-8 flex flex-wrap gap-2.5 border-b border-border-subtle pb-4"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border px-4 font-heading text-base font-bold tracking-[0.04em] uppercase transition-[background-color,border-color,color,transform] duration-[var(--dur-micro)] active:translate-y-px',
                  isActive
                    ? 'chamfer-peak border-accent-primary bg-accent-primary text-ink-on-accent'
                    : 'border-border-strong bg-surface-card text-ink-secondary hover:border-ink-primary hover:bg-surface-subtle hover:text-ink-primary'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Tab 1: Registered Teams */}
        {activeTab === 'teams' ? (
          <section className="mt-8 space-y-6">
            <div className="flex flex-col gap-4 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
              <div className="min-w-0 flex-1 sm:max-w-sm">
                <label
                  htmlFor="tournament-team-search"
                  className="block text-sm font-medium text-ink-secondary"
                >
                  Cari Tim atau Kapten
                </label>
                <input
                  id="tournament-team-search"
                  type="text"
                  value={teamQuery}
                  onChange={(e) => setTeamQuery(e.target.value)}
                  placeholder="Ketik nama tim atau IGN kapten..."
                  className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg-elevated px-3.5 text-base text-ink-primary placeholder:text-ink-muted"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: `Semua (${live.teams.length})` },
                    { id: 'verified', label: 'Roster Lengkap' },
                    { id: 'pending', label: 'Menunggu Roster' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={rosterFilter === item.id}
                    onClick={() => setRosterFilter(item.id)}
                    className={cn(
                      'inline-flex min-h-[44px] cursor-pointer items-center rounded-[var(--radius-sm)] border px-3.5 font-heading text-sm font-semibold tracking-[0.03em] uppercase',
                      rosterFilter === item.id
                        ? 'border-border-accent bg-accent-muted text-accent-ink'
                        : 'border-border-strong bg-surface-subtle text-ink-secondary hover:text-ink-primary'
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleTeams.length === 0 ? (
              <div className="rounded-[var(--radius-sm)] border border-dashed border-border-strong bg-surface-card p-8">
                <p className="font-heading text-lg font-bold text-ink-primary">
                  Tidak ada tim peserta yang cocok dengan pencarian Anda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTeamQuery('');
                    setRosterFilter('all');
                  }}
                  className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-[var(--radius-sm)] bg-accent-primary px-4 font-heading text-sm font-bold text-ink-on-accent uppercase"
                >
                  Reset Filter Peserta
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visibleTeams.map((team) => (
                  <article
                    key={team.slot}
                    className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          {team.logoSrc ? (
                            <Image
                              src={team.logoSrc}
                              alt={`Logo tim ${team.teamName}`}
                              width={56}
                              height={56}
                              className="h-14 w-14 shrink-0 rounded-[var(--radius-xs)] border border-border-subtle bg-bg-canvas object-contain p-1"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated font-heading text-lg font-bold text-ink-muted">
                              #{String(team.slot).padStart(2, '0')}
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase tabular-nums">
                              Slot #{String(team.slot).padStart(2, '0')}
                            </span>
                            <h3 className="truncate font-display text-lg font-bold text-ink-primary">
                              {team.teamName}
                            </h3>
                            {team.shortName ? (
                              <p className="text-xs text-ink-muted">
                                Alias: {team.shortName}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <dl className="mt-4 space-y-2 border-t border-border-subtle pt-3 text-sm">
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="text-ink-muted">Kapten / Delegasi</dt>
                          <dd className="font-semibold text-ink-primary">
                            {team.captainIgn}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="text-ink-muted">Pembayaran HTM</dt>
                          <dd>
                            <StatusBadge variant="win">
                              {team.paymentLabel}
                            </StatusBadge>
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="text-ink-muted">Status Roster</dt>
                          <dd
                            className={cn(
                              'font-heading text-sm font-bold',
                              team.rosterStatus === 'verified'
                                ? 'text-status-win'
                                : 'text-accent-ink'
                            )}
                          >
                            {team.rosterLabel}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="rounded-[var(--radius-sm)] border border-dashed border-border-accent/60 bg-bg-elevated p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-display text-lg font-bold text-ink-primary">
                    Slot #07 – #{live.totalSlots} Masih Terbuka ({openSlotsRemaining} Slot Tersisa)
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Kuota tim dibatasi hingga 24 tim dengan syarat {overview.rosterQuotaLabel}.
                  </p>
                </div>
                <a
                  href={overview.registrationCtaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border-accent bg-accent-muted px-4 font-heading text-sm font-bold tracking-[0.04em] text-accent-ink uppercase no-underline hover:bg-accent-primary hover:text-ink-on-accent"
                >
                  Amankan Slot Sekarang
                </a>
              </div>
            </div>
          </section>
        ) : null}

        {/* Tab 2: Schedule & Rulesbook */}
        {activeTab === 'schedule' ? (
          <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-2xl font-bold text-ink-primary uppercase">
                Linimasa Pertandingan (30 Nov – 19 Des 2026)
              </h2>
              <ol className="mt-4 space-y-3">
                {overview.schedule.map((stage, idx) => (
                  <li
                    key={stage.id}
                    className={cn(
                      'rounded-[var(--radius-sm)] border p-4 sm:p-5',
                      stage.status === 'active'
                        ? 'border-border-accent bg-accent-muted/25'
                        : 'border-border-subtle bg-surface-card'
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase tabular-nums">
                        Tahap 0{idx + 1} · {stage.dateDisplay}
                      </span>
                      <span className="rounded-[2px] border border-border-subtle bg-bg-elevated px-2 py-0.5 font-heading text-xs font-semibold text-ink-secondary">
                        {stage.timeDisplay}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-ink-primary">
                      {stage.stageLabel}
                    </h3>
                    <p className="mt-0.5 font-heading text-sm font-semibold text-ink-secondary">
                      {stage.formatLabel}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {stage.description}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-6">
              <h2 className="font-display text-2xl font-bold text-ink-primary uppercase">
                Ringkasan Rulesbook Resmi
              </h2>
              <div className="mt-4 space-y-4">
                {overview.ruleGroups.map((group) => (
                  <article
                    key={group.id}
                    className="rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5"
                  >
                    <h3 className="font-display text-xl font-bold text-ink-primary">
                      {group.title}
                    </h3>
                    <p className="mt-1 text-sm text-accent-ink">
                      {group.summary}
                    </p>
                    <ul className="mt-3 space-y-2 border-t border-border-subtle pt-3 text-sm leading-relaxed text-ink-secondary">
                      {group.points.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent-primary"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* Tab 3: Brackets & Mini Groups */}
        {activeTab === 'brackets' ? (
          <section className="mt-8">
            <TournamentBracketView live={live} />
          </section>
        ) : null}

        {/* Tab 4: Player Stats Leaderboard */}
        {activeTab === 'stats' ? (
          <section className="mt-8 space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: 'Golden Boot', metric: 'Top Gol' },
                { label: 'Playmaker', metric: 'Top Assist' },
                { label: 'Wall of Peak', metric: 'Best Defense' },
                { label: 'Golden Glove', metric: 'Best GK Saves' },
              ].map((award) => (
                <div
                  key={award.label}
                  className="rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-4"
                >
                  <p className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                    {award.label}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-ink-primary">
                    {award.metric}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Akumulasi sejak Babak 24 Besar
                  </p>
                </div>
              ))}
            </div>

            {live.playerStats.length === 0 ? (
              <div className="rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-8">
                <p className="font-display text-xl font-bold text-ink-primary">
                  Belum Ada Statistik Pertandingan Tercatat
                </p>
                <p className="mt-2 max-w-[62ch] text-base text-ink-secondary">
                  Papan peringkat Golden Boot, Top Assist, Best Defense, dan Best GK
                  otomatis diperbarui setelah laga pembuka Babak 24 Besar dimulai pada
                  Rabu, 16 Desember 2026.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card">
                <table className="w-full border-collapse text-left text-sm tabular-nums">
                  <thead>
                    <tr className="border-b border-border-subtle bg-surface-subtle text-xs font-semibold text-ink-muted uppercase">
                      <th className="px-4 py-3">Pemain (IGN)</th>
                      <th className="px-4 py-3">Tim</th>
                      <th className="px-3 py-3 text-center">Main</th>
                      <th className="px-3 py-3 text-center text-accent-ink">Gol</th>
                      <th className="px-3 py-3 text-center">Assist</th>
                      <th className="px-3 py-3 text-center">Defense</th>
                      <th className="px-3 py-3 text-center">Saves</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {live.playerStats.map((stat) => (
                      <tr key={`${stat.teamName}-${stat.ign}`}>
                        <td className="px-4 py-3 font-semibold text-ink-primary">
                          {stat.ign}
                        </td>
                        <td className="px-4 py-3 text-ink-secondary">
                          {stat.teamName}
                        </td>
                        <td className="px-3 py-3 text-center">{stat.played}</td>
                        <td className="px-3 py-3 text-center font-bold text-accent-ink">
                          {stat.goals}
                        </td>
                        <td className="px-3 py-3 text-center">{stat.assists}</td>
                        <td className="px-3 py-3 text-center">{stat.defenses}</td>
                        <td className="px-3 py-3 text-center">{stat.saves}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : null}
      </Container>
    </div>
  );
}
