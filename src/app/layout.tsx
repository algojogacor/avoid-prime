import type { Metadata } from 'next';
import { Barlow, Barlow_Condensed, Chakra_Petch } from 'next/font/google';
import '@/styles/globals.css';
import { PRIMARY_NAV_ITEMS } from '@/data/navigation';
import { ORGANIZATION_PROFILE } from '@/data/organization';
import { getSiteUrl } from '@/lib/site-url';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ExperienceProvider } from '@/components/experience/ExperienceProvider';

const EXPERIENCE_INIT_SCRIPT = `(function(){try{var p=new URLSearchParams(window.location.search).get('mode');var m=(p==='standard'||p==='full')?p:window.localStorage.getItem('avoid_prime_experience_mode');document.documentElement.dataset.experience=(m==='full')?'full':'standard';}catch(e){document.documentElement.dataset.experience='standard';}})();`;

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
  title: {
    default: 'AVOID CITY HUB | Portal Resmi Ekosistem Flash Peak Indonesia',
    template: '%s | AVOID CITY HUB',
  },
  description:
    'Portal resmi AVOID CITY (Flash Peak): divisi AVOID Prime, Impact, dan Nova, Turnamen Resmi Season 1 berhadiah Rp 300.000, serta jalur seleksi Avoid City Academy.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'AVOID CITY HUB',
    title: 'AVOID CITY HUB | We Avoid Limits, We Peak Together.',
    description:
      'Ekosistem resmi Flash Peak Indonesia: AVOID Prime, Impact, Nova, Academy Tryout, dan Turnamen Season 1.',
    url: '/',
    images: [
      {
        url: '/assets/brand/og-image.png',
        width: 1200,
        height: 630,
        alt: 'AVOID CITY HUB Official Brand Banner',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AVOID CITY HUB | Ekosistem Resmi Flash Peak',
    description:
      'Divisi AVOID Prime, Impact, Nova, Open Recruitment Academy, dan Turnamen Season 1.',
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
    title: 'AVOID CITY',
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
      <body className="min-h-screen bg-bg-canvas font-sans text-ink-primary antialiased">
        <ExperienceProvider>
          <a href="#main-content" className="skip-link">
            Langsung ke konten utama
          </a>
          <SiteHeader
            organization={ORGANIZATION_PROFILE}
            navItems={PRIMARY_NAV_ITEMS}
          />
          <main id="main-content" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter
            organization={ORGANIZATION_PROFILE}
            navItems={PRIMARY_NAV_ITEMS}
          />
        </ExperienceProvider>
      </body>
    </html>
  );
}
