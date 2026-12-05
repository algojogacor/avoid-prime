export interface TournamentPrizeTier {
  readonly placement: string;
  readonly amountIdr: string;
  readonly sharePercent: string;
}

export interface TournamentScheduleStage {
  readonly id: string;
  readonly stageLabel: string;
  readonly dateDisplay: string;
  readonly timeDisplay: string;
  readonly formatLabel: string;
  readonly status: 'active' | 'upcoming' | 'live';
  readonly description: string;
}

export interface TournamentRuleGroup {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly points: readonly string[];
}

export interface TournamentTeamEntry {
  readonly slot: number;
  readonly teamName: string;
  readonly shortName: string | null;
  readonly captainIgn: string;
  readonly paymentStatus: 'paid' | 'pending';
  readonly paymentLabel: string;
  readonly rosterStatus: 'verified' | 'pending';
  readonly rosterCount: number | null;
  readonly rosterLabel: string;
  readonly logoSrc: string | null;
}

export interface BracketMatch {
  readonly id: string;
  readonly side: 'left' | 'right';
  readonly teamA: string;
  readonly teamB: string;
  readonly score: string;
  readonly winner: string;
}

export interface MiniGroupStanding {
  readonly position: number;
  readonly teamName: string;
  readonly played: number;
  readonly won: number;
  readonly drawn: number;
  readonly lost: number;
  readonly goalsFor: number;
  readonly goalsAgainst: number;
  readonly goalDifference: number;
  readonly points: number;
}

export interface MiniGroupMatch {
  readonly id: string;
  readonly teamA: string;
  readonly teamB: string;
  readonly score: string;
}

export interface MiniGroupState {
  readonly name: string;
  readonly standings: readonly MiniGroupStanding[];
  readonly matches: readonly MiniGroupMatch[];
}

export interface KnockoutFinalMatch {
  readonly stage: string;
  readonly teamA: string;
  readonly teamB: string;
  readonly seriesScore: string;
  readonly winner: string;
}

export interface TournamentPlayerStat {
  readonly ign: string;
  readonly teamName: string;
  readonly played: number;
  readonly goals: number;
  readonly assists: number;
  readonly defenses: number;
  readonly saves: number;
}

export interface TournamentLiveState {
  readonly phaseLabel: string;
  readonly closeRegistrationLabel: string;
  readonly filledSlots: number;
  readonly totalSlots: number;
  readonly teams: readonly TournamentTeamEntry[];
  readonly bracketRound24: readonly BracketMatch[];
  readonly bracketRound12: readonly BracketMatch[];
  readonly groupX: MiniGroupState;
  readonly groupY: MiniGroupState;
  readonly knockoutFinals: readonly KnockoutFinalMatch[];
  readonly playerStats: readonly TournamentPlayerStat[];
}

export interface TournamentOverview {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly game: string;
  readonly logoSrc: string;
  readonly posterSrc: string;
  readonly posterAlt: string;
  readonly entryFeeIdr: string;
  readonly totalPrizepoolIdr: string;
  readonly prizes: readonly TournamentPrizeTier[];
  readonly maxTeams: number;
  readonly rosterQuotaLabel: string;
  readonly registrationCtaUrl: string;
  readonly registrationCtaLabel: string;
  readonly participantGroupNote: string;
  readonly roomCardSheetUrl: string;
  readonly schedule: readonly TournamentScheduleStage[];
  readonly ruleGroups: readonly TournamentRuleGroup[];
}
