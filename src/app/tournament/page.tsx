import type { Metadata } from 'next';
import { TOURNAMENT_LIVE_STATE, TOURNAMENT_OVERVIEW } from '@/data/tournament';
import { TournamentHub } from '@/components/tournament/TournamentHub';

export const metadata: Metadata = {
  title: 'Turnamen Season 1',
  description:
    'AVOID CITY Tournament Season 1 (Flash Peak): kuota 24 tim, prizepool Rp 300.000, status slot live, jadwal bracket, Mini-Grup X & Y, serta Request UID Room Card.',
};

export default function TournamentPage(): React.JSX.Element {
  return (
    <TournamentHub
      overview={TOURNAMENT_OVERVIEW}
      live={TOURNAMENT_LIVE_STATE}
    />
  );
}
