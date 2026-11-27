export type AchievementPlacement = 1 | 2;

export interface AchievementDocumentation {
  readonly url: string;
  readonly label: string;
}

export interface Achievement {
  readonly id: string;
  readonly eventName: string;
  readonly category: 'tournament';
  readonly placement: AchievementPlacement;
  readonly placementLabelId: string;
  readonly placementLabelEn: string;
  readonly date: string | null;
  readonly score: string | null;
  readonly opponentInFinal: string | null;
  readonly documentation: AchievementDocumentation | null;
  readonly availabilityNote: string;
}

export type MatchOutcome = 'W' | 'L';

export interface MatchRecord {
  readonly id: string;
  readonly opponent: string;
  // Chronological sequence of documented outcomes against this opponent.
  readonly results: readonly [MatchOutcome, ...MatchOutcome[]];
  readonly dates: readonly (string | null)[] | null;
  readonly scores: readonly (string | null)[] | null;
  readonly notes: string | null;
}

export interface OpponentMatchStats {
  readonly played: number;
  readonly wins: number;
  readonly losses: number;
  readonly undefeated: boolean;
}

export interface MatchArchiveSummary {
  readonly totalOpponents: number;
  readonly totalMatches: number;
  readonly wins: number;
  readonly losses: number;
  readonly winRatePercent: number;
  // Mandatory archival qualifier; never present the count as a complete lifetime record.
  readonly qualifierLabel: string;
  readonly isCompleteLifetimeRecord: false;
}

export type MatchOutcomeFilter =
  | 'all'
  | 'undefeated'
  | 'has_loss'
  | 'multi_match';

export type MatchSortOption = 'archive' | 'matches_desc' | 'name_asc';

export interface MatchFilterState {
  readonly query: string;
  readonly outcomeFilter: MatchOutcomeFilter;
  readonly sortBy: MatchSortOption;
}
