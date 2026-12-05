import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DIVISION_BY_ID } from '@/data/divisions';
import {
  getAchievementsByDivision,
  getMatchArchiveSummary,
  getMatchesByDivision,
  getPlayersByDivision,
  getPlayersWithCharacters,
  getRosterSummary,
} from '@/data/selectors';
import type { DivisionId } from '@/types/organization';
import {
  DivisionsHub,
  type DivisionBundle,
} from '@/components/divisions/DivisionsHub';

export const metadata: Metadata = {
  title: 'Divisi & Roster',
  description:
    'Roster lengkap AVOID Prime, AVOID Impact, AVOID Nova, serta jalur seleksi Avoid City Academy lengkap dengan arsip tanding dan prestasi resmi.',
};

export default function DivisionsPage(): React.JSX.Element {
  const orderedIds: readonly DivisionId[] = ['prime', 'impact', 'nova', 'academy'];

  const buildBundle = (id: DivisionId): DivisionBundle => {
    const profile = DIVISION_BY_ID[id];
    const rawPlayers = getPlayersByDivision(id);
    const players = getPlayersWithCharacters(rawPlayers);
    const rosterSummary = getRosterSummary(rawPlayers);
    const achievements = getAchievementsByDivision(id);
    const matches = getMatchesByDivision(id);
    const matchSummary = getMatchArchiveSummary(matches);

    return {
      profile,
      players,
      rosterSummary,
      achievements,
      matches,
      matchSummary,
    };
  };

  const bundles: Record<DivisionId, DivisionBundle> = {
    prime: buildBundle('prime'),
    impact: buildBundle('impact'),
    nova: buildBundle('nova'),
    academy: buildBundle('academy'),
  };

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 py-12 text-ink-secondary">
          Memuat data divisi AVOID CITY...
        </div>
      }
    >
      <DivisionsHub bundles={bundles} orderedIds={orderedIds} />
    </Suspense>
  );
}
