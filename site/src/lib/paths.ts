/**
 * The templates site is served at https://ballet.dev/templates/ (the Astro
 * `base`). Every root-relative URL and every absolute URL in the HTML, JSON-LD,
 * sitemap, llms.txt and markdown mirrors goes through these helpers so the
 * base path lives in one place (astro.config.mjs).
 */
export const SITE_ORIGIN = 'https://ballet.dev';

/** '/templates' (no trailing slash). */
export const BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

/** Root-relative URL under the base: path('/assets/x.svg') -> '/templates/assets/x.svg'. */
export function path(p: string): string {
  return BASE + (p.startsWith('/') ? p : `/${p}`);
}

/** Absolute canonical URL: abs('/foo/') -> 'https://ballet.dev/templates/foo/'. */
export function abs(p: string = '/'): string {
  return SITE_ORIGIN + path(p);
}
