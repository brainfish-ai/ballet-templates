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
  const state = { requests: [], slack: [], prompts: [], seen: {} };
  global.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    state.requests.push({ url, auth: init.headers.Authorization, body });
    const key = `${body.endpoint} ${body.input.query}`;
    state.seen[key] = (state.seen[key] ?? 0) + 1;
    // Zapier on YouTube fails once with a server error, then works. Zapier on TikTok is rate limited.
    if (key === '/free/youtube/search Zapier' && state.seen[key] === 1) return { status: 503, json: async () => ({ message: 'busy' }) };
    if (key === '/free/tiktok/search Zapier') return { status: 429, json: async () => ({ message: 'Rate limited. Retry after 60s.' }) };
    const r = monidOutput(body.endpoint, body.input.query);
    return { status: r.status, json: async () => r.body };
  };
  const metaphor = {
    // Like the real SDK, secret() returns a Promise.
    secret: async name => (name === 'MONID_API_KEY' ? 'test-key\n' : undefined),
    retry: async fn => fn(),
    delay: async () => {},
    agent: async (id, { prompt }) => {
      state.prompts.push({ id, prompt });
      // Without an output schema the real agent returns { text, model, provider }.
      const text = JSON.stringify({
        sentiment: [{ brand: 'n8n', positive: 1, neutral: 1, negative: 0, summary: 'People compare it with other tools.' }],
        reply_targets: [
          { url: 'https://www.reddit.com/r/automation/comments/a1/n8n_vs_others/', title: 'n8n vs the rest, what do you use?', why: 'Someone is asking which tool to use.' },
          { url: 'https://example.com/made-up', title: 'Not in the input', why: 'Should be dropped.' },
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

  const { ctx, state } = await run(base);
  const out = id => ctx.steps[id].output;

  // Monid requests: provider sft, one per brand per platform, schema-valid inputs, trimmed key.
  // 9 searches plus one retry after the server error. The rate-limited search is not retried.
  assert.strictEqual(state.requests.length, 10);
  assert.strictEqual(state.seen['/free/tiktok/search Zapier'], 1);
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
  assert.deepStrictEqual(out('search_mentions').errors, ['tiktok "Zapier": Rate limited. Retry after 60s']);
  assert.strictEqual(out('dedupe_and_count').counts.find(c => c.brand === 'Zapier').youtube, 1, 'retried search counts');
  console.log('  ✓ Empty 404 is not a failure, server error retried once, rate limit reported');

  const counts = Object.fromEntries(out('dedupe_and_count').counts.map(c => [c.brand, c]));
  // n8n: 1 reddit (old one dropped), 1 youtube (undated dropped), 1 tiktok (dupe and off-topic dropped).
  assert.deepStrictEqual({ r: counts.n8n.reddit, y: counts.n8n.youtube, t: counts.n8n.tiktok }, { r: 1, y: 1, t: 1 });
  assert.deepStrictEqual({ r: counts.Ballet.reddit, total: counts.Ballet.total }, { r: 0, total: 2 });
  assert.ok(out('dedupe_and_count').duplicates >= 1);
  assert.ok(out('dedupe_and_count').offTopic >= 1);
  assert.ok(out('dedupe_and_count').undated >= 1);
  assert.ok(out('dedupe_and_count').outsideWindow >= 1);
  console.log('  ✓ Dedupe, off-topic, undated and date-window filters');

  assert.strictEqual(out('analyse_mentions').reply_targets.length, 1, 'made-up link must be dropped');
  assert.ok(!state.prompts[0].prompt.includes('Unrelated dance video'), 'off-topic posts are not sent to the agent');
  console.log('  ✓ Agent reply targets limited to real input links');

  const md = out('format_digest').markdown;
  assert.ok(md.includes('| n8n | 3 | 1 | 1 | 1 |'), md);
  assert.ok(md.includes('### Worth a reply'));
  assert.ok(!md.includes('example.com'));
  assert.ok(md.includes('1 of the searches failed: tiktok "Zapier": Rate limited. Retry after 60s.'), md);
  assert.ok(md.includes('pos /'), 'sentiment from the agent text reply is shown');
  assert.ok(/Left out: \d+ off-topic, \d+ older than the window/.test(md), md);
  assert.strictEqual(out('post_to_slack').sent, false);
  assert.strictEqual(state.slack.length, 0);
  console.log('  ✓ Digest built, no Slack post without a channel');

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
