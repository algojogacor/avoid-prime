import type { DivisionProfile } from '@/types/divisions';
import type { DivisionId } from '@/types/organization';

export const DIVISIONS = [
  {
    id: 'prime',
    name: 'AVOID Prime',
    shortName: 'PRIME',
    tierLabel: 'Flagship Division',
    statusLabel: 'Back-to-Back Champion · Aktif',
    tagline: 'One Team, One Dream.',
    summary:
      'Skuad utama dan ujung tombak kompetitif AVOID CITY di turnamen komunitas Flash Peak Indonesia. Berdiri sebagai kebangkitan Second Wave sejak 28 September 2026.',
    playstyleNotes: [
      'Struktur pertahanan berlapis yang disiplin (LemonZ, BENNED, Now\'l, Vhezto) menopang transisi cepat.',
      'Kreativitas lini tengah (Ciboyy) dan variasi penyelesaian akhir multi-penyerang (ERENN, ßiapis, Bunny).',
      'Teruji dalam seri BO3 final kompetitif dengan 3 trofi resmi termasuk Juara 1 Infinity League S2 (04-12-2026).',
    ],
    captainIgn: 'AVO丨LemonZ〆',
    captainLabel: 'Captain AVOID Prime & Manager 1',
    establishedDisplay: '28 September 2026',
    crestSrc: '/assets/brand/avoid-prime-logo.webp',
    rosterNote:
      'Seluruh 9 pemain merupakan roster aktif terbaru AVOID Prime dengan pemetaan karakter Flash Peak utama.',
    archiveNote:
      'Mencakup 15 lawan terdokumentasi di arsip AVOID Prime (termasuk final Infinity League S2 vs Luminous).',
  },
  {
    id: 'impact',
    name: 'AVOID Impact',
    shortName: 'IMPACT',
    tierLabel: 'Competitive Division',
    statusLabel: 'Undefeated Archive · Aktif',
    tagline: 'Fleksibilitas Multi-Role & Tekanan Intens.',
    summary:
      'Divisi kompetitif kedua AVOID CITY yang mengandalkan pemain serba bisa lintas posisi serta pertahanan solid pada laga scrim dan sparring kompetitif.',
    playstyleNotes: [
      'Dipimpin oleh kapten All-Role (YTH;MARJUT⚘) yang mampu mengisi segala sektor lapangan sesuai kebutuhan.',
      'Fleksibilitas rotasi tinggi antara lini belakang dan penyerang sayap (Xinsiky⚘, SAM⚘., IQBAL⚘, Zinsikyy⚘).',
      'Rekor tanding bersih melawan lawan-lawan sparring utama termasuk Maverick, Aura E-Sport, YGC, dan Evrosheim.',
    ],
    captainIgn: 'YTH;MARJUT⚘',
    captainLabel: 'Captain AVOID Impact (All-Role)',
    establishedDisplay: null,
    crestSrc: '/assets/brand/avoid-city-logo.webp',
    rosterNote:
      'Ikon karakter Flash Peak pada kartu AVOID Impact merupakan perwakilan role posisi karena karakter spesifik per pemain bersifat fleksibel.',
    archiveNote:
      'Rekor match terdokumentasi saat ini mencatat kemenangan bersih atas Maverick (2-0), Aura E-Sport (1-0), YGC (2-0), dan Evrosheim (1-0).',
  },
  {
    id: 'nova',
    name: 'AVOID Nova',
    shortName: 'NOVA',
    tierLabel: 'Development & Rising Division',
    statusLabel: 'Structured 5 Inti + 3 Sub',
    tagline: 'Regenerasi Cepat & Chemistry Terstruktur.',
    summary:
      'Divisi pengembang talenta muda AVOID CITY dengan pembagian komposisi 5 pemain inti dan 3 cadangan yang siap naik tingkat menuju panggung utama.',
    playstyleNotes: [
      'Formasi 5 Inti terstruktur dari ST hingga GK untuk membangun sinkronisasi posisi yang konsisten.',
      'Didukung 3 pemain sub (NIMBANG, lone•wolf, Nicolerossi) untuk variasi serangan sayap dan kedalaman rotasi.',
      'Menjadi jembatan kompetitif bagi talenta promosi dari jalur Avoid City Academy.',
    ],
    captainIgn: 'AVO丨Fluxion',
    captainLabel: 'Captain AVOID Nova (WF)',
    establishedDisplay: null,
    crestSrc: '/assets/brand/avoid-city-logo.webp',
    rosterNote:
      'Ikon karakter Flash Peak pada AVOID Nova dipetakan sebagai perwakilan role posisi masing-masing pemain.',
    archiveNote:
      'Arsip tanding resmi untuk skuad AVOID Nova terbaru sedang dihimpun seiring agenda scrim dan turnamen berjalan.',
  },
  {
    id: 'academy',
    name: 'AVOID Academy',
    shortName: 'ACADEMY',
    tierLabel: 'Talent Pipeline & Tryout',
    statusLabel: 'Seleksi Setiap Sabtu 19.30 WIB',
    tagline: 'Train Hard. Play Peak. Become Legend.',
    summary:
      'Jalur pembinaan dan seleksi resmi AVOID CITY berformat 5v5 acak yang dinilai langsung oleh admin untuk menyaring calon pemain ke Prime, Impact, maupun Nova.',
    playstyleNotes: [
      'Format tanding 5v5 dengan pembagian tim acak untuk menilai mekanik individu, visi bermain, dan komunikasi.',
      'Syarat minimal terbuka: Rating 7.2+, Rank World Class 25+, dan minimal 100 Match Ranked.',
      'Kandidat lolos bergabung dengan marga resmi AVO丨NAME dan diarahkan sesuai evaluasi posisi.',
    ],
    captainIgn: "AVO丨Now'l〆",
    captainLabel: 'Admin Seleksi & Evaluasi Academy',
    establishedDisplay: null,
    crestSrc: '/assets/brand/avoid-city-logo.webp',
    rosterNote:
      'Academy tidak memiliki roster statis; peserta rotasi dinilai tiap akhir pekan sebelum dipromosikan ke divisi.',
    archiveNote:
      'Lihat halaman Akademi untuk detail syarat, tata cara mendaftar grup seleksi, dan alur promosi pemain.',
  },
] as const satisfies readonly DivisionProfile[];

export const DIVISION_BY_ID: Readonly<Record<DivisionId, DivisionProfile>> = {
  prime: DIVISIONS[0],
  impact: DIVISIONS[1],
  nova: DIVISIONS[2],
  academy: DIVISIONS[3],
};
