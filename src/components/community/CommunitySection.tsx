import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { OrganizationProfile } from '@/types/organization';
import type { PlayerWithCharacter, RosterSummary } from '@/types/roster';

export interface CommunitySectionProps {
  readonly organization: OrganizationProfile;
  readonly rosterSummary: RosterSummary;
  readonly leadership: readonly PlayerWithCharacter[];
}

export function CommunitySection({
  organization,
  rosterSummary,
  leadership,
}: CommunitySectionProps) {
  return (
    <section
      id="community"
      aria-labelledby="community-heading"
      className="border-t border-border-subtle bg-bg-elevated py-14 md:py-18 lg:py-24"
    >
      <Container size="narrow">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-8">
            <SectionHeading
              id="community-heading"
              title="Komunitas & Nilai Tim"
            />

            <p
              lang="en"
              className="mt-6 max-w-[26ch] font-display text-[clamp(1.5rem,2.2vw+0.8rem,2.25rem)] font-semibold leading-[1.15] tracking-[-0.015em] text-ink-primary"
            >
              &ldquo;{organization.brandMessage}&rdquo;
            </p>

            <div className="mt-6 max-w-[62ch] space-y-4 text-base leading-[1.6] text-ink-secondary">
              {organization.communityManifesto.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="min-w-0 space-y-6 lg:col-span-4">
            <div>
              <h3 className="font-heading text-[clamp(1.25rem,1.2vw+0.9rem,1.625rem)] font-bold leading-[1.2] tracking-[0.01em] text-ink-primary">
                Prinsip Skuad
              </h3>

              <ol className="mt-4 divide-y divide-border-subtle border-y border-border-subtle">
                <li className="py-4">
                  <p className="font-heading text-lg font-bold text-ink-primary">
                    1. Kompetitif di Turnamen
                  </p>
                  <p className="mt-1 text-sm leading-[1.55] text-ink-secondary">
                    Disiplin posisi, evaluasi pertandingan, dan persiapan
                    turnamen di {organization.game} bersama{' '}
                    {leadership.length} pemimpin skuad.
                  </p>
                </li>
                <li className="py-4">
                  <p className="font-heading text-lg font-bold text-ink-primary">
                    2. Kesetaraan Satu Rumah
                  </p>
                  <p className="mt-1 text-sm leading-[1.55] text-ink-secondary">
                    Seluruh {rosterSummary.totalPlayers} pemain (
                    {rosterSummary.mainCount} Main Squad dan{' '}
                    {rosterSummary.substituteCount} Substitute Squad) berlatih
                    dan bertumbuh setara.
                  </p>
                </li>
              </ol>
            </div>

            <div className="rounded-[var(--radius-sm)] border border-border-strong bg-surface-card p-5">
              <h3 className="font-heading text-base font-bold tracking-[0.02em] text-ink-primary">
                Status Kanal Publik
              </h3>
              <p className="mt-2 text-sm leading-[1.6] text-ink-secondary">
                {organization.channelStatusNote}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
