// Canonical origin for SEO links and production social tags.
export const SITE_URL = "https://sundowners.org";

// On Netlify deploy previews, vite.config.js sets VITE_SOCIAL_ORIGIN to
// DEPLOY_PRIME_URL so newly built fingerprinted OG images unfurl live in
// social debuggers before the PR merges.
export const SOCIAL_ORIGIN = import.meta.env.VITE_SOCIAL_ORIGIN || SITE_URL;

/** @param {string} path */
export function socialUrl(path) {
  return new URL(path, SOCIAL_ORIGIN).href;
}
