/**
 * Sanity configuration from environment variables.
 * Without NEXT_PUBLIC_SANITY_PROJECT_ID the site still builds and runs: content
 * falls back to the local seed (sanity/seed/content.json), so design work never
 * blocks on CMS setup.
 */
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-12-01";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
// Zenwoods project (sanity.io/manage). Not a secret; env can override it.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "e952z0ya";
export const isSanityConfigured = projectId.length > 0;
/** Studio needs a project id; this placeholder only lets the bundle compile. */
export const studioProjectId = projectId || "replace-me";
