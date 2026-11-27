import type { Metadata } from 'next';
import { Barlow, Barlow_Condensed, Chakra_Petch } from 'next/font/google';
import '@/styles/globals.css';
import { NAV_ITEMS } from '@/data/navigation';
import { ORGANIZATION } from '@/data/organization';
import { getSiteUrl } from '@/lib/site-url';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ExperienceProvider } from '@/components/experience/ExperienceProvider';

const EXPERIENCE_INIT_SCRIPT = `(function(){try{var p=new URLSearchParams(window.location.search).get('mode');var m=(p==='standard'||p==='full')?p:window.localStorage.getItem('avoid_prime_experience_mode');document.documentElement.dataset.experience=(m==='standard'||m==='full')?m:'selecting';}catch(e){document.documentElement.dataset.experience='selecting';}})();`;

const chakraPetch = Chakra_Petch({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal'],
  display: 'swap',
  variable: '--font-chakra-petch',
});

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal'],
  display: 'swap',
  variable: '--font-barlow-condensed',
});

const barlow = Barlow({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  style: ['normal'],
  display: 'swap',
  variable: '--font-barlow',
});

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'AVOID Prime | Tim Kompetitif Flash Peak dari Avoid City',
  description:
    'Profil resmi AVOID Prime, divisi Second Wave Avoid City di Flash Peak. Lihat 11 pemain skuad, prestasi Infinity S1 dan OneLiga S1, serta arsip laga.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'AVOID Prime',
    title: 'AVOID Prime | Tim Kompetitif Flash Peak dari Avoid City',
    description:
      'Profil resmi AVOID Prime, divisi Second Wave Avoid City di Flash Peak. Lihat 11 pemain skuad, prestasi Infinity S1 dan OneLiga S1, serta arsip laga.',
    url: '/',
    images: [
      {
        url: '/assets/brand/og-image.png',
        width: 1200,
        height: 630,
        alt: 'AVOID Prime Official Team Profile',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AVOID Prime | Tim Kompetitif Flash Peak dari Avoid City',
    description:
      'Profil resmi AVOID Prime, divisi Second Wave Avoid City di Flash Peak.',
    images: ['/assets/brand/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  appleWebApp: {
    title: 'AVOID Prime',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${chakraPetch.variable} ${barlowCondensed.variable} ${barlow.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: EXPERIENCE_INIT_SCRIPT }}
        />
      </head>
      <body className="min-h-dvh bg-bg-canvas text-ink-primary antialiased">
        <ExperienceProvider>
          <a href="#main-content" className="skip-link">
            Lewati ke konten utama
          </a>
          <SiteHeader organization={ORGANIZATION} navItems={NAV_ITEMS} />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter organization={ORGANIZATION} navItems={NAV_ITEMS} />
        </ExperienceProvider>
      </body>
    </html>
  );
}
