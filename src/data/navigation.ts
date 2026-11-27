import type { NavItem } from '@/types/organization';

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'about', label: 'Tentang', href: '#about' },
  { id: 'squad', label: 'Skuad', href: '#squad' },
  { id: 'achievements', label: 'Prestasi', href: '#achievements' },
  { id: 'matches', label: 'Riwayat Laga', href: '#matches' },
  { id: 'community', label: 'Komunitas', href: '#community' },
] as const;
