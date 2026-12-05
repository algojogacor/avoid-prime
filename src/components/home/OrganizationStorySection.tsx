import Link from 'next/link';
import type { OrganizationProfile, TimelineEvent } from '@/types/organization';
import { Container } from '@/components/ui/Container';

export interface OrganizationStorySectionProps {
  readonly organization: OrganizationProfile;
  readonly timeline: readonly TimelineEvent[];
}

export function OrganizationStorySection({
  organization,
  timeline,
}: OrganizationStorySectionProps): React.JSX.Element {
  return (
    <section
      id="about"
      aria-labelledby="about-org-heading"
      className="border-t border-border-subtle bg-bg-canvas py-12 lg:py-16"
    >
      <Container size="wide">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2
              id="about-org-heading"
              className="font-display text-2xl font-bold tracking-[-0.015em] text-ink-primary uppercase sm:text-3xl"
            >
              Dari Second Wave ke Ekosistem Kota
            </h2>

            <div className="mt-4 space-y-4 text-base leading-relaxed text-ink-secondary">
              {organization.aboutSummary.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-6 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5">
              <p className="font-heading text-xs font-bold tracking-[0.08em] text-accent-ink uppercase">
                Prinsip Komunitas
              </p>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                {organization.communityManifesto.map((line, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent-primary"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/community"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface-subtle px-4 font-heading text-sm font-semibold tracking-[0.04em] text-ink-primary uppercase no-underline transition-[background-color] duration-[var(--dur-micro)] hover:bg-bg-elevated"
                >
                  Profil Manajemen &amp; Partner
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-heading text-sm font-bold tracking-[0.08em] text-ink-muted uppercase">
              Rekam Jejak Resmi (Sep – Des 2026)
            </h3>

            <ol className="mt-4 divide-y divide-border-subtle rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card">
              {timeline.map((event) => (
                <li
                  key={event.id}
                  className="flex flex-col gap-2 p-5 sm:flex-row sm:items-start sm:gap-5"
                >
                  <div className="shrink-0 sm:w-44">
                    <span className="inline-block font-heading text-sm font-bold tracking-[0.04em] text-accent-ink tabular-nums">
                      {event.dateDisplay}
                    </span>
                    <span className="mt-1 block text-xs font-medium tracking-[0.04em] text-ink-muted uppercase">
                      {event.category === 'tournament'
                        ? 'Prestasi Turnamen'
                        : event.category === 'founding'
                          ? 'Fondasi Skuad'
                          : 'Agenda Organisasi'}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-display text-lg font-bold text-ink-primary">
                      {event.title}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                      {event.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
