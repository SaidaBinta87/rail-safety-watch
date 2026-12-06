import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/siteUrl';

// Served at /robots.txt. Lets search engines crawl the public pages, keeps
// them out of the admin page and the API, and points them to the sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
