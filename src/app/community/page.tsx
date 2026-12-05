import type { Metadata } from 'next';
import { COMMUNITY_PROFILE } from '@/data/community';
import { CommunityHub } from '@/components/community/CommunityHub';

export const metadata: Metadata = {
  title: 'Komunitas & Manajemen',
  description:
    'Manajemen AVOID CITY, kapten divisi Prime/Impact/Nova, mitra konten Leozeo Gaming, tautan Discord & WhatsApp resmi, serta arsip poster.',
};

export default function CommunityPage(): React.JSX.Element {
  return <CommunityHub community={COMMUNITY_PROFILE} />;
}
