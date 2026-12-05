import type { DivisionId } from '@/types/organization';
import type { CharacterKey } from '@/types/roster';

export type ExperienceMode = 'standard' | 'full';
export type ExperienceState = 'selecting' | ExperienceMode;

export type MatchdayBeatId =
  | 'tunnel'
  | 'squad'
  | 'honours'
  | 'archive'
  | 'community';

export type ExperienceBeatId = MatchdayBeatId;

export type Playable3DDivisionId = Extract<DivisionId, 'prime' | 'impact' | 'nova'>;

export interface ExperienceCameraPose {
  readonly position: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  readonly fov: number;
}

export interface MatchdayBeat {
  readonly id: MatchdayBeatId;
  readonly index: number;
  readonly keyHint: string;
  readonly shortLabel: string;
  readonly standardSectionHref: string;
  readonly kicker: string;
  readonly title: string;
  readonly subtitle: string;
  readonly camera: ExperienceCameraPose;
}

export type ExperienceBeat = MatchdayBeat;

export interface Character3DSpec {
  readonly key: CharacterKey;
  readonly id: string;
  readonly modelSrc: string;
  readonly animationName: string;
  readonly idleDurationSec: number;
  readonly lineupPosition: readonly [number, number, number];
  readonly lineupRotationY: number;
  readonly roleSlotLabel: string;
}

export interface AudioTrackSpec {
  readonly id: string;
  readonly label: string;
  readonly src: string;
  readonly loop: boolean;
}

export const AUDIO_TRACKS: Readonly<Record<'lobby' | 'match' | 'stinger', AudioTrackSpec>> = {
  lobby: {
    id: 'lobby',
    label: 'Flash Peak Lobby Theme',
    src: '/assets/audio/lobby-theme.mp3',
    loop: true,
  },
  match: {
    id: 'match',
    label: 'Flash Peak Matchday Theme',
    src: '/assets/audio/match-theme.mp3',
    loop: true,
  },
  stinger: {
    id: 'stinger',
    label: 'Flash Peak Victory Fanfare',
    src: '/assets/audio/goal-stinger.mp3',
    loop: false,
  },
} as const;

export const MATCHDAY_BEATS: readonly MatchdayBeat[] = [
  {
    id: 'tunnel',
    index: 0,
    keyHint: '1',
    shortLabel: 'Arrival',
    standardSectionHref: '/',
    kicker: '01 · Tunnel Masuk AVOID CITY',
    title: 'We Avoid Limits, We Peak Together.',
    subtitle:
      'Portal stadion 3D AVOID CITY: naungi divisi Prime, Impact, Nova, Turnamen S1, dan jalur seleksi Academy.',
    camera: {
      position: [0, 2.05, 6.4],
      target: [0, 1.05, -0.2],
      fov: 46,
    },
  },
  {
    id: 'squad',
    index: 1,
    keyHint: '2',
    shortLabel: 'Divisi 3D',
    standardSectionHref: '/divisions',
    kicker: '02 · Lineup 3D Lintas Divisi',
    title: 'Formasi Aktif Prime · Impact · Nova',
    subtitle:
      'Pilih divisi di HUD dan klik karakter 3D di lapangan untuk memverifikasi IGN Unicode, role, serta inspeksi model 360°.',
    camera: {
      position: [0, 2.45, 9.6],
      target: [0, 1.05, 0.1],
      fov: 44,
    },
  },
  {
    id: 'honours',
    index: 2,
    keyHint: '3',
    shortLabel: 'Prestasi',
    standardSectionHref: '/divisions',
    kicker: '03 · Lemari Trofi & Prestasi',
    title: 'Back-to-Back Juara 1 Infinity League',
    subtitle:
      'Plakat resmi Infinity League S2 (Juara 1, 2-0 vs Luminous), Infinity League S1 (Juara 1), dan OneLiga S1 (Juara 2).',
    camera: {
      position: [4.6, 2.05, 3.3],
      target: [11.6, 1.85, -3.6],
      fov: 42,
    },
  },
  {
    id: 'archive',
    index: 3,
    keyHint: '4',
    shortLabel: 'Turnamen & Rekor',
    standardSectionHref: '/tournament',
    kicker: '04 · Papan Rekor & Turnamen S1',
    title: '25 Laga Arsip & Turnamen 24 Tim',
    subtitle:
      'Rekor resmi AVOID Prime & Impact serta status live AVOID CITY Tournament Season 1 berhadiah Rp 300.000.',
    camera: {
      position: [0, 3.3, -1.6],
      target: [0, 3.4, -12.2],
      fov: 45,
    },
  },
  {
    id: 'community',
    index: 4,
    keyHint: '5',
    shortLabel: 'Akademi & Hub',
    standardSectionHref: '/academy',
    kicker: '05 · Rekrutmen & Komunitas',
    title: 'Academy 5v5 · Manajemen · Discord',
    subtitle:
      'Seleksi rutin setiap Sabtu jam 19.30 WIB, manajemen organisasi, serta tautan resmi komunitas AVOID CITY.',
    camera: {
      position: [-3.8, 1.65, 9.2],
      target: [-0.6, 1.15, 0.2],
      fov: 48,
    },
  },
] as const;

export const EXPERIENCE_BEATS = MATCHDAY_BEATS;

export const CHARACTER_3D_ORDER: readonly CharacterKey[] = [
  'ford',
  'rafael',
  'andrew',
  'orion',
  'homer',
  'kelly',
  'steffie',
  'maxim',
  'hayato',
  'shirou',
  'tatsuya',
] as const;

export const DIVISION_PITCH_OFFSETS: readonly (readonly [number, number, number])[] = [
  [0, 0, -0.35],
  [-1.75, 0, 0.35],
  [1.75, 0, 0.35],
  [-3.25, 0, 1.35],
  [3.25, 0, 1.35],
  [-4.45, 0, -0.65],
  [4.45, 0, -0.65],
  [-2.5, 0, -2.0],
  [2.5, 0, -2.0],
] as const;

export const DIVISION_3D_LINEUPS: Readonly<
  Record<
    Playable3DDivisionId,
    readonly {
      readonly key: CharacterKey;
      readonly position: readonly [number, number, number];
      readonly rotationY: number;
    }[]
  >
> = {
  prime: [
    { key: 'ford', position: [0, 0, -0.35], rotationY: 0 },
    { key: 'rafael', position: [-1.75, 0, 0.35], rotationY: 0.14 },
    { key: 'andrew', position: [1.75, 0, 0.35], rotationY: -0.14 },
    { key: 'orion', position: [-3.25, 0, 1.35], rotationY: 0.22 },
    { key: 'homer', position: [3.25, 0, 1.35], rotationY: -0.22 },
    { key: 'kelly', position: [-4.45, 0, -0.65], rotationY: 0.3 },
    { key: 'steffie', position: [4.45, 0, -0.65], rotationY: -0.3 },
    { key: 'maxim', position: [-0.92, 0, -2.15], rotationY: 0.06 },
  ],
  impact: [
    { key: 'ford', position: [0, 0, -0.35], rotationY: 0 },
    { key: 'hayato', position: [-1.75, 0, 0.35], rotationY: 0.14 },
    { key: 'andrew', position: [1.75, 0, 0.35], rotationY: -0.14 },
    { key: 'homer', position: [-3.25, 0, 1.35], rotationY: 0.22 },
    { key: 'tatsuya', position: [3.25, 0, 1.35], rotationY: -0.22 },
    { key: 'steffie', position: [-4.45, 0, -0.65], rotationY: 0.3 },
    { key: 'maxim', position: [-0.92, 0, -2.15], rotationY: 0.06 },
  ],
  nova: [
    { key: 'tatsuya', position: [0, 0, -0.35], rotationY: 0 },
    { key: 'orion', position: [-1.75, 0, 0.35], rotationY: 0.14 },
    { key: 'ford', position: [1.75, 0, 0.35], rotationY: -0.14 },
    { key: 'andrew', position: [-3.25, 0, 1.35], rotationY: 0.22 },
    { key: 'maxim', position: [-0.92, 0, -2.15], rotationY: 0.06 },
    { key: 'shirou', position: [3.25, 0, 1.35], rotationY: -0.22 },
    { key: 'kelly', position: [-4.45, 0, -0.65], rotationY: 0.3 },
    { key: 'steffie', position: [4.45, 0, -0.65], rotationY: -0.3 },
  ],
};

export const CHARACTER_3D_SPECS: Readonly<Record<CharacterKey, Character3DSpec>> = {
  ford: {
    key: 'ford',
    id: '1009',
    modelSrc: '/assets/3d/characters/ford.glb',
    animationName: 'MAX_PRV_004_MAL_Ford_idle',
    idleDurationSec: 4,
    lineupPosition: [0, 0, -0.35],
    lineupRotationY: 0,
    roleSlotLabel: 'CB · Bek Tengah',
  },
  rafael: {
    key: 'rafael',
    id: '1007',
    modelSrc: '/assets/3d/characters/rafael.glb',
    animationName: 'MAX_PRV_008_MAL_Rafael_idle',
    idleDurationSec: 8,
    lineupPosition: [-1.75, 0, 0.35],
    lineupRotationY: 0.14,
    roleSlotLabel: 'ST · Penyerang',
  },
  andrew: {
    key: 'andrew',
    id: '1003',
    modelSrc: '/assets/3d/characters/andrew.glb',
    animationName: 'MAX_PRV_004_MAL_Andrew_idle',
    idleDurationSec: 4,
    lineupPosition: [1.75, 0, 0.35],
    lineupRotationY: -0.14,
    roleSlotLabel: 'CB · Bek Tengah',
  },
  orion: {
    key: 'orion',
    id: '1001',
    modelSrc: '/assets/3d/characters/orion.glb',
    animationName: 'MAX_PRV_001_MAL_Orion_idle',
    idleDurationSec: 4,
    lineupPosition: [-3.25, 0, 1.35],
    lineupRotationY: 0.22,
    roleSlotLabel: 'ST · Finishing',
  },
  homer: {
    key: 'homer',
    id: '1010',
    modelSrc: '/assets/3d/characters/homer.glb',
    animationName: 'MAX_PRV_004_MAL_Homer_idle',
    idleDurationSec: 4,
    lineupPosition: [3.25, 0, 1.35],
    lineupRotationY: -0.22,
    roleSlotLabel: 'CM · Playmaker',
  },
  kelly: {
    key: 'kelly',
    id: '1004',
    modelSrc: '/assets/3d/characters/kelly.glb',
    animationName: 'MAX_PRV_001_MAL_Kelly_idle',
    idleDurationSec: 8,
    lineupPosition: [-4.45, 0, -0.65],
    lineupRotationY: 0.3,
    roleSlotLabel: 'WF · Penyerang Sayap',
  },
  steffie: {
    key: 'steffie',
    id: '1012',
    modelSrc: '/assets/3d/characters/steffie.glb',
    animationName: 'MAX_PRV_001_MAL_Steffie_idle',
    idleDurationSec: 8,
    lineupPosition: [4.45, 0, -0.65],
    lineupRotationY: -0.3,
    roleSlotLabel: 'CB · Pertahanan',
  },
  maxim: {
    key: 'maxim',
    id: '1005',
    modelSrc: '/assets/3d/characters/maxim.glb',
    animationName: 'Lobby_FP_Common_Idle_008',
    idleDurationSec: 8,
    lineupPosition: [0, 0, -2.2],
    lineupRotationY: 0,
    roleSlotLabel: 'GK · Penjaga Gawang',
  },
  hayato: {
    key: 'hayato',
    id: '1002',
    modelSrc: '/assets/3d/characters/hayato.glb',
    animationName: 'MAX_PRV_001_MAL_Hayato_idle',
    idleDurationSec: 8,
    lineupPosition: [-1.75, 0, 0.35],
    lineupRotationY: 0.14,
    roleSlotLabel: 'CM · Gelandang',
  },
  shirou: {
    key: 'shirou',
    id: '1006',
    modelSrc: '/assets/3d/characters/shirou.glb',
    animationName: 'MAX_PRV_001_MAL_Shirou_idle',
    idleDurationSec: 8,
    lineupPosition: [3.25, 0, 1.35],
    lineupRotationY: -0.22,
    roleSlotLabel: 'ST · Penyerang',
  },
  tatsuya: {
    key: 'tatsuya',
    id: '1013',
    modelSrc: '/assets/3d/characters/tatsuya.glb',
    animationName: 'MAX_PRV_001_MAL_Tasuya_idle',
    idleDurationSec: 8,
    lineupPosition: [0, 0, -0.35],
    lineupRotationY: 0,
    roleSlotLabel: 'WF · Sayap Cepat',
  },
};

export const WORLD_3D_ASSETS = {
  footballGlb: '/assets/3d/props/football.glb',
  pantaiGrass: '/assets/3d/env/pantai-grass.webp',
  pantaiFloor: '/assets/3d/env/pantai-floor.webp',
  marrakechCourt: '/assets/3d/env/marrakech-court.webp',
  marrakechMural: '/assets/3d/env/marrakech-mural.webp',
  vfxGlow: '/assets/3d/vfx/vfx-glow.webp',
  vfxGoalRing: '/assets/3d/vfx/vfx-goal-ring.webp',
  bgDugout: '/assets/backgrounds/bg-dugout.webp',
  skyboxFaces: [
    '/assets/3d/env/skybox-1.webp',
    '/assets/3d/env/skybox-2.webp',
    '/assets/3d/env/skybox-3.webp',
    '/assets/3d/env/skybox-4.webp',
    '/assets/3d/env/skybox-5.webp',
    '/assets/3d/env/skybox-6.webp',
  ] as const,
} as const;
