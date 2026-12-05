import type { DivisionProfile } from '@/types/divisions';
import type { OrganizationProfile } from '@/types/organization';
import type { Achievement } from '@/types/records';
import type { PlayerWithCharacter } from '@/types/roster';
import type { TournamentOverview } from '@/types/tournament';

export interface StructuredDataProps {
  readonly organization: OrganizationProfile;
  readonly divisions: readonly DivisionProfile[];
  readonly players: readonly PlayerWithCharacter[];
  readonly achievements: readonly Achievement[];
  readonly tournament: TournamentOverview;
  readonly siteUrl: string;
}

export function StructuredData({
  organization,
  divisions,
  players,
  achievements,
  tournament,
  siteUrl,
}: StructuredDataProps): React.JSX.Element {
  const baseUrl = siteUrl.replace(/\/+$/, '');
  const orgId = `${baseUrl}/#organization`;
  const websiteId = `${baseUrl}/#website`;

  const payload = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: `${baseUrl}/`,
        name: `${organization.name} Hub`,
        inLanguage: 'id',
        publisher: { '@id': orgId },
      },
      {
        '@type': ['SportsOrganization', 'Organization'],
        '@id': orgId,
        name: organization.name,
        url: `${baseUrl}/`,
        sport: organization.game,
        foundingDate: organization.establishedIso,
        slogan: organization.motto,
        logo: `${baseUrl}${organization.logoFallbackPng}`,
        sameAs: [organization.discordUrl],
        subOrganization: divisions
          .filter((d) => d.id !== 'academy')
          .map((division) => ({
            '@type': 'SportsTeam',
            name: division.name,
            sport: organization.game,
            slogan: division.tagline,
          })),
        award: achievements.map(
          (item) => `${item.placementLabelId} ${item.eventName}`
        ),
        member: players.slice(0, 12).map((player) => ({
          '@type': 'Person',
          name: player.displayName,
          alternateName: player.ign,
          jobTitle: `${player.divisionId.toUpperCase()} (${player.roles.join('/')})`,
        })),
      },
      {
        '@type': 'SportsEvent',
        name: tournament.title,
        description: tournament.subtitle,
        url: `${baseUrl}/tournament`,
        sport: tournament.game,
        eventStatus: 'https://schema.org/EventScheduled',
        organizer: { '@id': orgId },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(payload).replace(/</g, '\\u003c'),
      }}
    />
  );
}
