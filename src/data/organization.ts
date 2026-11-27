import type { OrganizationProfile, TimelineEvent } from '@/types/organization';

export const ORGANIZATION: OrganizationProfile = {
  name: 'AVOID Prime',
  parentOrganization: 'Avoid City',
  waveIdentity: 'Second Wave',
  waveClarification:
    'Second Wave adalah penanda babak sejarah berdirinya AVOID Prime di bawah Avoid City, bukan penanda tingkatan atau lapis kedua.',
  game: 'Flash Peak',
  establishedIso: '2026-09-28',
  establishedDisplay: '28 September 2026',
  brandMessage: 'Competitive team. Family-driven community.',
  motto: 'One Team, One Dream.',
  logoSrc: '/assets/brand/avoid-prime-logo.webp',
  logoFallbackPng: '/assets/brand/avoid-prime-logo.png',
  logoAlt: 'Logo resmi AVOID Prime, divisi Flash Peak dari Avoid City',
  heroBackdropSrc: '/assets/backgrounds/bg-lobby.webp',
  heroBackdropAlt:
    'Latar lapangan jalanan Flash Peak sebagai panggung utama profil AVOID Prime',
  aboutSummary: [
    'AVOID Prime resmi berdiri pada 28 September 2026 sebagai divisi dari Avoid City yang berfokus pada kompetisi Flash Peak. Kami membangun skuad ini lewat latihan teratur, pembagian peran yang jelas, dan ruang diskusi terbuka bagi seluruh pemain.',
    'Identitas Second Wave menandai babak sejarah baru bagi AVOID Prime di bawah naungan Avoid City, bukan penanda tingkatan atau lapis kedua. Pemain Main Squad dan Substitute Squad berlatih dalam standar permainan dan koordinasi tim yang setara.',
  ],
  communityManifesto: [
    'Di AVOID Prime, target podium turnamen dan rasa kekeluargaan berjalan berdampingan. Sebelas pemain kami berlatih dalam satu ruang diskusi yang terbuka, saling mengoreksi posisi di lapangan, dan menjaga kekompakan saat menang maupun setelah evaluasi kekalahan.',
    'Kepemimpinan tim yang dipegang kapten dan dua wakil kapten menjaga komunikasi lintas Main Squad dan Substitute Squad tetap terhubung. Setiap rotasi pemain menyiapkan skuad menghadapi jadwal tanding dan turnamen Flash Peak berikutnya.',
  ],
  channelStatusNote:
    'Kanal media sosial publik, tautan komunitas eksternal, dan jadwal rekrutmen anggota baru belum dipublikasikan di situs ini. Pembaruan resmi akan dicantumkan di halaman ini setelah kanal terverifikasi tersedia.',
  assetAttributionNote:
    'Aset karakter dan latar lapangan merupakan properti intelektual Flash Peak, digunakan semata-mata sebagai profil tim komunitas non-komersial.',
  // Ambient audio was declined in art direction to keep the mobile header uncluttered and respect game IP.
  ambientAudio: null,
};

export const TIMELINE_EVENTS: readonly TimelineEvent[] = [
  {
    id: 'founding-2026',
    dateIso: '2026-09-28',
    dateDisplay: '28 September 2026',
    isDateVerified: true,
    category: 'founding',
    title: 'Berdirinya AVOID Prime',
    description:
      'AVOID Prime resmi dibentuk di bawah Avoid City sebagai divisi Second Wave untuk bersaing di kompetisi Flash Peak.',
  },
  {
    id: 'infinity-s1',
    dateIso: null,
    dateDisplay: 'Tanggal belum terdokumentasi',
    isDateVerified: false,
    category: 'tournament',
    title: 'Juara 1 Infinity S1',
    description:
      'AVOID Prime meraih peringkat pertama pada turnamen Infinity S1 di Flash Peak. Tanggal pelaksanaan dan skor final belum tercatat pada arsip saat ini.',
  },
  {
    id: 'oneliga-s1',
    dateIso: null,
    dateDisplay: 'Tanggal belum terdokumentasi',
    isDateVerified: false,
    category: 'tournament',
    title: 'Juara 2 OneLiga S1',
    description:
      'AVOID Prime finis sebagai Runner-Up pada turnamen OneLiga S1 di Flash Peak. Tanggal pelaksanaan dan skor final belum tercatat pada arsip saat ini.',
  },
] as const;
