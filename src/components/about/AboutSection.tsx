import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/components/ui/cn';
import { SafePlayerImage } from '@/components/roster/SafePlayerImage';
import {
  formatLeadershipLabel,
  formatSquadTierLabel,
} from '@/data/selectors';
import type { OrganizationProfile, TimelineEvent } from '@/types/organization';
import type { PlayerWithCharacter } from '@/types/roster';

export interface AboutSectionProps {
  readonly organization: OrganizationProfile;
  readonly leadership: readonly PlayerWithCharacter[];
  readonly timeline: readonly TimelineEvent[];
}

export function AboutSection({
  organization,
  leadership,
  timeline,
}: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-border-subtle bg-bg-canvas py-14 md:py-20 lg:pt-28 lg:pb-22"
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-5">
            <SectionHeading
              id="about-heading"
              title="Tentang AVOID Prime"
            />

            <div className="mt-6 max-w-[52ch] space-y-4 text-base leading-[1.6] text-ink-secondary">
              {organization.aboutSummary.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5">
              <p className="text-sm font-medium text-ink-muted">
                Motto Resmi Tim
              </p>
              <p
                lang="en"
                className="mt-1.5 font-display text-xl font-bold tracking-[-0.01em] text-ink-primary"
              >
                &ldquo;{organization.motto}&rdquo;
              </p>
            </div>
          </div>

          <div className="min-w-0 space-y-10 lg:col-span-7">
            <div>
              <h3 className="font-heading text-[clamp(1.25rem,1.2vw+0.9rem,1.625rem)] font-bold leading-[1.2] tracking-[0.01em] text-ink-primary">
                Kepemimpinan Tim
              </h3>

              <ul
                role="list"
                className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4"
              >
                {leadership.map((leader) => {
                  const isCaptain = leader.leadershipRole === 'captain';
                  const leadershipLabel = formatLeadershipLabel(
                    leader.leadershipRole
                  );
                  const tierLabel = formatSquadTierLabel(leader.squadTier);

                  return (
                    <li
                      key={leader.id}
                      className={cn(
                        'min-w-0 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-4',
                        isCaptain && 'border-t-2 border-t-accent-primary'
                      )}
                    >
                      <div className="flex items-center gap-3.5 md:flex-col md:items-start md:gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[var(--radius-xs)] border border-border-subtle bg-surface-subtle">
                          <SafePlayerImage
                            key={leader.character.faceIconSrc}
                            src={leader.character.faceIconSrc}
                            alt={`${leader.displayName} (${leader.character.name})`}
                            width={56}
                            height={56}
                            sizes="56px"
                            fallbackRoleCode={leader.roles[0]}
                            className="h-full w-full object-cover object-bottom"
                            fallbackClassName="text-base"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          {leadershipLabel ? (
                            <StatusBadge
                              variant={isCaptain ? 'accent' : 'neutral'}
                            >
                              {leadershipLabel}
                            </StatusBadge>
                          ) : null}

                          <p className="mt-2 font-heading text-lg font-bold leading-tight text-ink-primary">
                            {leader.displayName}
                          </p>
                          <p className="mt-0.5 break-words font-sans text-sm tracking-[0.01em] text-ink-secondary">
                            {leader.ign}
                          </p>
                          <p className="mt-1.5 text-sm font-medium text-ink-muted">
                            {tierLabel} · {leader.roles.join(' / ')}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-3 max-w-[65ch] text-sm leading-[1.5] text-ink-muted">
                Peran kapten dan wakil kapten berdiri independen dari pembagian
                Main Squad maupun Substitute Squad untuk menjaga koordinasi di
                seluruh lini.
              </p>
            </div>

            <div>
              <h3 className="font-heading text-[clamp(1.25rem,1.2vw+0.9rem,1.625rem)] font-bold leading-[1.2] tracking-[0.01em] text-ink-primary">
                Jejak Perjalanan
              </h3>

              <ol className="relative mt-5 space-y-6 border-l border-border-subtle pl-6">
                {timeline.map((event) => (
                  <li key={event.id} className="relative min-w-0">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute -left-[28.5px] top-1.5 h-2 w-2',
                        event.isDateVerified
                          ? 'bg-accent-primary'
                          : 'border border-border-strong bg-bg-canvas'
                      )}
                    />
                    <p
                      className={cn(
                        'text-sm font-medium tabular-nums',
                        event.isDateVerified
                          ? 'text-accent-ink'
                          : 'text-ink-muted'
                      )}
                    >
                      {event.isDateVerified
                        ? event.dateDisplay
                        : 'Tanggal pelaksanaan belum terdokumentasi'}
                    </p>
                    <h4 className="mt-1 font-heading text-lg font-bold leading-snug text-ink-primary">
                      {event.title}
                    </h4>
                    <p className="mt-1 max-w-[62ch] text-base leading-[1.6] text-ink-secondary">
                      {event.description}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
