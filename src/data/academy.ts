import type { AcademyProfile } from '@/types/academy';

export const ACADEMY_PROFILE: AcademyProfile = {
  title: 'AVOID CITY ACADEMY',
  slogan: 'Train Hard. Play Peak. Become Legend.',
  summary:
    'Program seleksi dan pembinaan terstruktur AVOID CITY untuk menyaring pemain berpotensial menjadi bagian dari skuad resmi Prime, Impact, atau Nova.',
  scheduleDay: 'Setiap Hari Sabtu',
  scheduleTime: '19.30 WIB – Selesai',
  selectionFormat: '5v5 Tim Acak (Random Mix) dengan Pemantauan Langsung Admin & Kapten Divisi',
  clanTagFormat: 'AVO丨NAME',
  evaluatorNote:
    'Penilaian dilakukan langsung oleh jajaran admin seleksi serta kapten divisi berdasarkan pengambilan keputusan, rotasi posisi, kedisiplinan, dan komunikasi in-game.',
  inviteUrl: 'https://chat.whatsapp.com/DdZ44O942j316RIEeFPP0j',
  adminContactUrl: 'https://wa.me/6289505630895',
  posterSrc: '/assets/media/poster-recruitment.webp',
  posterAlt: 'Poster Open Recruitment resmi AVOID CITY Academy',
  requirements: [
    {
      id: 'req-rating',
      label: 'Minimal Rating',
      requirementValue: '7.2+',
      note: 'Menunjukkan konsistensi kontribusi individu dalam pertandingan kompetitif.',
    },
    {
      id: 'req-rank',
      label: 'Minimal Rank',
      requirementValue: 'World Class 25+',
      note: 'Memastikan pengalaman menghadapi tempo permainan tingkat lanjut.',
    },
    {
      id: 'req-matches',
      label: 'Jam Terbang Ranked',
      requirementValue: '100+ Match',
      note: 'Jumlah minimal pertandingan mode Ranked sebagai bukti jam terbang aktif.',
    },
    {
      id: 'req-tag',
      label: 'Identitas Marga',
      requirementValue: 'AVO丨NAME',
      note: 'Kandidat yang dinyatakan lolos seleksi siap mengenakan identitas clan resmi AVOID.',
    },
  ],
  workflowSteps: [
    {
      stepNumber: '01',
      title: 'Masuk Grup Seleksi Resmi',
      description:
        'Bergabung ke grup WhatsApp Open Recruitment AVOID CITY melalui tautan resmi dan lengkapi format perkenalan IGN + role utama.',
    },
    {
      stepNumber: '02',
      title: 'Verifikasi Syarat Profil In-Game',
      description:
        'Admin memeriksa kesesuaian syarat minimal Rating 7.2+, Rank World Class 25+, dan minimal 100 Match Ranked.',
    },
    {
      stepNumber: '03',
      title: 'Sesi Tryout 5v5 Sabtu 19.30 WIB',
      description:
        'Seluruh kandidat bermain dalam format 5v5 tim acak di bawah pengawasan admin & evaluator tanpa mengandalkan party tetap.',
    },
    {
      stepNumber: '04',
      title: 'Evaluasi & Penempatan Divisi',
      description:
        'Pemain dengan performa, etika komunikasi, dan disiplin terbaik resmi diterima memakai tag AVO丨NAME serta diarahkan menuju jalur skuad.',
    },
  ],
  promotionTracks: [
    {
      title: 'Jalur Pembinaan Awal',
      destination: 'AVOID Academy -> AVOID Nova',
      description:
        'Kandidat lolos ditempatkan untuk membangun sinergi peran 5v5 bersama struktur skuad muda AVOID Nova.',
    },
    {
      title: 'Jalur Kompetitif Multi-Role',
      destination: 'AVOID Nova -> AVOID Impact',
      description:
        'Pemain dengan fleksibilitas tinggi dan konsistensi hasil sparring dipromosikan menuju skuad AVOID Impact.',
    },
    {
      title: 'Jalur Puncak Flagship',
      destination: 'Promosi ke AVOID Prime',
      description:
        'Talenta terbaik organisasi berkesempatan mengisi rotasi tim utama AVOID Prime di turnamen besar.',
    },
  ],
};
