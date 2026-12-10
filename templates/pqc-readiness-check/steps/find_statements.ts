// Looks for what each company has published about post-quantum cryptography, on its own domain only.
const { entities } = input_data as { entities: { id: string; domain: string }[] };

const PQ = /post[- ]?quantum|\bPQC\b|quantum[- ](safe|resistant|resilient|secure)|harvest[- ]now|\bML-?KEM\b|\bML-?DSA\b|\bSLH-?DSA\b|\bkyber\b|X25519MLKEM|FIPS 20[345]|hybrid (key|post)/i;
const MAX_PAGES = 8;
const MAX_QUOTES = 8;
const TOPIC_URL = /quantum|pqc|ml-?kem|kyber|x25519mlkem/i;

const sameSite = (url: string, domain: string) => {
  try {
    const h = new URL(url).hostname.toLowerCase();
    return h === domain || h.endsWith(`.${domain}`);
  } catch {
    return false;
  }
};

// Keep real sentences only. Menus, buttons and headings run words together or have no full stop,
// and a call to action such as "Check a domain" is not a statement about the company itself.
const isProse = (s: string): boolean =>
  s.length >= 40 &&
  s.length <= 450 &&
  PQ.test(s) &&
  /[.!?)\u201d"]$/.test(s) &&
  s.split(' ').length >= 8 &&
  !/[a-z]{2}[A-Z][a-z]/.test(s);

const sentences = (text: string): string[] =>
  text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>|]+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])|\n+/)
    .map(s => s.replace(/[\u2197\u2196\u2198\u2199][\uFE0E\uFE0F]?/g, '').replace(/\s+([,.;:])/g, '$1').replace(/\s+/g, ' ').trim())
    .filter(isProse);


// Reads the site's sitemaps (from robots.txt, or /sitemap.xml) and returns page URLs that look post-quantum related.
const fetchText = async (url: string): Promise<string> => {
  try {
    const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(10000) });
    return r.ok ? (await r.text()).slice(0, 3_000_000) : '';
  } catch {
    return '';
  }
};
const sitemapPages = async (domain: string): Promise<string[]> => {
  const base = `https://${domain}`;
  const robots = await fetchText(`${base}/robots.txt`);
  const queue = [...robots.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map(m => m[1]!).filter(u => sameSite(u, domain));
  if (queue.length === 0) queue.push(`${base}/sitemap.xml`, `${base}/sitemap-index.xml`);
  const pages: string[] = [];
  const done = new Set<string>();
  while (queue.length > 0 && done.size < 12) {
    const sm = queue.shift()!;
    if (done.has(sm)) continue;
    done.add(sm);
    const xml = await fetchText(sm);
    for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
      const loc = m[1]!.replace(/&amp;/g, '&');
      if (!sameSite(loc, domain)) continue;
      if (/\.xml(\.gz)?$/i.test(loc)) queue.push(loc);
      else if (TOPIC_URL.test(loc)) pages.push(loc);
    }
  }
  return pages;
};

type Quote = { url: string; title: string; date: string | null; quote: string };
type Hit = { url: string; title: string; date: string | null };

const search = async (query: string): Promise<any[]> => {
  try {
    const found: any = await metaphor.tool('search_web', { query, num: 8 });
    return Array.isArray(found?.results) ? found.results : [];
  } catch {
    // "No results" comes back as an error, so an empty list is the right answer here.
    return [];
  }
};

const findFor = async (e: { id: string; domain: string }) => {
  const quotes: Quote[] = [];
  const hits: Hit[] = [];
  const known = new Set<string>();
  const addHit = (url: string, title = '', date: string | null = null) => {
    const key = url.replace(/#.*$/, '').replace(/\/+$/, '');
    if (!known.has(key) && sameSite(url, e.domain) && hits.length < MAX_PAGES) {
      known.add(key);
      hits.push({ url, title, date });
    }
  };

  // 1. Post-quantum pages listed in the site's sitemaps, such as blog posts and docs.
  for (const u of await sitemapPages(e.domain)) addHit(u);

  // 2. Search, limited to this company's own domain.
  for (const q of [`site:${e.domain} post-quantum`, `site:${e.domain} ML-KEM`, `${e.domain} post-quantum cryptography PQC`, `site:${e.domain} quantum`]) {
    for (const h of await search(q)) if (h?.url) addHit(String(h.url), String(h.title ?? ''), h.date ? String(h.date) : null);
    if (hits.length >= 4) break;
  }

  // 3. Always look at the usual security pages and any post-quantum link on the home page.
  const base = `https://${e.domain}`;
  for (const p of ['/security', '/trust', '/blog', '/docs']) addHit(`${base}${p}`);
  try {
    const home: any = await metaphor.tool('read_url', { url: base });
    const links = [...String(home?.content ?? '').matchAll(/\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g)].map(m => m[1]!);
    for (const l of links) {
      const abs = l.startsWith('/') ? `${base}${l}` : l;
      if (/quantum|pqc/i.test(abs)) addHit(abs);
    }
  } catch {
    // Home page not readable: carry on with what we have.
  }

  const seen = new Set<string>();
  for (const h of hits) {
    try {
      const page: any = await metaphor.tool('read_url', { url: h.url });
      for (const q of sentences(String(page?.content ?? ''))) {
        const key = q.toLowerCase().slice(0, 80);
        if (seen.has(key) || quotes.length >= MAX_QUOTES) continue;
        seen.add(key);
        quotes.push({ url: h.url, title: h.title || String(page?.title ?? ''), date: h.date, quote: q });
      }
    } catch {
      // A page that will not load is skipped; the others still count.
    }
  }
  return { id: e.id, quotes, pagesRead: hits.length };
};

const out: Record<string, { quotes: Quote[]; pagesRead: number }> = {};
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(4, entities.length) }, async () => {
    while (next < entities.length) {
      const e = entities[next++]!;
      const r = await findFor(e);
      out[r.id] = { quotes: r.quotes, pagesRead: r.pagesRead };
    }
  }),
);

const result = { statements: out };
