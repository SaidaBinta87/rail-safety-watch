// Absolute base URL of the site, without a trailing slash. Vercel exposes the
// production domain at build time; NEXT_PUBLIC_SITE_URL overrides it for a
// custom domain.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')
).replace(/\/+$/, '');
