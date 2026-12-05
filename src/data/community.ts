import type { CommunityProfile } from '@/types/community';

export const COMMUNITY_PROFILE: CommunityProfile = {
  title: 'MANAJEMEN, PARTNER & ARSIP MEDIA',
  subtitle:
    'Struktur kepemimpinan lintas divisi, mitra siaran resmi, serta kanal komunitas publik AVOID CITY.',
  management: [
    {
      id: 'mgmt-lemonz',
      name: 'Arya (LemonZ)',
      ign: 'AVO丨LemonZ〆',
      roleTitle: 'Manager 1 & Captain AVOID Prime',
      scopeLabel: 'Organisasi & Flagship Lead',
      summary:
        'Memimpin arah strategis AVOID CITY, menjaga disiplin pertahanan AVOID Prime, serta mengoordinasikan manajemen turnamen dan rekrutmen.',
    },
    {
      id: 'mgmt-benned',
      name: 'Benned',
      ign: 'AVO丨BENNED〆',
      roleTitle: 'Manager 2 & Vice-Captain Prime',
      scopeLabel: 'Operasional Skuad & Turnamen',
      summary:
        'Mendampingi kepemimpinan manajemen organisasi, kesiapan roster AVOID Prime, dan koordinasi pertandingan.',
    },
    {
      id: 'mgmt-falzzx',
      name: "Fallz (Now'l / Falzzx)",
      ign: "AVO丨Now'l〆",
      roleTitle: 'Admin Seleksi & Evaluasi Academy',
      scopeLabel: 'Jalur Rekrutmen 5v5',
      summary:
        'Mengatur seleksi mingguan Avoid City Academy setiap Sabtu malam serta verifikasi kandidat marga AVO丨NAME.',
    },
    {
      id: 'mgmt-marjut',
      name: 'MARJUT',
      ign: 'YTH;MARJUT⚘',
      roleTitle: 'Captain AVOID Impact',
      scopeLabel: 'Divisi Kompetitif & Multi-Role',
      summary:
        'Mengomandoi fleksibilitas lineup AVOID Impact dengan rekor bersih di berbagai laga sparring kompetitif.',
    },
    {
      id: 'mgmt-fluxion',
      name: 'Fluxion',
      ign: 'AVO丨Fluxion',
      roleTitle: 'Captain AVOID Nova',
      scopeLabel: 'Divisi Pengembangan 5 Inti + 3 Sub',
      summary:
        'Membentuk chemistry taktis roster AVOID Nova sebagai jembatan regenerasi kompetitif AVOID CITY.',
    },
  ],
  partners: [
    {
      id: 'partner-leozeo',
      name: 'Leozeo Gaming',
      handle: 'Technical Director & Partner Siaran',
      roleTitle: 'Mitra Konten & Dokumentasi Pertandingan',
      platformLabel: 'YouTube Live & Liputan Flash Peak',
      summary:
        'Partner konten dan direktur teknis komunitas yang mendokumentasikan perjalanan kompetitif serta laga turnamen Flash Peak bersama AVOID CITY.',
      featuredUrl: 'https://www.youtube.com/live/iJU3chHb8KE?si=Q7u6xHzds8SjoNoL',
      featuredLabel: 'Tonton Dokumentasi Infinity League S1',
      visualSrc: '/assets/media/technical-director.webp',
      visualAlt: 'Grafis pengumuman resmi Leozeo Gaming bersama AVOID CITY',
    },
  ],
  channels: [
    {
      id: 'channel-discord',
      label: 'Discord Resmi AVOID CITY',
      category: 'Discord',
      description:
        'Hub komunikasi komunitas, voice scrim, pengumuman roster, serta koordinasi diskusi Flash Peak Indonesia.',
      href: 'https://discord.gg/yTsNuUTvt',
      ctaLabel: 'Gabung Discord',
    },
    {
      id: 'channel-academy',
      label: 'Grup WhatsApp Seleksi Academy',
      category: 'Seleksi & Akademi',
      description:
        'Kanal publik pendaftar Open Recruitment untuk verifikasi profil dan jadwal tryout 5v5 setiap Sabtu jam 19.30 WIB.',
      href: 'https://chat.whatsapp.com/DdZ44O942j316RIEeFPP0j',
      ctaLabel: 'Masuk Grup Seleksi',
    },
    {
      id: 'channel-tournament',
      label: 'Kontak Panitia Turnamen S1',
      category: 'Panitia Turnamen',
      description:
        'Saluran resmi pendaftaran tim, konfirmasi HTM Rp 12.000, serta pengumpulan daftar roster Turnamen Season 1.',
      href: 'https://wa.me/6289505630895',
      ctaLabel: 'Hubungi Panitia S1',
    },
    {
      id: 'channel-roomcard',
      label: 'Google Sheets Request UID Room Card',
      category: 'Sheets Publik',
      description:
        'Lembar kerja publik pendaftaran UID Room Card resmi untuk seluruh peserta AVOID CITY Tournament Season 1.',
      href: 'https://docs.google.com/spreadsheets/d/1CRmWm8ordEx2MOtQwxG8TeJmx9Dv_5Cn43mGmeJBomA/edit?usp=sharing',
      ctaLabel: 'Buka Sheets Publik',
    },
  ],
  mediaArchive: [
    {
      id: 'media-tournament-s1',
      title: 'Poster Extended Reg — Turnamen S1',
      category: 'Tournament',
      description:
        'Materi publik resmi Extended Registration AVOID CITY Tournament Season 1 berhadiah Rp 300.000 (24 tim).',
      imageSrc: '/assets/media/poster-tournament-s1.webp',
      imageAlt: 'Poster resmi Extended Registration AVOID CITY Tournament Season 1',
      width: 1080,
      height: 1350,
    },
    {
      id: 'media-recruitment',
      title: 'Poster Open Recruitment AVOID CITY',
      category: 'Recruitment',
      description:
        'Grafis informasi syarat resmi Academy: Rating 7.2+, World Class 25+, dan minimal 100 Match Ranked.',
      imageSrc: '/assets/media/poster-recruitment.webp',
      imageAlt: 'Poster Open Recruitment AVOID CITY',
      width: 768,
      height: 1376,
    },
    {
      id: 'media-management',
      title: 'Pengumuman Manajemen Baru (LemonZ & Benned)',
      category: 'Management',
      description:
        'Visual perkenalan jajaran manajemen AVOID CITY: LemonZ (Manager 1) dan Benned (Manager 2).',
      imageSrc: '/assets/media/management-duo.webp',
      imageAlt: 'Poster Manajemen Baru AVOID CITY LemonZ dan Benned',
      width: 896,
      height: 1200,
    },
    {
      id: 'media-captain',
      title: 'Profil Kapten AVOID Prime — LemonZ',
      category: 'Leadership',
      description:
        'Kartu visual kapten AVOID Prime yang memimpin tim menjuarai Infinity League S1 dan S2.',
      imageSrc: '/assets/media/captain-lemonz.webp',
      imageAlt: 'Poster kapten AVOID Prime LemonZ',
      width: 896,
      height: 1200,
    },
    {
      id: 'media-leozeo',
      title: 'Technical Director — Leozeo Gaming',
      category: 'Leadership',
      description:
        'Grafis penyambutan mitra konten dan direktur teknis siaran komunitas Flash Peak.',
      imageSrc: '/assets/media/technical-director.webp',
      imageAlt: 'Poster Technical Director Leozeo Gaming',
      width: 688,
      height: 1024,
    },
  ],
};
