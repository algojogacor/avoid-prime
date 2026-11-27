import { ACHIEVEMENTS } from '@/data/achievements';
import { MATCH_RECORDS } from '@/data/matches';
import { ORGANIZATION, TIMELINE_EVENTS } from '@/data/organization';
import {
  computeMatchSummary,
  computeRosterSummary,
  getLeadershipTeam,
  getResolvedRoster,
} from '@/data/selectors';
import { AboutSection } from '@/components/about/AboutSection';
import { AchievementsSection } from '@/components/achievements/AchievementsSection';
import { CommunitySection } from '@/components/community/CommunitySection';
import { HeroSection } from '@/components/layout/HeroSection';
import { MatchArchiveSection } from '@/components/matches/MatchArchiveSection';
import { SquadSection } from '@/components/roster/SquadSection';
import { StructuredData } from '@/components/seo/StructuredData';
import { getSiteUrl } from '@/lib/site-url';

const SITE_URL = getSiteUrl();

export default function HomePage(): React.JSX.Element {
  const players = getResolvedRoster();
  const leadership = getLeadershipTeam(players);
  const rosterSummary = computeRosterSummary(players);
  const matchSummary = computeMatchSummary(MATCH_RECORDS);

  return (
    <>
      <StructuredData
        organization={ORGANIZATION}
        players={players}
        achievements={ACHIEVEMENTS}
        siteUrl={SITE_URL}
      />
      <HeroSection
        organization={ORGANIZATION}
        rosterSummary={rosterSummary}
        achievementCount={ACHIEVEMENTS.length}
        matchSummary={matchSummary}
      />
      <AboutSection
        organization={ORGANIZATION}
        leadership={leadership}
        timeline={TIMELINE_EVENTS}
      />
      <SquadSection players={players} summary={rosterSummary} />
      <AchievementsSection achievements={ACHIEVEMENTS} />
      <MatchArchiveSection records={MATCH_RECORDS} summary={matchSummary} />
      <CommunitySection
        organization={ORGANIZATION}
        rosterSummary={rosterSummary}
        leadership={leadership}
      />
    </>
  );
}
