import type { DivisionId } from '@/types/organization';
import type {
  MatchArchiveSummary,
  MatchFilterState,
  MatchRecord,
  OpponentMatchStats,
} from '@/types/records';
import type {
  CharacterKey,
  Player,
  PlayerRole,
  PlayerWithCharacter,
  RosterFilterState,
  RosterSummary,
} from '@/types/roster';
import { ACHIEVEMENTS } from './achievements';
import { CHARACTER_CATALOG } from './characters';
import { ALL_MATCHES, MATCHES_BY_DIVISION } from './matches';
import { ALL_PLAYERS, PLAYERS_BY_DIVISION } from './roster';

export const ROLE_ORDER: readonly PlayerRole[] = ['ST', 'WF', 'CM', 'CB', 'GK'] as const;

export const ROLE_FULL_NAMES: Readonly<Record<PlayerRole, string>> = {
  ST: 'ST · Striker',
  WF: 'WF · Wing Forward',
  CM: 'CM · Central Midfielder',
  CB: 'CB · Center Back',
  GK: 'GK · Goalkeeper',
};

export function formatRoleFullName(role: PlayerRole): string {
  return ROLE_FULL_NAMES[role] ?? role;
}

export function formatSquadTierLabel(
  tier: 'main' | 'substitute',
  divisionId?: DivisionId
): string {
  if (divisionId === 'prime') {
    return tier === 'main' ? 'Skuad Inti' : 'Rotasi Aktif';
  }
  if (divisionId === 'impact') {
    return tier === 'main' ? 'Core Rotation' : 'Multi-Role';
  }
  return tier === 'main' ? 'Roster Utama' : 'Roster Sub';
}

export function formatLeadershipLabel(
  input: Pick<Player, 'leadershipRole'> | Player['leadershipRole']
): string | null {
  const role =
    input && typeof input === 'object' ? input.leadershipRole : input;
  if (role === 'captain') {
    return 'Captain';
  }
  if (role === 'vice_captain') {
    return 'Vice-Captain';
  }
  return null;
}

export function getLeadershipLabel(player: Pick<Player, 'leadershipRole'>): string | null {
  return formatLeadershipLabel(player.leadershipRole);
}

export function getCharacterAsset(key: CharacterKey) {
  return CHARACTER_CATALOG[key];
}

export function getPlayersByDivision(divisionId: DivisionId): readonly Player[] {
  return PLAYERS_BY_DIVISION[divisionId] ?? [];
}

export function getPlayersWithCharacters(
  players: readonly Player[] = ALL_PLAYERS
): readonly PlayerWithCharacter[] {
  return players.map((player) => ({
    ...player,
    character: getCharacterAsset(player.characterKey),
  }));
}

export function getRosterSummary(players: readonly Player[]): RosterSummary {
  const roleCounts: Record<PlayerRole, number> = {
    ST: 0,
    WF: 0,
    CM: 0,
    CB: 0,
    GK: 0,
  };

  let mainCount = 0;
  let substituteCount = 0;
  let captainCount = 0;
  let viceCaptainCount = 0;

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
  filters: RosterFilterState
): readonly PlayerWithCharacter[] {
  return players.filter((player) => {
    if (filters.tier !== 'all' && player.squadTier !== filters.tier) {
      return false;
    }
    if (filters.role !== 'all' && !player.roles.includes(filters.role)) {
      return false;
    }
    return true;
  });
}

export function formatPlayerRoles(roles: readonly PlayerRole[]): string {
  if (roles.length === 5) {
    return 'All-Role';
  }
  return roles.join(' / ');
}

export function getOpponentStats(record: MatchRecord): OpponentMatchStats {
  let wins = 0;
  let draws = 0;
  let losses = 0;
  for (const result of record.results) {
    if (result === 'W') {
      wins += 1;
    } else if (result === 'D') {
      draws += 1;
    } else {
      losses += 1;
    }
  }
  return {
    played: record.results.length,
    wins,
    draws,
    losses,
    undefeated: losses === 0 && draws === 0,
  };
}

export const computeOpponentStats = getOpponentStats;

export function getMatchArchiveSummary(
  records: readonly MatchRecord[] = ALL_MATCHES,
  qualifierLabel = 'Sesuai Arsip Tercatat'
): MatchArchiveSummary {
  let totalMatches = 0;
  let wins = 0;
  let draws = 0;
  let losses = 0;

  for (const record of records) {
    const stats = getOpponentStats(record);
    totalMatches += stats.played;
    wins += stats.wins;
    draws += stats.draws;
    losses += stats.losses;
  }

  return {
    totalOpponents: records.length,
    totalMatches,
    wins,
    draws,
    losses,
    winRatePercent: totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0,
    qualifierLabel,
    isCompleteLifetimeRecord: false,
  };
}

export function getMatchesByDivision(divisionId: DivisionId): readonly MatchRecord[] {
  return MATCHES_BY_DIVISION[divisionId] ?? [];
}

export function getAchievementsByDivision(divisionId: DivisionId) {
  return ACHIEVEMENTS.filter((item) => item.divisionId === divisionId);
}

export function filterAndSortMatches(
  records: readonly MatchRecord[],
  filters: MatchFilterState
): readonly MatchRecord[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const indexed = records
    .map((record, archiveIndex) => ({
      record,
      archiveIndex,
      stats: getOpponentStats(record),
    }))
    .filter(({ record, stats }) => {
      if (normalizedQuery && !record.opponent.toLowerCase().includes(normalizedQuery)) {
        return false;
      }

      if (filters.outcomeFilter === 'undefeated') {
        return stats.losses === 0 && stats.draws === 0;
      }
      if (filters.outcomeFilter === 'has_loss') {
        return stats.losses > 0;
      }
      if (filters.outcomeFilter === 'has_draw') {
        return stats.draws > 0;
      }
      if (filters.outcomeFilter === 'multi_match') {
        return stats.played > 1;
      }

      return true;
    });

  if (filters.sortBy === 'matches_desc') {
    indexed.sort((a, b) => {
      if (b.stats.played !== a.stats.played) {
        return b.stats.played - a.stats.played;
      }
      return a.archiveIndex - b.archiveIndex;
    });
  } else if (filters.sortBy === 'name_asc') {
    indexed.sort((a, b) => a.record.opponent.localeCompare(b.record.opponent));
  }

  return indexed.map((entry) => entry.record);
}

export function getOrganizationHubSummary() {
  const primeArchive = getMatchArchiveSummary(MATCHES_BY_DIVISION.prime);
  const allArchive = getMatchArchiveSummary(ALL_MATCHES);
  return {
    activeCompetitveDivisions: 3,
    totalEcosystemBranches: 4,
    totalRegisteredPlayers: ALL_PLAYERS.length,
    totalTrophies: ACHIEVEMENTS.length,
    primeWinRatePercent: primeArchive.winRatePercent,
    totalDocumentedMatches: allArchive.totalMatches,
    totalDocumentedWins: allArchive.wins,
  };
}
