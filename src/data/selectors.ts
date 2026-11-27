import { CHARACTERS } from '@/data/characters';
import { ROSTER } from '@/data/roster';
import type {
  MatchArchiveSummary,
  MatchFilterState,
  MatchRecord,
  OpponentMatchStats,
} from '@/types/records';
import type {
  Player,
  PlayerRole,
  PlayerWithCharacter,
  RosterFilterState,
  RosterSummary,
} from '@/types/roster';

export const DOCUMENTED_RECORD_QUALIFIER =
  'Berdasarkan catatan yang terdokumentasi saat ini';

function getLeadershipSortRank(role: Player['leadershipRole']): number {
  if (role === 'captain') {
    return 0;
  }
  if (role === 'vice_captain') {
    return 1;
  }
  return 2;
}

function getSquadTierSortRank(tier: Player['squadTier']): number {
  return tier === 'main' ? 0 : 1;
}

export function getResolvedRoster(): readonly PlayerWithCharacter[] {
  return ROSTER.map((player) => ({
    ...player,
    character: CHARACTERS[player.characterKey],
  }));
}

// Always returns Captain first, then Vice Captains (Main before Substitute).
export function getLeadershipTeam(
  players: readonly PlayerWithCharacter[]
): readonly PlayerWithCharacter[] {
  return players
    .filter((player) => player.leadershipRole !== null)
    .sort((a, b) => {
      const leadershipDiff =
        getLeadershipSortRank(a.leadershipRole) -
        getLeadershipSortRank(b.leadershipRole);
      if (leadershipDiff !== 0) {
        return leadershipDiff;
      }
      return (
        getSquadTierSortRank(a.squadTier) - getSquadTierSortRank(b.squadTier)
      );
    });
}

export function computeRosterSummary(
  players: readonly Player[]
): RosterSummary {
  let mainCount = 0;
  let substituteCount = 0;
  let captainCount = 0;
  let viceCaptainCount = 0;
  const roleCounts: Record<PlayerRole, number> = {
    ST: 0,
    WF: 0,
    CM: 0,
    CB: 0,
    GK: 0,
  };

  for (const player of players) {
    if (player.squadTier === 'main') {
      mainCount += 1;
    } else {
      substituteCount += 1;
    }

    if (player.leadershipRole === 'captain') {
      captainCount += 1;
    } else if (player.leadershipRole === 'vice_captain') {
      viceCaptainCount += 1;
    }

    for (const role of player.roles) {
      roleCounts[role] += 1;
    }
  }

  return {
    totalPlayers: players.length,
    mainCount,
    substituteCount,
    captainCount,
    viceCaptainCount,
    roleCounts,
  };
}

export function filterPlayers(
  players: readonly PlayerWithCharacter[],
  filter: RosterFilterState
): readonly PlayerWithCharacter[] {
  return players.filter((player) => {
    const matchesTier =
      filter.tier === 'all' || player.squadTier === filter.tier;
    const matchesRole =
      filter.role === 'all' || player.roles.includes(filter.role);
    return matchesTier && matchesRole;
  });
}

export function computeOpponentStats(record: MatchRecord): OpponentMatchStats {
  let wins = 0;
  let losses = 0;

  for (const outcome of record.results) {
    if (outcome === 'W') {
      wins += 1;
    } else {
      losses += 1;
    }
  }

  return {
    played: record.results.length,
    wins,
    losses,
    undefeated: losses === 0,
  };
}

export function computeMatchSummary(
  records: readonly MatchRecord[]
): MatchArchiveSummary {
  let wins = 0;
  let losses = 0;

  for (const record of records) {
    const stats = computeOpponentStats(record);
    wins += stats.wins;
    losses += stats.losses;
  }

  const totalMatches = wins + losses;
  const winRatePercent =
    totalMatches > 0 ? Math.round((wins / totalMatches) * 1000) / 10 : 0;

  return {
    totalOpponents: records.length,
    totalMatches,
    wins,
    losses,
    winRatePercent,
    qualifierLabel: DOCUMENTED_RECORD_QUALIFIER,
    isCompleteLifetimeRecord: false,
  };
}

export function filterAndSortMatches(
  records: readonly MatchRecord[],
  filter: MatchFilterState
): readonly MatchRecord[] {
  const normalizedQuery = filter.query.trim().toLocaleLowerCase('id-ID');

  const filtered = records.filter((record) => {
    if (
      normalizedQuery.length > 0 &&
      !record.opponent.toLocaleLowerCase('id-ID').includes(normalizedQuery)
    ) {
      return false;
    }

    const stats = computeOpponentStats(record);

    switch (filter.outcomeFilter) {
      case 'undefeated':
        return stats.undefeated;
      case 'has_loss':
        return stats.losses > 0;
      case 'multi_match':
        return stats.played > 1;
      case 'all':
      default:
        return true;
    }
  });

  if (filter.sortBy === 'matches_desc') {
    return filtered.sort((a, b) => b.results.length - a.results.length);
  }

  if (filter.sortBy === 'name_asc') {
    return filtered.sort((a, b) =>
      a.opponent.localeCompare(b.opponent, 'id', { sensitivity: 'base' })
    );
  }

  return filtered;
}

export function formatLeadershipLabel(
  role: Player['leadershipRole']
): string | null {
  if (role === 'captain') {
    return 'Kapten Tim';
  }
  if (role === 'vice_captain') {
    return 'Wakil Kapten';
  }
  return null;
}

export function formatSquadTierLabel(tier: Player['squadTier']): string {
  return tier === 'main' ? 'Main Squad' : 'Substitute Squad';
}

export function formatRoleFullName(role: PlayerRole): string {
  switch (role) {
    case 'ST':
      return 'Striker (ST)';
    case 'WF':
      return 'Wing Forward (WF)';
    case 'CM':
      return 'Central Midfielder (CM)';
    case 'CB':
      return 'Center Back (CB)';
    case 'GK':
      return 'Goalkeeper (GK)';
  }
}
