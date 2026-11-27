import type { OrganizationProfile } from '@/types/organization';
import type { Achievement } from '@/types/records';
import type { PlayerWithCharacter } from '@/types/roster';
import {
  formatLeadershipLabel,
  formatSquadTierLabel,
} from '@/data/selectors';

export interface StructuredDataProps {
  readonly organization: OrganizationProfile;
  readonly players: readonly PlayerWithCharacter[];
  readonly achievements: readonly Achievement[];
  readonly siteUrl: string;
}

export function StructuredData({
  organization,
  players,
  achievements,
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
        name: organization.name,
        inLanguage: 'id',
        publisher: { '@id': orgId },
      },
      {
        '@type': ['SportsTeam', 'Organization'],
        '@id': orgId,
        name: organization.name,
        url: `${baseUrl}/`,
        sport: organization.game,
        foundingDate: organization.establishedIso,
        slogan: organization.brandMessage,
        parentOrganization: {
          '@type': 'Organization',
          name: organization.parentOrganization,
        },
        logo: `${baseUrl}${organization.logoFallbackPng}`,
        award: achievements.map(
          (item) => `${item.placementLabelId} ${item.eventName}`
        ),
        member: players.map((player) => {
          const leadership = formatLeadershipLabel(player.leadershipRole);
          const tier = formatSquadTierLabel(player.squadTier);
          const rolesText = player.roles.join('/');
          const jobTitle = leadership
            ? `${leadership}, ${tier} (${rolesText})`
            : `${tier} (${rolesText})`;

          return {
            '@type': 'Person',
            name: player.displayName,
            alternateName: player.ign,
            jobTitle,
          };
        }),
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
