import type { DivisionId } from '@/types/organization';
import type { Achievement } from '@/types/records';

export const LATEST_ACHIEVEMENT: Achievement = {
  id: 'infinity-league-s2',
  divisionId: 'prime',
  eventName: 'Infinity League S2',
  category: 'tournament',
  placement: 1,
  placementLabelId: 'Juara 1',
  placementLabelEn: '1st Place · Back-to-Back Champion',
  date: '04-12-2026',
  score: '2-0 (6-3, 5-4)',
  opponentInFinal: 'Luminous',
  details: 'Menang telak 2-0 di Grand Final atas Luminous (Juara 3: XII Domonion).',
  documentation: null,
  availabilityNote:
    'Skor Grand Final dan klasemen podium dikonfirmasi langsung dari arsip resmi AVOID Prime.',
};

export const ACHIEVEMENTS: readonly Achievement[] = [
  LATEST_ACHIEVEMENT,
  {
    id: 'infinity-league-s1',
    divisionId: 'prime',
    eventName: 'Infinity League S1',
    category: 'tournament',
    placement: 1,
    placementLabelId: 'Juara 1',
    placementLabelEn: '1st Place',
    date: '15-11-2026',
    score: null,
    opponentInFinal: null,
    details: 'Gelar juara pertama AVOID Prime sejak kebangkitan Second Wave.',
    documentation: {
      url: 'https://www.youtube.com/live/iJU3chHb8KE?si=Q7u6xHzds8SjoNoL',
      label: 'Dokumentasi Pertandingan (Leozeo Gaming)',
    },
    availabilityNote:
      'Skor agregat per game tidak tercatat lengkap dalam arsip; tautan livestream tersedia di atas.',
  },
  {
    id: 'oneliga-s1',
    divisionId: 'prime',
    eventName: 'OneLiga S1',
    category: 'tournament',
    placement: 2,
    placementLabelId: 'Juara 2',
    placementLabelEn: '2nd Place',
    date: '19-10-2026',
    score: null,
    opponentInFinal: null,
    details: 'Finis sebagai runner-up pada turnamen perdana skuad pasca Second Wave.',
    documentation: null,
    availabilityNote:
      'Skor final terperinci dan tautan VOD belum terdokumentasi di arsip.',
  },
];

export const ACHIEVEMENTS_BY_DIVISION: Readonly<Record<DivisionId, readonly Achievement[]>> = {
  prime: ACHIEVEMENTS.filter((item) => item.divisionId === 'prime'),
  impact: [],
  nova: [],
  academy: [],
};
