const { counts, sentiment, reply_targets, window_days, errors, duplicates, undated, off_topic, outside_window } = input_data as {
  counts: { brand: string; total: number; reddit: number; youtube: number; tiktok: number; likes: number; comments: number }[];
  sentiment: { brand: string; positive: number; neutral: number; negative: number; summary: string }[];
  reply_targets: { url: string; title: string; why: string }[];
  window_days: number;
  errors: string[];
  duplicates: number;
  undated: number;
  off_topic: number;
  outside_window: number;
};

const days = window_days || 7;
const rows = (counts ?? []).map((c) => {
  const s = (sentiment ?? []).find((x) => x.brand === c.brand);
  const mood = s ? `${s.positive} pos / ${s.neutral} neu / ${s.negative} neg` : 'n/a';
  return `| ${c.brand} | ${c.total} | ${c.reddit} | ${c.youtube} | ${c.tiktok} | ${c.likes} | ${c.comments} | ${mood} |`;
});

const summaries = (sentiment ?? []).filter((s) => s.summary).map((s) => `- **${s.brand}:** ${s.summary}`);
// TikTok posts have no title, so their text stands in for one. Keep it short in the digest.
const short = (text: string) => (text.length > 120 ? `${text.slice(0, 117).trim()}...` : text);
const targets = (reply_targets ?? []).map((t, i) => `${i + 1}. [${short(t.title)}](${t.url}): ${t.why}`);

const footer = [
  `Counts are posts from the last ${days} days in the top search results (up to 10 per search on Reddit and YouTube, 20 on TikTok).`,
  `Left out: ${off_topic ?? 0} off-topic, ${outside_window ?? 0} older than the window, ${undated ?? 0} undated and ${duplicates ?? 0} duplicate results.`,
  errors?.length ? `${errors.length} of the searches failed: ${errors.join('; ')}.` : '',
].filter(Boolean).join(' ');

const lines = [
  `## Social mentions, last ${days} days`,
  '',
  '| Brand | Posts | Reddit | YouTube | TikTok | Likes | Comments | Sentiment |',
  '| --- | --- | --- | --- | --- | --- | --- | --- |',
  ...rows,
];
if (summaries.length) lines.push('', '### What people are saying', ...summaries);
if (targets.length) lines.push('', '### Worth a reply', ...targets);
lines.push('', `_${footer}_`);
const markdown = lines.join('\n');

// Slack mrkdwn has no tables, so the Slack copy uses one line per brand.
const slackLines = [
  `*Social mentions, last ${days} days*`,
  ...(counts ?? []).map((c) => `• *${c.brand}*: ${c.total} posts (Reddit ${c.reddit}, YouTube ${c.youtube}, TikTok ${c.tiktok})`),
];
if (targets.length) {
  slackLines.push('', '*Worth a reply*', ...(reply_targets ?? []).map((t, i) => `${i + 1}. <${t.url}|${short(t.title)}>: ${t.why}`));
}
const slack = slackLines.join('\n');

const result = { markdown, slack };
