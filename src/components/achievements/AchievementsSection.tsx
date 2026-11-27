import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/components/ui/cn';
import type { Achievement } from '@/types/records';

export interface AchievementsSectionProps {
  readonly achievements: readonly Achievement[];
}

export function AchievementsSection({
  achievements,
}: AchievementsSectionProps) {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="relative border-t border-border-subtle bg-bg-canvas py-16 md:py-24 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Image
          src="/assets/backgrounds/bg-settlement.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-[0.28]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, color-mix(in srgb, var(--bg-canvas) 78%, transparent) 0%, var(--bg-canvas) 85%)',
          }}
        />
      </div>

      <Container className="relative z-[3]">
        <SectionHeading
          id="achievements-heading"
          title="Prestasi Turnamen"
          description="Catatan podium turnamen resmi yang telah diraih AVOID Prime di Flash Peak."
        />

        {achievements.length === 0 ? (
          <div className="mt-8 rounded-[var(--radius-sm)] border border-border-strong bg-surface-card p-8 text-base text-ink-secondary">
            Belum ada catatan prestasi turnamen yang dipublikasikan.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 md:gap-6 lg:gap-8">
            {achievements.map((achievement) => {
              const isFirst = achievement.placement === 1;
              const placementNumeral = String(achievement.placement).padStart(
                2,
                '0'
              );

              return (
                <article
                  key={achievement.id}
                  className={cn(
                    'flex min-w-0 flex-col justify-between rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-6 sm:p-8',
                    isFirst
                      ? 'border-t-2 border-t-accent-primary'
                      : 'border-t-2 border-t-status-silver'
                  )}
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <span
                        className={cn(
                          'font-display text-[clamp(2.25rem,3.8vw+0.75rem,3.75rem)] font-bold leading-none tracking-[-0.02em] tabular-nums',
                          isFirst ? 'text-accent-primary' : 'text-status-silver'
                        )}
                      >
                        #{placementNumeral}
                      </span>

                      <StatusBadge
                        variant={isFirst ? 'accent' : 'neutral'}
                        className={
                          !isFirst
                            ? 'border-border-strong text-status-silver'
                            : undefined
                        }
                      >
                        {achievement.placementLabelId} /{' '}
                        {achievement.placementLabelEn}
                      </StatusBadge>
                    </div>

                    <h3 className="mt-6 font-display text-2xl font-bold leading-tight tracking-[-0.015em] text-ink-primary sm:text-[2rem]">
                      {achievement.eventName}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-ink-muted">
                      Kategori: Turnamen Kompetitif Flash Peak
                    </p>
                  </div>

                  <div className="mt-6">
                    <dl className="space-y-3 border-t border-border-subtle pt-5 text-sm">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <dt className="font-medium text-ink-muted">Tanggal</dt>
                        <dd className="tabular-nums text-ink-secondary">
                          {achievement.date ?? 'Belum terdokumentasi'}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <dt className="font-medium text-ink-muted">
                          Skor Final
                        </dt>
                        <dd className="tabular-nums text-ink-secondary">
                          {achievement.score ?? 'Belum terdokumentasi'}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <dt className="font-medium text-ink-muted">
                          Arsip Bukti
                        </dt>
                        <dd className="text-ink-secondary">
                          {achievement.documentation
                            ? achievement.documentation.label
                            : 'Belum tersedia'}
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-5 border-t border-border-subtle pt-4 text-sm leading-[1.5] text-ink-muted">
                      {achievement.availabilityNote}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
