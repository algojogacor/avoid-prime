import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site-url';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date('2026-12-05T00:00:00.000Z');

  return [
    { url: `${siteUrl}/`, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/divisions`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/tournament`, lastModified, changeFrequency: 'daily', priority: 0.95 },
    { url: `${siteUrl}/academy`, lastModified, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${siteUrl}/community`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
  ];
}
