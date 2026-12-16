#!/usr/bin/env node
// Ping Bing IndexNow with ballet.dev/templates URLs after a production deploy.
// Fail-safe by default: network/API errors log and exit 0 so deploys never break.
//
// The IndexNow key file lives on the marketing host (public by design):
//   https://ballet.dev/ee3aa7eb37137eaa16911d3995545ac9.txt
// ballet-website's IndexNow job also pulls this sitemap; this script covers
// templates-only deploys so new hubs land without waiting on a marketing rebuild.
//
// Usage:
//   node scripts/indexnow.mjs
//   node scripts/indexnow.mjs --dry-run
//   node scripts/indexnow.mjs --strict
//
// Env (optional):
//   INDEXNOW_BASE=https://ballet.dev
//   TEMPLATES_SITEMAP=https://ballet-templates.vercel.app/templates/sitemap.xml

const KEY = 'ee3aa7eb37137eaa16911d3995545ac9';
const HOST = 'ballet.dev';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BASE = (process.env.INDEXNOW_BASE || `https://${HOST}`).replace(/\/$/, '');
const TEMPLATES_ORIGIN_SITEMAP =
  process.env.TEMPLATES_SITEMAP ||
  'https://ballet-templates.vercel.app/templates/sitemap.xml';
const BATCH = 10_000;

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const strict = args.has('--strict');

function failSafe(message, err) {
  console.error(`[indexnow] ${message}`);
  if (err) console.error(err);
  process.exit(strict ? 1 : 0);
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/xml,text/xml,text/plain,*/*',
      'User-Agent': 'BalletTemplatesIndexNow/1.0',
    },
  });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.text();
}

function locs(xml) {
  const out = [];
  const re = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let m;
  while ((m = re.exec(xml))) out.push(m[1].trim());
  return out;
}

async function collectUrls() {
  const out = new Set();
  const templatesSitemaps = [`${BASE}/templates/sitemap.xml`, TEMPLATES_ORIGIN_SITEMAP];

  let loaded = false;
  for (const url of templatesSitemaps) {
    try {
      const xml = await fetchText(url);
      const pages = locs(xml);
      for (const page of pages) out.add(page);
      console.log(`[indexnow] templates sitemap: ${pages.length} urls from ${url}`);
      loaded = true;
      break;
    } catch (err) {
      console.error(`[indexnow] templates sitemap unavailable: ${err.message}`);
    }
  }

  if (!loaded) throw new Error('could not read templates sitemap');

  out.add(KEY_LOCATION);
  out.add(`${BASE}/templates/`);
  out.add(`${BASE}/templates/llms.txt`);
  out.add(`${BASE}/templates/llms-full.txt`);

  return [...out].filter((u) => {
    try {
      const { hostname } = new URL(u);
      return hostname === HOST || hostname === `www.${HOST}`;
    } catch {
      return false;
    }
  });
}

async function ping(urlList) {
  const body = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  if (dryRun) {
    console.log('[indexnow] dry-run payload:');
    console.log(JSON.stringify({ ...body, urlList: `[${urlList.length} urls]` }, null, 2));
    console.log(urlList.slice(0, 15).join('\n') + (urlList.length > 15 ? '\n…' : ''));
    return;
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });

  const text = await res.text().catch(() => '');
  if (res.ok || res.status === 202) {
    console.log(`[indexnow] ok ${res.status}: submitted ${urlList.length} urls`);
    if (text) console.log(text);
    return;
  }
  throw new Error(`IndexNow ${res.status}: ${text || res.statusText}`);
}

async function main() {
  console.log(`[indexnow] keyLocation=${KEY_LOCATION}`);
  let urls;
  try {
    urls = await collectUrls();
  } catch (err) {
    failSafe('could not read sitemap; skipping ping', err);
  }

  if (!urls.length) {
    failSafe('no urls found in sitemap; skipping ping');
  }

  console.log(`[indexnow] ${urls.length} urls`);

  try {
    for (let i = 0; i < urls.length; i += BATCH) {
      await ping(urls.slice(i, i + BATCH));
    }
  } catch (err) {
    failSafe('ping failed; deploy continues', err);
  }
}

main();
