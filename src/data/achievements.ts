import type { Achievement } from '@/types/records';

export const ACHIEVEMENTS: readonly Achievement[] = [
  {
    id: 'infinity-s1',
    eventName: 'Infinity S1',
    category: 'tournament',
    placement: 1,
    placementLabelId: 'Juara 1',
    placementLabelEn: '1st Place',
    date: null,
    score: null,
    opponentInFinal: null,
    documentation: null,
    availabilityNote:
      'Tanggal pelaksanaan, skor final, lawan di partai puncak, dan dokumentasi visual belum tersedia pada arsip publik saat ini.',
  },
  {
    id: 'oneliga-s1',
    eventName: 'OneLiga S1',
    category: 'tournament',
    placement: 2,
    placementLabelId: 'Juara 2',
    placementLabelEn: 'Runner-Up',
    date: null,
    score: null,
    opponentInFinal: null,
    documentation: null,
    availabilityNote:
      'Tanggal pelaksanaan, skor final, lawan di partai puncak, dan dokumentasi visual belum tersedia pada arsip publik saat ini.',
  },
] as const;
