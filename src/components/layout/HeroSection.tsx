import type { CSSProperties } from 'react';
import Image from 'next/image';
import type { OrganizationProfile } from '@/types/organization';
import type { MatchArchiveSummary } from '@/types/records';
import type { RosterSummary } from '@/types/roster';
import { Container } from '@/components/ui/Container';

export interface HeroSectionProps {
  readonly organization: OrganizationProfile;
  readonly rosterSummary: RosterSummary;
  readonly achievementCount: number;
  readonly matchSummary: MatchArchiveSummary;
}

function staggerStyle(index: number): CSSProperties {
  return { '--stagger': index } as CSSProperties;
}

export function HeroSection({
  organization,
  rosterSummary,
  achievementCount,
  matchSummary,
}: HeroSectionProps): React.JSX.Element {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative flex items-center overflow-hidden bg-bg-canvas pt-8 pb-14 md:pt-12 md:pb-18 lg:min-h-[min(86dvh,800px)] lg:pt-16 lg:pb-24"
    >
      <Image
        src={organization.heroBackdropSrc}
        alt={organization.heroBackdropAlt}
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        className="z-[1] object-cover object-[68%_center]"
      />
      <div
        aria-hidden="true"
        className="hero-scrim pointer-events-none absolute inset-0 z-[2]"
      />

      <Container size="wide" className="relative z-[3]">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 lg:gap-10">
          <div
            style={staggerStyle(0)}
            className="hero-stagger order-1 flex justify-start md:order-2 md:col-span-5 md:justify-center lg:justify-end"
          >
            <div className="hero-crest-spotlight relative flex items-center justify-center p-2 sm:p-4">
              <Image
                src={organization.logoSrc}
                alt={organization.logoAlt}
                width={260}
                height={260}
                priority
                sizes="(min-width: 1024px) 260px, (min-width: 768px) 200px, 136px"
                className="h-[136px] w-[136px] object-contain md:h-[200px] md:w-[200px] lg:h-[260px] lg:w-[260px]"
              />
            </div>
          </div>

          <div className="order-2 min-w-0 md:order-1 md:col-span-7">
            <p
              style={staggerStyle(0)}
              className="hero-stagger font-heading text-sm font-semibold tracking-[0.06em] text-accent-ink uppercase"
            >
              DIVISI {organization.parentOrganization.toUpperCase()} ·{' '}
              {organization.waveIdentity.toUpperCase()} ·{' '}
              {organization.game.toUpperCase()}
            </p>

            <h1
              id="hero-title"
              style={staggerStyle(1)}
              className="hero-stagger mt-3 font-display text-[clamp(2.625rem,5.2vw+1rem,4.75rem)] font-bold leading-[1.04] tracking-[-0.02em] text-ink-primary uppercase [overflow-wrap:anywhere]"
            >
              {organization.name}
            </h1>

            <p
              lang="en"
              style={staggerStyle(2)}
              className="hero-stagger mt-3 font-heading text-[clamp(1.25rem,1.2vw+0.9rem,1.625rem)] font-semibold leading-[1.2] tracking-[0.01em] text-ink-primary"
            >
              {organization.brandMessage}
            </p>

            <p
              style={staggerStyle(2)}
              className="hero-stagger mt-4 max-w-[56ch] font-sans text-[clamp(1.0625rem,0.4vw+0.95rem,1.25rem)] leading-[1.6] text-ink-secondary"
            >
              Dibentuk pada {organization.establishedDisplay},{' '}
              {organization.name} membawa identitas {organization.waveIdentity}{' '}
              dari {organization.parentOrganization} ke kancah kompetitif{' '}
              {organization.game}. Kami bertanding dengan disiplin turnamen dan
              tumbuh bersama sebagai satu keluarga.
            </p>

            <div
              style={staggerStyle(3)}
              className="hero-stagger mt-7 flex flex-wrap items-center gap-3"
            >
              <a
                href="#squad"
                className="chamfer-peak inline-flex min-h-[46px] items-center justify-center bg-accent-primary px-6 font-heading text-[1.0625rem] font-bold tracking-[0.04em] text-ink-on-accent whitespace-nowrap no-underline transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-accent-primary-hover active:translate-y-px"
              >
                Lihat Skuad
              </a>
              <a
                href="#matches"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[4px] border border-border-strong bg-surface-card px-6 font-heading text-[1.0625rem] font-semibold tracking-[0.04em] text-ink-primary whitespace-nowrap no-underline transition-[background-color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-ink-muted hover:bg-surface-subtle active:translate-y-px"
              >
                Buka Arsip Laga
              </a>
            </div>
          </div>

          <div
            style={staggerStyle(3)}
            className="hero-stagger order-3 md:col-span-12"
          >
            <dl className="grid grid-cols-1 divide-y divide-border-subtle border border-border-subtle bg-surface-card/95 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="min-w-0 px-4 py-3.5 sm:px-5 sm:py-4">
                <dt className="font-sans text-sm font-medium text-ink-muted">
                  Tanggal Berdiri
                </dt>
                <dd className="mt-1 font-heading text-lg font-bold tracking-[0.01em] text-ink-primary tabular-nums">
                  {organization.establishedDisplay}
                </dd>
              </div>
              <div className="min-w-0 px-4 py-3.5 sm:px-5 sm:py-4">
                <dt className="font-sans text-sm font-medium text-ink-muted">
                  Komposisi Skuad Aktif
                </dt>
                <dd className="mt-1 font-heading text-lg font-bold tracking-[0.01em] text-ink-primary tabular-nums">
                  {rosterSummary.totalPlayers} Pemain ({rosterSummary.mainCount}{' '}
                  Main · {rosterSummary.substituteCount} Sub)
                </dd>
              </div>
              <div className="min-w-0 px-4 py-3.5 sm:px-5 sm:py-4">
                <dt className="font-sans text-sm font-medium text-ink-muted">
                  Podium &amp; Arsip Laga Terdokumentasi
                </dt>
                <dd className="mt-1 font-heading text-lg font-bold tracking-[0.01em] text-ink-primary tabular-nums">
                  {achievementCount} Podium Turnamen · {matchSummary.wins}W-
                  {matchSummary.losses}L ({matchSummary.totalMatches} Laga)
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Container>
    </section>
  );
}
