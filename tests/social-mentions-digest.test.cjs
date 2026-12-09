#!/usr/bin/env node
/**
 * Runs the social-mentions-digest steps in order with a mocked fetch (Monid free social API shapes)
 * and a mocked agent. Checks the Monid request body, dedupe, the relevance and date filters,
 * the counts, that made-up reply links are dropped, the digest text and the optional Slack post.
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const esbuild = require('esbuild');
const { parse } = require('yaml');

const dir = path.join(__dirname, '..', 'templates', 'social-mentions-digest');
const doc = parse(fs.readFileSync(path.join(dir, 'playbook.yaml'), 'utf8'));
const steps = doc.spec.steps;

const now = Date.now();
const daysAgo = d => new Date(now - d * 86400000).toISOString();

// Response shapes copied from real Monid runs (provider "sft"), trimmed.
function monidOutput(endpoint, query) {
  if (endpoint === '/free/reddit/search') {
    if (query === 'ballet.dev') return { status: 404, body: { status: 'COMPLETED', output: { query, posts: [] } } };
    return { status: 200, body: { status: 'COMPLETED', output: { query, posts: [
      { id: 'a1', url: `https://www.reddit.com/r/automation/comments/a1/${query}_vs_others/`, author: { handle: 'u1' }, title: `${query} vs the rest, what do you use?`, subreddit: 'automation', likes: 20, comments: 55, postedAt: daysAgo(1) },
      { id: 'a2', url: `https://www.reddit.com/r/automation/comments/a2/old/`, author: { handle: 'u2' }, title: `Old ${query} thread`, subreddit: 'automation', likes: 3, comments: 1, postedAt: daysAgo(20) },
    ] } } };
  }
  if (endpoint === '/free/youtube/search') {
    return { status: 200, body: { status: 'COMPLETED', output: { query, videos: [
      { id: 'y1', url: `https://www.youtube.com/watch?v=${query}1`, author: { handle: 'c1', displayName: 'Chan' }, channel: { name: 'Chan' }, title: `${query} tutorial`, likes: 100, comments: 10, views: 5000, postedAt: daysAgo(2) },
      { id: 'y2', url: `https://www.youtube.com/watch?v=${query}2`, author: { handle: 'c2' }, channel: { name: 'Other' }, title: `${query} full course`, likes: null, comments: null, views: 90000, postedAt: null },
    ] } } };
  }
  if (endpoint === '/free/tiktok/search') {
    return { status: 200, body: { status: 'COMPLETED', output: { query, videos: [
      { id: 't1', url: `https://www.tiktok.com/@a/video/${query}1`, author: { handle: 'a', displayName: 'A' }, text: `How I use ${query} every day #automation`, likes: 50, comments: 2, shares: 1, views: 900, postedAt: daysAgo(3) },
      { id: 't1', url: `https://www.tiktok.com/@a/video/${query}1`, author: { handle: 'a' }, text: `How I use ${query} every day #automation`, likes: 50, comments: 2, views: 900, postedAt: daysAgo(3) },
      { id: 't3', url: `https://www.tiktok.com/@c/video/${query}3`, author: { handle: 'c' }, text: `Keep going, ${query}ing all day long`, likes: 400, comments: 9, views: 5000, postedAt: daysAgo(2) },
      { id: 't2', url: `https://www.tiktok.com/@b/video/${query}2`, author: { handle: 'b' }, text: 'Unrelated dance video #fyp', likes: 9000, comments: 300, views: 100000, postedAt: daysAgo(1) },
    ] } } };
  }
  throw new Error(`unexpected endpoint ${endpoint}`);
}

function resolve(value, ctx) {
  if (typeof value !== 'string') return value;
  const m = value.match(/^\{\{\s*([^}]+?)\s*\}\}$/);
  if (!m) return value;
  return m[1].split('.').reduce((o, k) => (o == null ? undefined : o[k]), ctx);
}

async function runCode(step, input, metaphor) {
  const code = fs.readFileSync(path.join(dir, step.codeFile), 'utf8');
  const js = esbuild.transformSync(code, { loader: 'ts', format: 'esm', target: 'node20' }).code;
  const fn = new Function('input_data', 'metaphor', `return (async function(input_data, metaphor){ ${js}\n return typeof result === 'undefined' ? undefined : result; })(input_data, metaphor);`);
  return fn(input, metaphor);
}

async function run(flowInput) {
  const state = { requests: [], slack: [], prompts: [], seen: {}, delays: [] };
  global.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    state.requests.push({ url, auth: init.headers.Authorization, body });
    const key = `${body.endpoint} ${body.input.query}`;
    state.seen[key] = (state.seen[key] ?? 0) + 1;
    // Zapier on YouTube fails once with a server error, then works. Zapier on TikTok is rate limited
    // once and works after the retry. Zapier on Reddit asks for a wait that is too long to retry.
    if (key === '/free/youtube/search Zapier' && state.seen[key] === 1) return { status: 503, json: async () => ({ message: 'busy' }) };
    if (key === '/free/tiktok/search Zapier' && state.seen[key] === 1) return { status: 429, json: async () => ({ message: 'Rate limited. Retry after 20s.' }) };
    if (key === '/free/reddit/search Zapier') return { status: 429, json: async () => ({ message: 'Rate limited. Retry after 120s.' }) };
    const r = monidOutput(body.endpoint, body.input.query);
    return { status: r.status, json: async () => r.body };
  };
  const metaphor = {
    // Like the real SDK, secret() returns a Promise.
    secret: async name => (name === 'MONID_API_KEY' ? 'test-key\n' : undefined),
    retry: async fn => fn(),
    delay: async ms => { state.delays.push(ms); },
    agent: async (id, { prompt }) => {
      state.prompts.push({ id, prompt });
      // Without an output schema the real agent returns { text, model, provider }.
      // The agent picks threads by line number. Line 1 is the best-ranked kept post. A line number
      // outside the list and a made-up url must both be dropped, and a repeat must not show twice.
      const text = JSON.stringify({
        sentiment: [{ brand: 'n8n', positive: 1, neutral: 1, negative: 0, summary: 'People compare it with other tools.' }],
        reply_targets: [
          { n: 1, why: 'Someone is asking which tool to use.' },
          { n: 1, why: 'Repeat.' },
          { n: 999, why: 'No such line.' },
          { url: 'https://example.com/made-up', why: 'Should be dropped.' },
        ],
      });
      return { text, model: 'test-model', provider: 'gateway' };
    },
    integration: async (app, op, params) => {
      state.slack.push({ app, op, params });
      return { ok: true, data: { ts: '1.2' } };
    },
  };
  const ctx = { flow: { input: flowInput }, steps: {} };
  for (const step of steps) {
    const input = {};
    for (const [k, v] of Object.entries(step.input ?? {})) input[k] = resolve(v, ctx);
    ctx.steps[step.id] = { output: await runCode(step, input, metaphor) };
  }
  return { ctx, state };
}

(async () => {
  const base = { brand: 'Ballet=ballet.dev', competitors: ['n8n', 'Zapier'], days: 7 };
  const allPlatforms = ['reddit', 'youtube', 'tiktok'];

  const { ctx, state } = await run({ ...base, platforms: allPlatforms });
  const out = id => ctx.steps[id].output;

  // Monid requests: provider sft, one per brand per platform, schema-valid inputs, trimmed key.
  // 9 searches, plus one retry after the server error and one after the short rate limit.
  // The search that asks for a 120 s wait is not retried.
  assert.strictEqual(state.requests.length, 11);
  assert.strictEqual(state.seen['/free/reddit/search Zapier'], 1);
  assert.strictEqual(state.seen['/free/tiktok/search Zapier'], 2);
  assert.ok(state.delays.includes(22000), 'waits the 20 s Monid asked for, plus 2 s');
  for (const r of state.requests) {
    assert.strictEqual(r.url, 'https://api.monid.ai/v1/run');
    assert.strictEqual(r.body.provider, 'sft');
    assert.strictEqual(r.auth, 'Bearer test-key');
  }
  const reddit = state.requests.find(r => r.body.endpoint === '/free/reddit/search');
  assert.deepStrictEqual(Object.keys(reddit.body.input).sort(), ['limit', 'postedWithin', 'query']);
  assert.strictEqual(reddit.body.input.postedWithin, 'this-week');
  assert.strictEqual(state.requests[0].body.input.query, 'ballet.dev');
  console.log('  ✓ Monid requests use provider sft and valid inputs');

  // A completed run that comes back 404 is no results, not an error. A rate limit is reported.
  assert.deepStrictEqual(out('search_mentions').errors, ['reddit "Zapier": Rate limited. Retry after 120s']);
  const zapier = out('dedupe_and_count').counts.find(c => c.brand === 'Zapier');
  assert.deepStrictEqual({ y: zapier.youtube, t: zapier.tiktok, r: zapier.reddit }, { y: 1, t: 1, r: 0 }, 'retried searches count');
  console.log('  ✓ Empty 404 is not a failure, 5xx and short 429 retried once, long 429 reported');

  const counts = Object.fromEntries(out('dedupe_and_count').counts.map(c => [c.brand, c]));
  // n8n: 1 reddit (old one dropped), 1 youtube (undated dropped), 1 tiktok (dupe and off-topic dropped).
  assert.deepStrictEqual({ r: counts.n8n.reddit, y: counts.n8n.youtube, t: counts.n8n.tiktok }, { r: 1, y: 1, t: 1 });
  assert.deepStrictEqual({ r: counts.Ballet.reddit, total: counts.Ballet.total }, { r: 0, total: 2 });
  assert.ok(out('dedupe_and_count').duplicates >= 1);
  assert.ok(out('dedupe_and_count').offTopic >= 1);
  assert.ok(!out('dedupe_and_count').mentions.some(m => m.url.endsWith('3') && m.platform === 'tiktok'), 'a longer word that contains the brand is not a mention');
  assert.ok(out('dedupe_and_count').undated >= 1);
  assert.ok(out('dedupe_and_count').outsideWindow >= 1);
  console.log('  ✓ Dedupe, off-topic, undated and date-window filters');

  const rt = out('analyse_mentions').reply_targets;
  assert.strictEqual(rt.length, 1, 'bad line numbers, repeats and made-up links are dropped');
  assert.ok(rt[0].url === out('dedupe_and_count').mentions[0].url && rt[0].title === out('dedupe_and_count').mentions[0].title, 'url and title come from our list');
  assert.strictEqual(out('analyse_mentions').dropped_targets, 3);
  assert.ok(!state.prompts[0].prompt.includes('Unrelated dance video'), 'off-topic posts are not sent to the agent');
  console.log('  ✓ Agent reply targets limited to real input links');

  const md = out('format_digest').markdown;
  assert.ok(md.includes('| n8n | 3 | 1 | 1 | 1 |'), md);
  assert.ok(md.includes('### Worth a reply'));
  assert.ok(!md.includes('example.com'));
  assert.ok(md.includes('1 of the searches failed: reddit "Zapier": Rate limited. Retry after 120s.'), md);
  assert.ok(md.includes('pos /'), 'sentiment from the agent text reply is shown');
  assert.ok(/Left out: \d+ off-topic, \d+ older than the window/.test(md), md);
  assert.strictEqual(out('post_to_slack').sent, false);
  assert.strictEqual(state.slack.length, 0);
  console.log('  ✓ Digest built, no Slack post without a channel');

  // Default platforms are Reddit and TikTok: 3 brands x 2 platforms = 6 calls, one at a time, YouTube off.
  const defaults = await run({ brand: base.brand, competitors: base.competitors, days: 7 });
  const eps = defaults.state.requests.map(r => r.body.endpoint);
  assert.strictEqual(eps.length, 6 + 1, 'six searches plus the one retry the Zapier mocks cause');
  assert.ok(!eps.includes('/free/youtube/search'));
  assert.deepStrictEqual(eps.slice(0, 2), ['/free/reddit/search', '/free/tiktok/search']);
  assert.ok(defaults.state.delays.filter(ms => ms === 2000).length >= 5, 'pauses between searches');
  console.log('  ✓ Default is 6 searches, Reddit and TikTok, one at a time');

  const withSlack = await run({ ...base, slack_channel: 'C123', platforms: ['reddit'] });
  assert.strictEqual(withSlack.state.requests.length, 3);
  assert.strictEqual(withSlack.state.slack.length, 1);
  assert.strictEqual(withSlack.state.slack[0].params.channel, 'C123');
  assert.strictEqual(withSlack.ctx.steps.post_to_slack.output.sent, true);
  console.log('  ✓ Platforms filter and Slack post with a channel');

  console.log('All social-mentions-digest scenarios passed.');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
