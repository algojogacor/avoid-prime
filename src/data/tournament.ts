import type { TournamentOverview } from '@/types/tournament';
import { TOURNAMENT_LIVE_STATE } from './tournament-live';

export const TOURNAMENT_OVERVIEW: TournamentOverview = {
  id: 'avoid-city-s1',
  title: 'AVOID CITY TOURNAMENT SEASON 1',
  subtitle: 'Turnamen Komunitas Terbuka 24 Tim — Flash Peak Indonesia',
  game: 'Flash Peak',
  logoSrc: '/assets/brand/tournament-s1-logo.webp',
  posterSrc: '/assets/media/poster-tournament-s1.webp',
  posterAlt: 'Poster resmi Extended Registration AVOID CITY Tournament Season 1',
  entryFeeIdr: 'Rp 12.000',
  totalPrizepoolIdr: 'Rp 300.000',
  prizes: [
    { placement: 'Juara 1', amountIdr: 'Rp 150.000', sharePercent: '50%' },
    { placement: 'Juara 2', amountIdr: 'Rp 90.000', sharePercent: '30%' },
    { placement: 'Juara 3', amountIdr: 'Rp 60.000', sharePercent: '20%' },
  ],
  maxTeams: 24,
  rosterQuotaLabel: '5 Pemain Inti + Maksimal 4 Cadangan (5–9 Pemain per Tim)',
  registrationCtaUrl: 'https://wa.me/6289505630895',
  registrationCtaLabel: 'Daftar Tim via WhatsApp Panitia',
  participantGroupNote:
    'Tautan grup WhatsApp khusus peserta S1 dibagikan langsung oleh panitia setelah verifikasi pembayaran HTM selesai.',
  roomCardSheetUrl:
    'https://docs.google.com/spreadsheets/d/1CRmWm8ordEx2MOtQwxG8TeJmx9Dv_5Cn43mGmeJBomA/edit?usp=sharing',
  schedule: [
    {
      id: 'extended-reg',
      stageLabel: 'Extended Registration',
      dateDisplay: '30 Nov – 15 Des 2026',
      timeDisplay: 'Tutup 18.00 WIB',
      formatLabel: 'Pendaftaran & Verifikasi Roster',
      status: 'active',
      description:
        'Pendaftaran tim terbuka hingga 24 slot terpenuhi atau batas akhir Selasa, 15 Desember 2026 pukul 18.00 WIB.',
    },
    {
      id: 'tm-drawing',
      stageLabel: 'TM & Drawing',
      dateDisplay: 'Selasa, 15 Des 2026',
      timeDisplay: '20.00 WIB',
      formatLabel: 'Undian Bracket 24 Besar',
      status: 'upcoming',
      description:
        'Technical Meeting kapten/delegasi serta pengundian bagan kiri dan bagan kanan secara transparan.',
    },
    {
      id: 'round-24',
      stageLabel: 'Babak 24 Besar',
      dateDisplay: 'Rabu, 16 Des 2026',
      timeDisplay: '19.30 WIB – Selesai',
      formatLabel: 'Knockout BO1 (7 Menit)',
      status: 'upcoming',
      description:
        '12 laga sistem gugur langsung menyaring 12 tim terbaik ke ronde berikutnya.',
    },
    {
      id: 'round-12',
      stageLabel: 'Babak 12 Besar',
      dateDisplay: 'Kamis, 17 Des 2026',
      timeDisplay: '19.30 WIB – Selesai',
      formatLabel: 'Knockout BO1 (7 Menit)',
      status: 'upcoming',
      description:
        '6 laga penentu untuk memperebutkan tiket menuju fase Mini-Grup 6 Besar.',
    },
    {
      id: 'round-6-group',
      stageLabel: '6 Besar (Mini-Grup)',
      dateDisplay: 'Jumat, 18 Des 2026',
      timeDisplay: '19.30 WIB – Selesai',
      formatLabel: 'Grup X & Y Round-Robin (3 Tim/Grup)',
      status: 'upcoming',
      description:
        '6 pemenang dipecah menjadi Grup X dan Grup Y. Juara dan runner-up tiap grup lolos ke Semifinal.',
    },
    {
      id: 'finals-live',
      stageLabel: 'Semifinal, 3rd Place & Final',
      dateDisplay: 'Sabtu, 19 Des 2026',
      timeDisplay: '19.30 WIB – Selesai',
      formatLabel: 'BO3 Live Broadcast',
      status: 'live',
      description:
        'Puncak turnamen berformat Best-of-3 dengan penentuan Juara 1, Juara 2, dan Juara 3.',
    },
  ],
  ruleGroups: [
    {
      id: 'format-match',
      title: 'Format Pertandingan & Golden Goal',
      summary: 'Durasi 7 menit penuh tiap match dengan aturan penentu jika seri.',
      points: [
        'Babak 24 Besar & 12 Besar menggunakan sistem Gugur BO1 (7 menit). Jika imbang, dilanjutkan Golden Goal langsung.',
        'Babak 6 Besar terbagi menjadi Grup X & Y (Menang 3 poin, Seri 1 poin, Kalah 0 poin).',
        'Tie-breaker Grup X/Y berurutan: Selisih Gol (GD) -> Produktivitas Gol (GF) -> Head-to-Head.',
        'Semifinal, Perebutan Juara 3, dan Grand Final memakai sistem Best-of-3 (BO3) Live.',
      ],
    },
    {
      id: 'hero-lineup',
      title: 'Roster, UID Room Card & Larangan Hero Kembar',
      summary: 'Integritas komposisi pemain dan draft karakter dalam satu tim.',
      points: [
        '1 tim berisi 5 Inti + maksimal 4 Cadangan dengan UID dan Nickname yang wajib terdaftar sejak awal.',
        'Satu akun/UID hanya diperbolehkan membela 1 tim (dilarang joki atau pemain lintas tim).',
        'Setiap kapten wajib mendaftarkan Request UID Room Card pada Google Sheets publik panitia.',
        'Dilarang keras memakai 2 hero/karakter yang sama dalam 1 tim pada satu pertandingan.',
      ],
    },
    {
      id: 'fairplay-wo',
      title: 'Keterlambatan (WO), DC & Sportivitas',
      summary: 'Ketentuan waktu tunggu room, diskoneksi jaringan, dan etika laga.',
      points: [
        'Toleransi keterlambatan maksimal 5 menit dari jadwal pemanggilan room; melebihi batas dinyatakan WO (0-3).',
        'Masalah koneksi/ping/device individu setelah kick-off berjalan menjadi tanggung jawab masing-masing peserta.',
        'Dilarang menggunakan bug/glitch map, cheat/aplikasi pihak ketiga, atau perilaku SARA/toxic berat.',
        'Bukti screenshot skor akhir serta statistik gol/assist/defense/saves wajib diunggah kedua kapten.',
      ],
    },
  ],
};

export { TOURNAMENT_LIVE_STATE };
