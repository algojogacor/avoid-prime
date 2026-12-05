import type { DivisionId } from './organization';

export type SquadTier = 'main' | 'substitute';

export type PlayerRole = 'ST' | 'WF' | 'CM' | 'CB' | 'GK';

export type LeadershipRole = 'captain' | 'vice_captain';

export type CharacterId =
  | '1001'
  | '1002'
  | '1003'
  | '1004'
  | '1005'
  | '1006'
  | '1007'
  | '1009'
  | '1010'
  | '1012'
  | '1013';

export type CharacterKey =
  | 'rafael'
  | 'steffie'
  | 'ford'
  | 'maxim'
  | 'kelly'
  | 'homer'
  | 'andrew'
  | 'orion'
  | 'hayato'
  | 'shirou'
  | 'tatsuya';

export type CharacterMappingStatus = 'confirmed' | 'role_default';

export interface CharacterAsset {
  readonly id: CharacterId;
  readonly key: CharacterKey;
  readonly name: string;
  readonly inGamePosition: PlayerRole;
  readonly portraitSrc: string;
  readonly portraitWidth: 450;
  readonly portraitHeight: 450;
  readonly faceIconSrc: string;
  readonly faceIconWidth: 100;
  readonly faceIconHeight: 100;
  readonly portraitAlt: string;
}

export interface Player {
  readonly id: string;
  readonly divisionId: DivisionId;
  readonly displayName: string;
  // Verbatim in-game Unicode IGN; never normalize separators or casing.
  readonly ign: string;
  readonly squadTier: SquadTier;
  readonly roles: readonly [PlayerRole, ...PlayerRole[]];
  // Leadership authority is independent of Main or Substitute squad assignment.
  readonly leadershipRole: LeadershipRole | null;
  readonly characterKey: CharacterKey;
  readonly characterStatus: CharacterMappingStatus;
  readonly bio: string | null;
  readonly stats: null;
}

export interface PlayerWithCharacter extends Player {
  readonly character: CharacterAsset;
}

export interface RosterSummary {
  readonly totalPlayers: number;
  readonly mainCount: number;
  readonly substituteCount: number;
  readonly captainCount: number;
  readonly viceCaptainCount: number;
  readonly roleCounts: Readonly<Record<PlayerRole, number>>;
}

export interface RosterFilterState {
  readonly tier: 'all' | SquadTier;
  readonly role: 'all' | PlayerRole;
}
