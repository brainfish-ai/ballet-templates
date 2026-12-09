type Brand = { name: string; query: string; isYou: boolean; terms: string[] };

const { brand, competitors, days } = input_data as {
  brand?: unknown;
  competitors?: unknown;
  days?: unknown;
};

// "Name" or "Name=search query". Use the query form when the name alone is ambiguous,
// for example "Make=make.com".
function parse(entry: string, isYou: boolean): Brand | null {
  const raw = String(entry ?? '').trim();
  if (!raw) return null;
  const [name, ...rest] = raw.split('=');
  const query = rest.join('=').trim() || name.trim();
  // A result only counts when its text has every one of these words, because the
  // platform searches (TikTok most of all) also return loosely related posts.
  const terms = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  return { name: name.trim(), query, isYou, terms };
}

const competitorList: string[] = Array.isArray(competitors)
  ? competitors.map(String)
  : String(competitors ?? '').split(',');

const brands: Brand[] = [
  parse(String(brand ?? ''), true),
  ...competitorList.map((c) => parse(c, false)),
].filter((b): b is Brand => b !== null);

if (brands.length === 0) throw new Error('Add a brand name to track.');
if (brands.length > 8) throw new Error('Track at most 8 brands per run to stay inside the free call limits.');

const windowDays = Math.min(Math.max(Number(days) || 7, 1), 30);
const since = new Date(Date.now() - windowDays * 86400000).toISOString();

const result = { brands, brandName: brands[0].name, windowDays, since };
