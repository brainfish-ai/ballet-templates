import type { APIRoute } from 'astro';
import { execSync } from 'node:child_process';
import {
  getAllTemplates,
  getAppPairs,
  getCategoryPages,
  getIntegrationHubs,
  integrationSlug,
} from '@/lib/templates';
import { abs } from '@/lib/paths';

export const prerender = true;

function getGitLastModified(templatePath: string): string | null {
  try {
    const isoDate = execSync(
      `git log -1 --format=%cI ${templatePath}`,
      { encoding: 'utf8', cwd: process.cwd() + '/..' }
    ).trim();
    return isoDate || null;
  } catch {
    return null;
  }
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function latestIso(dates: Array<string | null | undefined>, fallback: string): string {
  const valid = dates.filter((d): d is string => Boolean(d));
  if (!valid.length) return fallback;
  return valid.reduce((a, b) => (Date.parse(a) >= Date.parse(b) ? a : b));
}

export const GET: APIRoute = () => {
  const templates = getAllTemplates();
  const buildTime = new Date().toISOString();

  const templateMeta = new Map(
    templates.map(t => {
      const gitLastMod = getGitLastModified(t.path);
      const lastmod = gitLastMod || t.lastValidated || buildTime;
      return [t.id, lastmod] as const;
    }),
  );

  const urls: Array<{ loc: string; lastmod: string; priority: string }> = [];

  urls.push({
    loc: abs('/'),
    lastmod: buildTime,
    priority: '1.0',
  });

  urls.push({
    loc: abs('/browse/'),
    lastmod: buildTime,
    priority: '0.9',
  });

  for (const template of templates) {
    urls.push({
      loc: abs(`/${template.id}/`),
      lastmod: templateMeta.get(template.id) || buildTime,
      priority: '0.8',
    });
  }

  // Same hub list as integrations/[integration].astro getStaticPaths.
  for (const hub of getIntegrationHubs()) {
    const members = templates.filter(t =>
      t.integrations.some(raw => integrationSlug(raw) === hub.slug),
    );
    urls.push({
      loc: abs(`/integrations/${hub.slug}/`),
      lastmod: latestIso(members.map(t => templateMeta.get(t.id)), buildTime),
      priority: '0.7',
    });
  }

  // Same pair list as [source]-to-[target].astro getStaticPaths.
  for (const pair of getAppPairs()) {
    const members = templates.filter(t => {
      const slugs = t.integrations.map(integrationSlug);
      return slugs.includes(pair.source) && slugs.includes(pair.target);
    });
    urls.push({
      loc: abs(`/${pair.source}-to-${pair.target}/`),
      lastmod: latestIso(members.map(t => templateMeta.get(t.id)), buildTime),
      priority: '0.7',
    });
  }

  // Same category list as categories/[category].astro getStaticPaths.
  for (const cat of getCategoryPages()) {
    const members = templates.filter(t => t.useCase === cat.id);
    urls.push({
      loc: abs(`/categories/${cat.id}/`),
      lastmod: latestIso(members.map(t => templateMeta.get(t.id)), buildTime),
      priority: '0.7',
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${escapeXml(url.loc)}</loc>
    <lastmod>${escapeXml(url.lastmod)}</lastmod>
    <priority>${url.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
