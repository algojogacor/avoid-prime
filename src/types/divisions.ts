import type { DivisionId } from './organization';

export interface DivisionProfile {
  readonly id: DivisionId;
  readonly name: string;
  readonly shortName: string;
  readonly tierLabel: string;
  readonly statusLabel: string;
  readonly tagline: string;
  readonly summary: string;
  readonly playstyleNotes: readonly string[];
  readonly captainIgn: string;
  readonly captainLabel: string;
  readonly establishedDisplay: string | null;
  readonly crestSrc: string;
  readonly rosterNote: string;
  readonly archiveNote: string;
}
