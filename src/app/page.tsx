import { ACHIEVEMENTS, LATEST_ACHIEVEMENT } from '@/data/achievements';
import { DIVISIONS } from '@/data/divisions';
import {
  ORGANIZATION_PROFILE,
  ORGANIZATION_TIMELINE,
} from '@/data/organization';
import {
  getOrganizationHubSummary,
  getPlayersWithCharacters,
} from '@/data/selectors';
import { TOURNAMENT_LIVE_STATE, TOURNAMENT_OVERVIEW } from '@/data/tournament';
import { getSiteUrl } from '@/lib/site-url';
import { HubHeroSection } from '@/components/home/HubHeroSection';
import { HubQuickNavSection } from '@/components/home/HubQuickNavSection';
import { OrganizationStorySection } from '@/components/home/OrganizationStorySection';
import { StructuredData } from '@/components/seo/StructuredData';

export default function HomePage(): React.JSX.Element {
  const hubStats = getOrganizationHubSummary();
  const allPlayersWithCharacters = getPlayersWithCharacters();

  return (
    <>
      <StructuredData
        organization={ORGANIZATION_PROFILE}
        divisions={DIVISIONS}
        players={allPlayersWithCharacters}
        achievements={ACHIEVEMENTS}
        tournament={TOURNAMENT_OVERVIEW}
        siteUrl={getSiteUrl()}
      />

      <HubHeroSection
        organization={ORGANIZATION_PROFILE}
        latestAchievement={LATEST_ACHIEVEMENT}
        tournamentLive={TOURNAMENT_LIVE_STATE}
        stats={hubStats}
      />

      <HubQuickNavSection
        divisions={DIVISIONS}
        tournament={TOURNAMENT_OVERVIEW}
        tournamentLive={TOURNAMENT_LIVE_STATE}
      />

      <OrganizationStorySection
        organization={ORGANIZATION_PROFILE}
        timeline={ORGANIZATION_TIMELINE}
      />
    </>
  );
}
