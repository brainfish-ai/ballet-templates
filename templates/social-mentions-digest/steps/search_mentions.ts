type Brand = { name: string; query: string; isYou: boolean };
type Mention = {
  brand: string;
  platform: 'reddit' | 'youtube' | 'tiktok';
  title: string;
  url: string;
  author: string;
  community: string;
  likes: number;
  comments: number;
  views: number;
  postedAt: string | null;
};

const { brands, platforms, days } = input_data as { brands: Brand[]; platforms?: unknown; days?: number };

// Smallest search window that covers the digest window; dedupe_and_count trims to the exact days.
const windowDays = Number(days) || 7;
const within = windowDays <= 1 ? 'yesterday' : windowDays <= 7 ? 'this-week' : 'this-month';

// Monid's free social endpoints (provider "sft"). Each search returns at most `limit` results.
const MONID_RUN_URL = 'https://api.monid.ai/v1/run';
const PROVIDER = 'sft';
const REQUEST_TIMEOUT_MS = 90000; // per call, Monid can take over a minute when it is busy
const PAUSE_MS = 2000; // between calls, to stay under Monid's rate limit
const MAX_RETRY_WAIT_MS = 90000; // longest wait we accept for one 429 retry
const STEP_BUDGET_MS = 540000; // stop starting new searches after this, the step limit is 600 s
const startedAt = Date.now();
const ENDPOINTS = {
  // postedWithin is a rolling window that ends now.
  reddit: { endpoint: '/free/reddit/search', input: (q: string) => ({ query: q, limit: 10, postedWithin: within }) },
  // YouTube search has no date filter, so dedupe_and_count keeps only videos dated inside the window.
  youtube: { endpoint: '/free/youtube/search', input: (q: string) => ({ query: q, limit: 10 }) },
  tiktok: { endpoint: '/free/tiktok/search', input: (q: string) => ({ query: q, limit: 20, postedWithin: within }) },
} as const;
type Platform = keyof typeof ENDPOINTS;

const wanted: Platform[] = (Array.isArray(platforms) && platforms.length ? platforms : ['reddit', 'tiktok'])
  .map((p) => String(p).toLowerCase())
  .filter((p): p is Platform => p in ENDPOINTS);

const apiKey = String((await metaphor.secret('MONID_API_KEY')) ?? '').trim();

function n(value: unknown): number {
  const v = Number(value);
  return Number.isFinite(v) ? v : 0;
}

function normalise(platform: Platform, brand: string, item: any): Mention {
  const text = String(item.title ?? item.text ?? '').replace(/\s+/g, ' ').trim();
  return {
    brand,
    platform,
    title: text.slice(0, 300),
    url: String(item.url ?? ''),
    author: String(item.author?.displayName ?? item.author?.handle ?? item.channel?.name ?? ''),
    community: platform === 'reddit' ? `r/${item.subreddit ?? ''}` : String(item.channel?.name ?? (item.author?.handle ? `@${item.author.handle}` : '')),
    likes: n(item.likes),
    comments: n(item.comments),
    views: n(item.views),
    postedAt: item.postedAt ?? null,
  };
}

async function callMonid(platform: Platform, brand: Brand) {
  const cfg = ENDPOINTS[platform];
  const r = await fetch(MONID_RUN_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: PROVIDER, endpoint: cfg.endpoint, input: cfg.input(brand.query) }),
    // One slow search must not use up the whole step, so each call gets its own time limit.
    signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(REQUEST_TIMEOUT_MS) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => null) };
}

async function search(platform: Platform, brand: Brand) {
  let res: { status: number; body: any };
  try {
    res = await callMonid(platform, brand);
    // Retry once on a server error or a rate limit. For a 429 wait the time Monid asks for,
    // but only when it fits in the step, otherwise report it.
    if (res.status >= 500 || res.status === 429) {
      let waitMs = 2000;
      if (res.status === 429) {
        const asked = Number(String(res.body?.message ?? '').match(/after (\d+)s/)?.[1]);
        waitMs = Number.isFinite(asked) ? (asked + 2) * 1000 : 15000;
        if (waitMs > MAX_RETRY_WAIT_MS || Date.now() - startedAt + waitMs + REQUEST_TIMEOUT_MS > STEP_BUDGET_MS) {
          return { mentions: [] as Mention[], error: `${platform} "${brand.query}": ${String(res.body?.message ?? 'rate limited').replace(/\.+$/, '')}` };
        }
      }
      await metaphor.delay(waitMs);
      res = await callMonid(platform, brand);
    }
  } catch (err) {
    const reason = (err as Error)?.name === 'TimeoutError' ? `no reply in ${REQUEST_TIMEOUT_MS / 1000}s` : String((err as Error)?.message ?? err);
    return { mentions: [] as Mention[], error: `${platform} "${brand.query}": ${reason}` };
  }
  const body = res.body;
  // A completed run with no matches can come back with the provider's 404, which just means no results.
  if (!body || body.status !== 'COMPLETED') {
    return { mentions: [] as Mention[], error: `${platform} "${brand.query}": ${String(body?.message ?? body?.reason ?? body?.status ?? res.status).replace(/\.+$/, '')}` };
  }
  const items: any[] = body.output?.posts ?? body.output?.videos ?? [];
  return { mentions: items.map((i) => normalise(platform, brand.name, i)), error: null };
}

// One search at a time with a short pause. Monid's free tier rate-limits bursts, and a failed
// call still uses up the hourly allowance, so running them in parallel would waste calls.
const jobs = brands.flatMap((brand) => wanted.map((platform) => ({ brand, platform })));
const mentions: Mention[] = [];
const errors: string[] = [];
let calls = 0;
for (const job of jobs) {
  if (Date.now() - startedAt + REQUEST_TIMEOUT_MS > STEP_BUDGET_MS) {
    errors.push(`${job.platform} "${job.brand.query}": skipped, the step ran out of time`);
    continue;
  }
  if (calls > 0) await metaphor.delay(PAUSE_MS);
  const r = await search(job.platform, job.brand);
  calls += 1;
  mentions.push(...r.mentions);
  if (r.error) errors.push(r.error);
}

const result = { mentions, calls, errors };
