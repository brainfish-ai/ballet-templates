type Mention = {
  brand: string;
  platform: string;
  title: string;
  url: string;
  author: string;
  community: string;
  likes: number;
  comments: number;
  views: number;
  postedAt: string | null;
};

const { mentions, brands, since } = input_data as {
  mentions: Mention[];
  brands: { name: string; terms?: string[] }[];
  since: string;
};

const sinceMs = Date.parse(since);
const seen = new Set<string>();
const kept: Mention[] = [];
let duplicates = 0;
let outsideWindow = 0;
let undated = 0;
let offTopic = 0;
// A term counts only as a whole word, so "zapier" does not match a longer word that contains it.
// Letters and digits next to the term break the match; a # or @ in front is fine.
const hasWord = (text: string, term: string) => {
  let from = 0;
  for (;;) {
    const i = text.indexOf(term, from);
    if (i < 0) return false;
    const before = text[i - 1] ?? ' ';
    const after = text[i + term.length] ?? ' ';
    if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) return true;
    from = i + 1;
  }
};

const termsFor = new Map((brands ?? []).map((b) => [b.name, (b.terms ?? [b.name.toLowerCase()]).filter(Boolean)]));

for (const m of Array.isArray(mentions) ? mentions : []) {
  if (!m.url) continue;
  const key = `${m.brand}|${m.url.toLowerCase().replace(/#.*$/, '').replace(/\/$/, '')}`;
  if (seen.has(key)) {
    duplicates += 1;
    continue;
  }
  seen.add(key);
  const text = m.title.toLowerCase();
  if (!(termsFor.get(m.brand) ?? []).every((t) => hasWord(text, t))) {
    offTopic += 1;
    continue;
  }
  // Only count posts we can date inside the window. YouTube search often returns no date.
  if (!m.postedAt) {
    undated += 1;
    continue;
  }
  if (Number.isFinite(sinceMs) && Date.parse(m.postedAt) < sinceMs) {
    outsideWindow += 1;
    continue;
  }
  kept.push(m);
}

const score = (m: Mention) => m.likes + m.comments * 5 + m.views / 100;

const counts = (brands ?? []).map((b) => {
  const mine = kept.filter((m) => m.brand === b.name);
  return {
    brand: b.name,
    total: mine.length,
    reddit: mine.filter((m) => m.platform === 'reddit').length,
    youtube: mine.filter((m) => m.platform === 'youtube').length,
    tiktok: mine.filter((m) => m.platform === 'tiktok').length,
    likes: mine.reduce((sum, m) => sum + m.likes, 0),
    comments: mine.reduce((sum, m) => sum + m.comments, 0),
  };
});

// Highest engagement first, so the agent sees the threads that matter most.
const ranked = [...kept].sort((a, b) => score(b) - score(a));

const result = { counts, mentions: ranked, total: kept.length, duplicates, outsideWindow, undated, offTopic };
