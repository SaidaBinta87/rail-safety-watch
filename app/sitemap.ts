import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/siteUrl';

// Served at /sitemap.xml. Lists the public pages for search engines; the
// admin page and the API are left out on purpose (see robots.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/report`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/stats`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${siteUrl}/poster`, changeFrequency: 'yearly', priority: 0.3 },
  ];
}
