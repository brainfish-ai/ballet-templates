#!/usr/bin/env node
/**
 * Runs pqc-readiness-check's parse_inputs, classify_statements, score_and_gaps and format_report with fixed data.
 * The host results mirror real runs on 10 Dec 2026: ballet.dev (4 of 4 hybrid, plan statement), webcrawl.app
 * (4 of 4 hybrid, mention only), brainfishai.com (2 of 2 hybrid, api and app with no DNS, no statement) and a
 * vendor on classical key exchange.
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const esbuild = require('esbuild');

const dir = path.join(__dirname, '..', 'templates', 'pqc-readiness-check');

async function run(file, input, metaphor = {}) {
  const code = fs.readFileSync(path.join(dir, 'steps', file), 'utf8');
  const js = esbuild.transformSync(code, { loader: 'ts', format: 'esm', target: 'node20' }).code;
  const fn = new Function('input_data', 'metaphor', `return (async function(input_data, metaphor){ ${js}\n return typeof result === 'undefined' ? undefined : result; })(input_data, metaphor);`);
  return fn(input, metaphor);
}

const hybrid = host => ({ host, status: 'hybrid', tls13: true, group: 'X25519MLKEM768', provider: 'cloudflare', detail: 'Negotiated X25519MLKEM768 on TLS 1.3' });
const classical = host => ({ host, status: 'classical', tls13: true, group: 'classical (no ML-KEM)', provider: 'unknown', detail: 'TLS 1.3 works, but the host did not accept X25519MLKEM768' });
const noDns = host => ({ host, status: 'no_dns', tls13: null, group: null, provider: 'unknown', detail: 'No DNS record found' });
const quote = (url, text) => ({ url, title: '', date: null, quote: text });

(async () => {
  // parse_inputs: four hosts per domain, bad input skipped with a warning, vendor labels kept.
  const parsed = await run('parse_inputs.ts', {
    domains: ['https://www.ballet.dev/blog', 'webcrawl.app', 'brainfishai.com', 'not a domain', 'ballet.dev'],
    vendors: ['Acme=acme.example'],
  });
  assert.deepStrictEqual(parsed.entities.map(e => e.id), ['own:ballet.dev', 'own:webcrawl.app', 'own:brainfishai.com', 'vendor:acme.example']);
  assert.deepStrictEqual(parsed.entities[0].hosts, ['ballet.dev', 'www.ballet.dev', 'api.ballet.dev', 'app.ballet.dev']);
  assert.strictEqual(parsed.entities[3].name, 'Acme');
  assert.ok(parsed.warnings.some(w => w.includes('not a domain')));
  assert.ok(parsed.warnings.some(w => w.includes('already in the list')));

  // classify_statements: the agent says whose words they are, keyword rules decide plan or mention.
  const statements = {
    'own:ballet.dev': { quotes: [quote('https://ballet.dev/blog/pqc/', 'The migration starts with a cryptographic inventory and phases in hybrid algorithms such as X25519MLKEM768 for TLS.')] },
    'own:webcrawl.app': { quotes: [quote('https://webcrawl.app/tools/checker', 'We connect on port 443 and offer X25519MLKEM768 first, then classical groups, from OpenSSL 3.5.')] },
    'own:brainfishai.com': { quotes: [] },
    'vendor:acme.example': { quotes: [quote('https://acme.example/blog', 'Other Corp now supports post-quantum key exchange for all of its customers today.')] },
  };
  const agent = async () => ({ labels: [{ n: 1, label: 'own' }, { n: 2, label: 'own' }, { n: 3, label: 'other' }] });
  const cls = await run('classify_statements.ts', { statements }, { agent });
  assert.strictEqual(cls.classified['own:ballet.dev'][0].label, 'plan_or_support');
  assert.strictEqual(cls.classified['own:webcrawl.app'][0].label, 'mention_only');
  assert.strictEqual(cls.classified['vendor:acme.example'][0].label, 'mention_only', 'a quote about another company is only a mention');
  const clsNoAgent = await run('classify_statements.ts', { statements }, { agent: async () => { throw new Error('down'); } });
  assert.strictEqual(clsNoAgent.classified['own:ballet.dev'][0].label, 'plan_or_support', 'rules still work without the agent');

  // score_and_gaps: same weights and grades as the free Webcrawl checker.
  const hosts = {
    'own:ballet.dev': parsed.entities[0].hosts.map(hybrid),
    'own:webcrawl.app': parsed.entities[1].hosts.map(hybrid),
    'own:brainfishai.com': [hybrid('brainfishai.com'), hybrid('www.brainfishai.com'), noDns('api.brainfishai.com'), noDns('app.brainfishai.com')],
    'vendor:acme.example': parsed.entities[3].hosts.map(classical),
  };
  const scored = await run('score_and_gaps.ts', { entities: parsed.entities, hosts, classified: cls.classified, warnings: parsed.warnings });
  const by = Object.fromEntries(scored.results.map(r => [r.id, r]));
  const check = (id, score, grade, verdict) => {
    assert.strictEqual(by[id].score, score, `${id} score`);
    assert.strictEqual(by[id].grade, grade, `${id} grade`);
    assert.strictEqual(by[id].verdict, verdict, `${id} verdict`);
  };
  check('own:ballet.dev', 100, 'A', 'Ready');
  check('own:webcrawl.app', 90, 'A', 'Not ready');
  check('own:brainfishai.com', 80, 'B', 'Not ready');
  check('vendor:acme.example', 30, 'D', 'Not ready');
  assert.deepStrictEqual(by['own:webcrawl.app'].breakdown, { hybrid: 60, tls13: 20, statement: 10 });
  assert.ok(by['own:brainfishai.com'].gaps.some(g => g.id === 'no_statement'));
  assert.ok(by['own:brainfishai.com'].gaps.some(g => g.id.startsWith('not_checked') && g.severity === 'low'));
  const vendorGap = by['vendor:acme.example'].gaps.find(g => g.severity === 'high');
  assert.ok(vendorGap && /Ask Acme/.test(vendorGap.fix), 'a vendor gap tells you what to ask the vendor');
  assert.strictEqual(by['own:ballet.dev'].gaps.filter(g => g.severity !== 'low').length, 0);

  // format_report: verdict table, fixes with sources, input notes, no long dashes.
  const report = await run('format_report.ts', {
    results: scored.results,
    sources: scored.sources,
    warnings: scored.warnings,
    summary: '1 of your 3 domains are ready, and 0 of 1 vendor is ready.',
    priority: [{ entity: 'vendor:acme.example', gap: vendorGap.id }],
    checked_on: '2026-12-10',
  });
  const md = report.markdown;
  assert.ok(md.includes('| ballet.dev | Ready | 100/100 (A) | 4 of 4 |'));
  assert.ok(md.includes('| webcrawl.app | Not ready | 90/100 (A) | 4 of 4 |'));
  assert.ok(md.includes('| brainfishai.com | Not ready | 80/100 (B) | 2 of 2 |'));
  assert.ok(md.includes('**Fix:**'));
  assert.ok(md.includes('https://csrc.nist.gov/pubs/ir/8547/final'));
  assert.ok(md.includes('Skipped "not a domain"'));
  assert.ok(!/[\u2014\u2013]/.test(md + report.slack), 'no long dashes');
  assert.ok(report.slack.length > 0 && report.slack.length < 4000);

  console.log('pqc-readiness-check: all checks passed');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
