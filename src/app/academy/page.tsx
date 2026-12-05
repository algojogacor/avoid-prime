import type { Metadata } from 'next';
import { ACADEMY_PROFILE } from '@/data/academy';
import { AcademyHub } from '@/components/academy/AcademyHub';

export const metadata: Metadata = {
  title: 'Akademi & Open Recruitment',
  description:
    'Daftar Avoid City Academy: syarat minimal Rating 7.2+, World Class 25+, Ranked 100+, jadwal seleksi 5v5 acak tiap Sabtu 19.30 WIB.',
};

export default function AcademyPage(): React.JSX.Element {
  return <AcademyHub academy={ACADEMY_PROFILE} />;
}
