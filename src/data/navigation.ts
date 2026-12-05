import type { NavItem } from '@/types/organization';

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', label: 'Beranda', href: '/' },
  { id: 'divisions', label: 'Divisi & Roster', href: '/divisions' },
  { id: 'tournament', label: 'Turnamen S1', href: '/tournament', badge: '6/24' },
  { id: 'academy', label: 'Akademi', href: '/academy' },
  { id: 'community', label: 'Komunitas', href: '/community' },
] as const;

export const NAV_ITEMS = PRIMARY_NAV_ITEMS;
