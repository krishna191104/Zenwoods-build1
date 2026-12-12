/**
 * The public site address, for canonical links, the sitemap and share images.
 * Set NEXT_PUBLIC_SITE_URL to the real domain (e.g. https://zenwoods.in).
 * On Vercel without it, the production *.vercel.app address is used.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

/** Only the production deployment may be indexed; previews and local runs say noindex. */
export const isIndexable =
  process.env.VERCEL_ENV === "production" || process.env.ALLOW_INDEXING === "true";

export const absoluteUrl = (path: string) =>
  `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
