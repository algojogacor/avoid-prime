import Image from 'next/image';
import Link from 'next/link';
import type { DivisionProfile } from '@/types/divisions';
import type { TournamentLiveState, TournamentOverview } from '@/types/tournament';
import { Container } from '@/components/ui/Container';
import { StatusBadge } from '@/components/ui/StatusBadge';

export interface HubQuickNavSectionProps {
  readonly divisions: readonly DivisionProfile[];
  readonly tournament: TournamentOverview;
  readonly tournamentLive: TournamentLiveState;
}

export function HubQuickNavSection({
  divisions,
  tournament,
  tournamentLive,
}: HubQuickNavSectionProps): React.JSX.Element {
  return (
    <section
      aria-labelledby="hub-pillars-heading"
      className="border-t border-border-subtle bg-bg-elevated py-12 lg:py-16"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 md:flex-row md:items-end">
          <div>
            <h2
              id="hub-pillars-heading"
              className="font-display text-2xl font-bold tracking-[-0.015em] text-ink-primary uppercase sm:text-3xl"
            >
              Pilar Ekosistem AVOID CITY
            </h2>
            <p className="mt-2 max-w-[62ch] text-base text-ink-secondary">
              Akses cepat ke seluruh divisi aktif, turnamen komunitas resmi Season 1,
              jalur seleksi mingguan Academy, serta kanal manajemen &amp; media.
            </p>
          </div>
          <Link
            href="/academy"
            className="inline-flex min-h-[44px] items-center justify-center self-start rounded-[var(--radius-sm)] border border-border-strong bg-surface-card px-4 font-heading text-sm font-semibold tracking-[0.04em] text-ink-primary uppercase no-underline transition-[background-color,border-color] duration-[var(--dur-micro)] hover:border-accent-primary hover:bg-surface-subtle md:self-auto"
          >
            Gabung Seleksi Sabtu 19.30 WIB
          </Link>
        </div>

        {/* Asymmetric Split Studio Bento: Tournament Featured Left + 3 Division & Academy Pillars Right */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <article className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-border-accent/60 bg-surface-card p-6 lg:col-span-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <Image
                    src={tournament.logoSrc}
                    alt="Logo AVOID CITY Tournament Season 1"
                    width={64}
                    height={64}
                    className="h-16 w-16 shrink-0 object-contain"
                  />
                  <div>
                    <StatusBadge variant="accent">
                      {tournamentLive.filledSlots} / {tournamentLive.totalSlots} Tim Terisi
                    </StatusBadge>
                    <h3 className="mt-2 font-display text-xl font-bold text-ink-primary sm:text-2xl">
                      {tournament.title}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                Turnamen terbuka 24 tim dengan sistem gugur BO1, Mini-Grup 6 Besar,
                hingga Semifinal &amp; Grand Final BO3 Live. Extended Registration
                dibuka hingga 15 Desember 2026 pukul 18.00 WIB.
              </p>

              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border-subtle pt-4 text-sm">
                <div>
                  <dt className="text-ink-muted">Total Prizepool</dt>
                  <dd className="mt-0.5 font-heading text-xl font-bold text-accent-ink">
                    {tournament.totalPrizepoolIdr}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">HTM per Tim</dt>
                  <dd className="mt-0.5 font-heading text-xl font-bold text-ink-primary">
                    {tournament.entryFeeIdr}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-border-subtle pt-5">
              <Link
                href="/tournament"
                className="chamfer-peak inline-flex min-h-[44px] flex-1 items-center justify-center bg-accent-primary px-4 font-heading text-sm font-bold tracking-[0.04em] text-ink-on-accent uppercase no-underline transition-[background-color] duration-[var(--dur-micro)] hover:bg-accent-primary-hover"
              >
                Buka Turnamen Hub
              </Link>
              <a
                href={tournament.registrationCtaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface-subtle px-4 font-heading text-sm font-semibold tracking-[0.03em] text-ink-primary uppercase no-underline transition-[background-color] duration-[var(--dur-micro)] hover:bg-bg-elevated"
              >
                Daftar WA
              </a>
            </div>
          </article>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {divisions.map((division) => {
              const targetHref =
                division.id === 'academy'
                  ? '/academy'
                  : `/divisions?tab=${division.id}`;

              return (
                <article
                  key={division.id}
                  className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5 transition-[border-color,background-color] duration-[var(--dur-micro)] hover:border-border-strong"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                        {division.tierLabel}
                      </span>
                      <span className="rounded-[2px] border border-border-subtle bg-bg-elevated px-2 py-0.5 font-heading text-xs font-medium text-ink-secondary">
                        {division.shortName}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-bold text-ink-primary">
                      {division.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                      {division.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
                    <span className="truncate font-sans text-xs text-ink-muted">
                      Lead: <strong className="text-ink-primary">{division.captainIgn}</strong>
                    </span>
                    <Link
                      href={targetHref}
                      className="inline-flex min-h-[44px] shrink-0 items-center font-heading text-sm font-bold tracking-[0.04em] text-accent-ink uppercase no-underline hover:underline"
                    >
                      Lihat {division.shortName} &rarr;
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
