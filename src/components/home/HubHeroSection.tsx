import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { OrganizationProfile } from '@/types/organization';
import type { Achievement } from '@/types/records';
import type { TournamentLiveState } from '@/types/tournament';
import { Container } from '@/components/ui/Container';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LaunchExperienceButton } from '@/components/home/LaunchExperienceButton';

export interface HubHeroSectionProps {
  readonly organization: OrganizationProfile;
  readonly latestAchievement: Achievement;
  readonly tournamentLive: TournamentLiveState;
  readonly stats: {
    readonly activeCompetitveDivisions: number;
    readonly totalRegisteredPlayers: number;
    readonly totalTrophies: number;
    readonly totalDocumentedMatches: number;
    readonly totalDocumentedWins: number;
  };
}

function staggerStyle(index: number): CSSProperties {
  return { '--stagger': index } as CSSProperties;
}

export function HubHeroSection({
  organization,
  latestAchievement,
  tournamentLive,
  stats,
}: HubHeroSectionProps): React.JSX.Element {
  return (
    <section
      id="home"
      aria-labelledby="hub-hero-title"
      className="relative flex items-center overflow-hidden bg-bg-canvas pt-8 pb-14 md:pt-12 md:pb-16 lg:min-h-[min(84dvh,780px)] lg:pt-14 lg:pb-20"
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
            <div className="hero-crest-spotlight relative flex flex-col items-center justify-center p-2 sm:p-4">
              <Image
                src={organization.logoSrc}
                alt={organization.logoAlt}
                width={280}
                height={280}
                priority
                sizes="(min-width: 1024px) 280px, (min-width: 768px) 210px, 148px"
                className="h-[148px] w-[148px] object-contain md:h-[210px] md:w-[210px] lg:h-[280px] lg:w-[280px]"
              />
            </div>
          </div>

          <div className="order-2 min-w-0 md:order-1 md:col-span-7">
            <p
              style={staggerStyle(0)}
              className="hero-stagger font-heading text-sm font-semibold tracking-[0.08em] text-accent-ink uppercase"
            >
              PORTAL RESMI ORGANISASI · {organization.game.toUpperCase()} INDONESIA
            </p>

            <h1
              id="hub-hero-title"
              style={staggerStyle(1)}
              className="hero-stagger mt-2.5 font-display text-[clamp(2.5rem,5vw+0.9rem,4.5rem)] font-bold leading-[1.04] tracking-[-0.02em] text-ink-primary uppercase [overflow-wrap:anywhere]"
            >
              AVOID CITY
            </h1>

            <p
              lang="en"
              style={staggerStyle(2)}
              className="hero-stagger mt-2.5 font-heading text-[clamp(1.2rem,1.2vw+0.85rem,1.6rem)] font-semibold leading-[1.2] tracking-[0.01em] text-ink-primary"
            >
              {organization.motto}
            </p>

            <p
              style={staggerStyle(2)}
              className="hero-stagger mt-3.5 max-w-[58ch] font-sans text-base leading-relaxed text-ink-secondary sm:text-[1.0625rem]"
            >
              Satu kesatuan ekosistem kompetitif{' '}
              <strong className="font-semibold text-ink-primary">
                AVOID Prime
              </strong>
              ,{' '}
              <strong className="font-semibold text-ink-primary">
                AVOID Impact
              </strong>
              ,{' '}
              <strong className="font-semibold text-ink-primary">
                AVOID Nova
              </strong>
              , pembinaan{' '}
              <strong className="font-semibold text-ink-primary">
                Academy 5v5
              </strong>
              , serta penyelenggara resmi{' '}
              <strong className="font-semibold text-ink-primary">
                Tournament Season 1
              </strong>
              .
            </p>

            {/* Latest Achievement Highlight Bar */}
            <div
              style={staggerStyle(2)}
              className="hero-stagger mt-5 rounded-[var(--radius-sm)] border border-border-accent/60 bg-bg-elevated/90 p-3.5 sm:p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge variant="accent">
                  Pencapaian Terbaru · {latestAchievement.date}
                </StatusBadge>
                <span className="font-heading text-xs font-semibold tracking-[0.06em] text-status-win uppercase">
                  Back-to-Back Champion
                </span>
              </div>
              <p className="mt-2 font-display text-lg font-bold text-ink-primary sm:text-xl">
                {latestAchievement.placementLabelId} {latestAchievement.eventName}{' '}
                — Menang {latestAchievement.score} vs {latestAchievement.opponentInFinal}
              </p>
              <p className="mt-0.5 text-sm text-ink-secondary">
                AVOID Prime mempertahankan tahta Infinity League setelah sebelumnya
                menjuarai Infinity League S1 (15-11-2026).
              </p>
            </div>

            <div
              style={staggerStyle(3)}
              className="hero-stagger mt-6 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/divisions"
                className="chamfer-peak inline-flex min-h-[46px] items-center justify-center bg-accent-primary px-5 font-heading text-base font-bold tracking-[0.04em] text-ink-on-accent uppercase no-underline transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-accent-primary-hover active:translate-y-px"
              >
                Jelajahi Divisi &amp; Roster
              </Link>

              <Link
                href="/tournament"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-border-strong bg-surface-card/90 px-4 font-heading text-base font-semibold tracking-[0.03em] text-ink-primary uppercase no-underline transition-[background-color,border-color,transform] duration-[var(--dur-micro)] hover:border-ink-primary hover:bg-surface-subtle active:translate-y-px"
              >
                <span>Turnamen S1</span>
                <span className="rounded-[2px] bg-accent-primary/20 px-1.5 py-0.5 text-xs font-bold text-accent-ink tabular-nums">
                  {tournamentLive.filledSlots}/{tournamentLive.totalSlots}
                </span>
              </Link>

              <LaunchExperienceButton targetBeat="tunnel" label="Mode 3D" />
            </div>

            {/* Organization Ledger */}
            <dl
              style={staggerStyle(3)}
              className="hero-stagger mt-8 grid grid-cols-2 gap-4 border-t border-border-subtle pt-5 sm:grid-cols-4 sm:gap-6"
            >
              <div className="min-w-0">
                <dt className="text-xs font-medium tracking-[0.04em] text-ink-muted uppercase">
                  Divisi Kompetitif
                </dt>
                <dd className="mt-1 font-heading text-2xl font-bold tabular-nums text-ink-primary">
                  {stats.activeCompetitveDivisions} + Academy
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-medium tracking-[0.04em] text-ink-muted uppercase">
                  Pemain Terdaftar
                </dt>
                <dd className="mt-1 font-heading text-2xl font-bold tabular-nums text-ink-primary">
                  {stats.totalRegisteredPlayers} Pemain
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-medium tracking-[0.04em] text-ink-muted uppercase">
                  Koleksi Trofi
                </dt>
                <dd className="mt-1 font-heading text-2xl font-bold tabular-nums text-accent-ink">
                  {stats.totalTrophies} Gelar
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-medium tracking-[0.04em] text-ink-muted uppercase">
                  Arsip Tanding
                </dt>
                <dd className="mt-1 font-heading text-2xl font-bold tabular-nums text-ink-primary">
                  {stats.totalDocumentedMatches} Laga ({stats.totalDocumentedWins}W)
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Container>
    </section>
  );
}
