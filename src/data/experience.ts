import type { CharacterKey } from '@/types/roster';

export type ExperienceMode = 'standard' | 'full';
export type ExperienceState = 'selecting' | ExperienceMode;

export type ExperienceBeatId =
  | 'arrival'
  | 'origin'
  | 'squad'
  | 'honours'
  | 'matches'
  | 'community';

export interface ExperienceBeatConfig {
  readonly id: ExperienceBeatId;
  readonly label: string;
  readonly shortLabel: string;
  readonly sectionId: string;
  readonly keyHint: string;
}

export interface Character3DAssetSpec {
  readonly key: CharacterKey;
  readonly modelSrc: string;
  readonly sizeKB: number;
  readonly idleClipName: string;
  readonly idleDurationSec: number;
  /** Position on the 7-character matchday lineup arc in world meters */
  readonly lineupPosition: readonly [number, number, number];
  /** Y rotation in radians so each character faces slightly toward the stadium center */
  readonly lineupRotationY: number;
  /** True for the 3 leadership characters loaded first in the initial Arrival scene */
  readonly priorityLoad: boolean;
}

export interface AudioTrackSpec {
  readonly id: 'lobby' | 'match' | 'stinger';
  readonly label: string;
  readonly eventName: string;
  readonly src: string;
  readonly loop: boolean;
}

export const EXPERIENCE_BEATS: readonly ExperienceBeatConfig[] = [
  {
    id: 'arrival',
    label: 'Beranda 3D',
    shortLabel: 'Arena',
    sectionId: 'home',
    keyHint: '1',
  },
  {
    id: 'origin',
    label: 'Tentang & Sejarah',
    shortLabel: 'Tentang',
    sectionId: 'about',
    keyHint: '2',
  },
  {
    id: 'squad',
    label: 'Skuad 3D (11)',
    shortLabel: 'Skuad',
    sectionId: 'squad',
    keyHint: '3',
  },
  {
    id: 'honours',
    label: 'Ruang Prestasi',
    shortLabel: 'Prestasi',
    sectionId: 'achievements',
    keyHint: '4',
  },
  {
    id: 'matches',
    label: 'Arsip Laga',
    shortLabel: 'Laga',
    sectionId: 'matches',
    keyHint: '5',
  },
  {
    id: 'community',
    label: 'Dugout & Komunitas',
    shortLabel: 'Komunitas',
    sectionId: 'community',
    keyHint: '6',
  },
] as const;

export const CHARACTER_3D_SPECS: Readonly<
  Record<CharacterKey, Character3DAssetSpec>
> = {
  ford: {
    key: 'ford',
    modelSrc: '/assets/3d/characters/ford.glb',
    sizeKB: 834.9,
    idleClipName: 'MAX_PRV_004_MAL_Ford_idle',
    idleDurationSec: 4.0,
    lineupPosition: [0, 0, -0.35],
    lineupRotationY: 0,
    priorityLoad: true,
  },
  rafael: {
    key: 'rafael',
    modelSrc: '/assets/3d/characters/rafael.glb',
    sizeKB: 733.4,
    idleClipName: 'MAX_PRV_008_MAL_Rafael_idle',
    idleDurationSec: 8.0,
    lineupPosition: [-1.45, 0, -0.1],
    lineupRotationY: 0.14,
    priorityLoad: true,
  },
  andrew: {
    key: 'andrew',
    modelSrc: '/assets/3d/characters/andrew.glb',
    sizeKB: 958.5,
    idleClipName: 'MAX_PRV_004_MAL_Andrew_idle',
    idleDurationSec: 4.0,
    lineupPosition: [1.45, 0, -0.1],
    lineupRotationY: -0.14,
    priorityLoad: true,
  },
  steffie: {
    key: 'steffie',
    modelSrc: '/assets/3d/characters/steffie.glb',
    sizeKB: 951.3,
    idleClipName: 'MAX_PRV_001_MAL_Steffie_idle',
    idleDurationSec: 8.0,
    lineupPosition: [-2.85, 0, 0.35],
    lineupRotationY: 0.28,
    priorityLoad: false,
  },
  maxim: {
    key: 'maxim',
    modelSrc: '/assets/3d/characters/maxim.glb',
    sizeKB: 1092.5,
    idleClipName: 'Lobby_FP_Common_Idle_008',
    idleDurationSec: 8.0,
    lineupPosition: [2.85, 0, 0.35],
    lineupRotationY: -0.28,
    priorityLoad: false,
  },
  kelly: {
    key: 'kelly',
    modelSrc: '/assets/3d/characters/kelly.glb',
    sizeKB: 877.5,
    idleClipName: 'MAX_PRV_001_MAL_Kelly_idle',
    idleDurationSec: 8.0,
    lineupPosition: [-4.2, 0, 0.95],
    lineupRotationY: 0.42,
    priorityLoad: false,
  },
  homer: {
    key: 'homer',
    modelSrc: '/assets/3d/characters/homer.glb',
    sizeKB: 914.4,
    idleClipName: 'MAX_PRV_004_MAL_Homer_idle',
    idleDurationSec: 4.0,
    lineupPosition: [4.2, 0, 0.95],
    lineupRotationY: -0.42,
    priorityLoad: false,
  },
};

export const CHARACTER_3D_ORDER: readonly CharacterKey[] = [
  'ford',
  'rafael',
  'andrew',
  'steffie',
  'maxim',
  'kelly',
  'homer',
] as const;

export const WORLD_3D_ASSETS = {
  footballGlb: '/assets/3d/props/football.glb',
  pantaiGrass: '/assets/3d/env/pantai-grass.webp',
  pantaiFloor: '/assets/3d/env/pantai-floor.webp',
  marrakechCourt: '/assets/3d/env/marrakech-court.webp',
  marrakechMural: '/assets/3d/env/marrakech-mural.webp',
  vfxGlow: '/assets/3d/vfx/vfx-glow.webp',
  vfxGoalRing: '/assets/3d/vfx/vfx-goal-ring.webp',
  bgLobby: '/assets/backgrounds/bg-lobby.webp',
  bgDugout: '/assets/backgrounds/bg-dugout.webp',
  bgMatchLoading: '/assets/backgrounds/bg-match-loading.webp',
  bgRankPodium: '/assets/backgrounds/bg-rank-podium.webp',
  bgLoginTunnel: '/assets/backgrounds/bg-login-tunnel.webp',
  skyboxFaces: [
    '/assets/3d/env/skybox-1.webp',
    '/assets/3d/env/skybox-2.webp',
    '/assets/3d/env/skybox-3.webp',
    '/assets/3d/env/skybox-4.webp',
    '/assets/3d/env/skybox-5.webp',
    '/assets/3d/env/skybox-6.webp',
  ],
} as const;

export const AUDIO_TRACKS: Readonly<Record<AudioTrackSpec['id'], AudioTrackSpec>> = {
  lobby: {
    id: 'lobby',
    label: 'Flash Peak Lobby Theme',
    eventName: 'Play_Music_Lobby',
    src: '/assets/audio/lobby-theme.mp3',
    loop: true,
  },
  match: {
    id: 'match',
    label: 'Flash Peak Matchday Theme',
    eventName: 'Play_Music_Match_Regular',
    src: '/assets/audio/match-theme.mp3',
    loop: true,
  },
  stinger: {
    id: 'stinger',
    label: 'Goal Triumph Stinger',
    eventName: 'Play_SFX_Cutscene_Ingame_Goal',
    src: '/assets/audio/goal-stinger.mp3',
    loop: false,
  },
};
