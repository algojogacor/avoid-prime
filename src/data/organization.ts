import type {
  AudioTrack,
  OrganizationProfile,
  TimelineEvent,
} from '@/types/organization';

export const AMBIENT_AUDIO: AudioTrack = {
  id: 'flash-peak-lobby-theme',
  title: 'Flash Peak Lobby Theme (Opt-In)',
  sourceAttribution: 'Audio tema resmi in-game Flash Peak — hanya diputar atas izin pengunjung',
  srcWebm: '/assets/audio/lobby-theme.mp3',
  srcMp3: '/assets/audio/lobby-theme.mp3',
  durationSeconds: 72,
  optInOnly: true,
};

export const ORGANIZATION_PROFILE: OrganizationProfile = {
  name: 'AVOID CITY',
  parentOrganization: 'AVOID CITY ESPORTS',
  waveIdentity: 'Ekosistem Resmi Flash Peak Indonesia',
  waveClarification:
    'Portal terintegrasi AVOID CITY yang menaungi divisi AVOID Prime (Flagship), AVOID Impact, AVOID Nova, jalur rekrutmen Academy, serta Turnamen Resmi AVOID City Season 1.',
  game: 'Flash Peak',
  establishedIso: '2026-09-28',
  establishedDisplay: '28 September 2026',
  brandMessage: 'Competitive team. Family-driven community.',
  motto: 'We Avoid Limits, We Peak Together.',
  primeMotto: 'One Team, One Dream.',
  logoSrc: '/assets/brand/avoid-city-logo.webp',
  logoFallbackPng: '/assets/brand/avoid-city-logo.png',
  logoAlt: 'Logo resmi organisasi AVOID CITY',
  primeLogoSrc: '/assets/brand/avoid-prime-logo.webp',
  primeLogoFallbackPng: '/assets/brand/avoid-prime-logo.png',
  tournamentLogoSrc: '/assets/brand/tournament-s1-logo.webp',
  heroBackdropSrc: '/assets/backgrounds/bg-lobby.webp',
  heroBackdropAlt: 'Latar stadion dan lobi kompetitif Flash Peak untuk AVOID CITY Hub',
  discordUrl: 'https://discord.gg/yTsNuUTvt',
  academyGroupUrl: 'https://chat.whatsapp.com/DdZ44O942j316RIEeFPP0j',
  tournamentAdminUrl: 'https://wa.me/6289505630895',
  roomCardSheetUrl:
    'https://docs.google.com/spreadsheets/d/1CRmWm8ordEx2MOtQwxG8TeJmx9Dv_5Cn43mGmeJBomA/edit?usp=sharing',
  aboutSummary: [
    'AVOID CITY adalah organisasi komunitas dan kompetitif Flash Peak yang berkembang dari kebangkitan AVOID Prime (established 28 September 2026) menjadi ekosistem multi-divisi terstruktur.',
    'Di bawah filosofi "We Avoid Limits, We Peak Together.", organisasi ini menghubungkan skuad kompetitif (Prime, Impact, Nova), jalur pembinaan Academy setiap Sabtu malam, dan penyelenggaraan turnamen komunitas terbuka.',
  ],
  communityManifesto: [
    'Competitive team. Family-driven community.',
    'Satu ekosistem terstruktur: pembinaan Academy, ekspansi divisi, dan penyelenggaraan turnamen terbuka yang transparan.',
    'Seluruh data roster, jadwal turnamen, serta rekor arsip ditulis jujur berdasarkan dokumentasi resmi organisasi tanpa klaim fiktif.',
  ],
  channelStatusNote:
    'Terhubung ke Discord komunitas, Grup Seleksi Academy, dan kontak resmi panitia Turnamen Season 1.',
  assetAttributionNote:
    'Aset karakter 2D, model 3D, dan audio Flash Peak bersumber dari aset resmi game Flash Peak; logo dan poster berasal dari arsip resmi AVOID CITY.',
  ambientAudio: AMBIENT_AUDIO,
};

export const ORGANIZATION = ORGANIZATION_PROFILE;

export const ORGANIZATION_TIMELINE: readonly TimelineEvent[] = [
  {
    id: 'prime-second-wave',
    dateIso: '2026-09-28',
    dateDisplay: '28 September 2026',
    isDateVerified: true,
    category: 'founding',
    divisionId: 'prime',
    title: 'Kebangkitan AVOID Prime (Second Wave)',
    description:
      'Fondasi kompetitif AVOID CITY resmi berdiri di scene Flash Peak dengan semangat "One Team, One Dream."',
  },
  {
    id: 'oneliga-s1',
    dateIso: '2026-10-19',
    dateDisplay: '19 Oktober 2026',
    isDateVerified: true,
    category: 'tournament',
    divisionId: 'prime',
    title: 'Juara 2 — OneLiga Season 1',
    description:
      'Podium kompetitif pertama AVOID Prime di turnamen resmi komunitas Flash Peak.',
  },
  {
    id: 'infinity-league-s1',
    dateIso: '2026-11-15',
    dateDisplay: '15 November 2026',
    isDateVerified: true,
    category: 'tournament',
    divisionId: 'prime',
    title: 'Juara 1 — Infinity League Season 1',
    description:
      'Gelar juara pertama yang mengukuhkan AVOID Prime sebagai kekuatan utama turnamen komunitas.',
  },
  {
    id: 'tournament-s1-open',
    dateIso: '2026-11-30',
    dateDisplay: '30 Nov – 15 Des 2026',
    isDateVerified: true,
    category: 'organization',
    title: 'Extended Reg — AVOID CITY Tournament S1',
    description:
      'AVOID CITY membuka turnamen komunitas 24 tim berhadiah total Rp 300.000 dengan sistem KO, Mini-Grup, dan Final BO3 Live.',
  },
  {
    id: 'infinity-league-s2',
    dateIso: '2026-12-04',
    dateDisplay: '4 Desember 2026',
    isDateVerified: true,
    category: 'tournament',
    divisionId: 'prime',
    title: 'Back-to-Back Juara 1 — Infinity League Season 2',
    description:
      'AVOID Prime menaklukkan Luminous 2-0 (6-3, 5-4) di Grand Final untuk mengamankan gelar back-to-back Infinity League.',
  },
];
