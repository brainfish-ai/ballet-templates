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

  // format_report: business guide once near the top, a fix checklist link per not ready domain with only its failed gaps.
  const GUIDE = 'https://webcrawl.app/guides/post-quantum-readiness';
  assert.strictEqual(md.split(`](${GUIDE})`).length - 1, 1, 'business guide linked once');
  assert.ok(md.indexOf(GUIDE) < md.indexOf('## Your domains'), 'business guide near the top');
  assert.ok(md.includes(`${GUIDE}/checklist?domain=webcrawl.app&gaps=statement)`), 'mention only means statement');
  assert.ok(md.includes(`${GUIDE}/checklist?domain=brainfishai.com&gaps=statement)`), 'no DNS hosts are not a hybrid gap');
  assert.ok(md.includes(`${GUIDE}/checklist?domain=acme.example&gaps=hybrid,statement)`), 'classical hosts mean hybrid');
  assert.ok(!md.includes('checklist?domain=ballet.dev'), 'no checklist for a ready domain');
  assert.ok(report.slack.includes(`${GUIDE}/checklist?domain=webcrawl.app&gaps=statement|Fix checklist`));
  assert.ok(!md.includes('## Beyond the website') && !md.includes('## Crypto inventory'), 'optional sections stay out when not asked for');
  const tls12 = await run('format_report.ts', {
    results: [{ ...by['vendor:acme.example'], hosts: [{ host: 'old.example', status: 'tls12_only', tls13: false, group: null, detail: 'Only TLS 1.2 or older completed' }] }],
    sources: scored.sources, warnings: [], summary: '', priority: [], checked_on: '2026-12-10',
  });
  assert.ok(tls12.markdown.includes('gaps=hybrid,tls13,statement'));

  // parse_inputs: extra hosts (TLS or SSH) and GitHub repositories.
  const extras = await run('parse_inputs.ts', {
    domains: ['example.com'], vendors: 'Acme=acme.example',
    extra_hosts: ['app.example.com:8443', 'ssh://git.example.com', 'bastion.example.com:22', 'portal.example.com', 'bad host', 'app.example.com:8443'],
    github_repos: ['acme/website', 'https://github.com/acme/api.git', 'not-a-repo'],
  });
  assert.deepStrictEqual(extras.extraHosts, [
    { host: 'app.example.com', port: 8443, kind: 'tls' },
    { host: 'git.example.com', port: 22, kind: 'ssh' },
    { host: 'bastion.example.com', port: 22, kind: 'ssh' },
    { host: 'portal.example.com', port: 443, kind: 'tls' },
  ]);
  assert.deepStrictEqual(extras.githubRepos, [{ owner: 'acme', repo: 'website' }, { owner: 'acme', repo: 'api' }]);
  assert.deepStrictEqual(extras.mailDomains, ['example.com'], 'mail is checked for your own domains only');
  assert.ok(extras.warnings.some(w => w.includes('bad host')) && extras.warnings.some(w => w.includes('not-a-repo')));

  // scan_github with a stand-in GitHub integration: runtime thresholds, TLS pins, keys by path and line only.
  const FAKE_KEY_BODY = 'NOTAREALKEYjustTestFixtureText0000';
  const repoFiles = {
    'go.mod': 'module example.com/app\n\ngo 1.22\n',
    'Dockerfile': 'FROM node:24.6.0-alpine\nRUN npm ci\n',
    '.nvmrc': '20\n',
    'nginx/site.conf': 'server {\n  ssl_protocols TLSv1.2;\n  ssl_ecdh_curve X25519:prime256v1;\n}\n',
    'deploy/server.key': `-----BEGIN PRIVATE KEY-----\n${FAKE_KEY_BODY}\n-----END PRIVATE KEY-----\n`,
    'node_modules/dep/index.js': 'crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });\n',
    'src/keys.js': 'const { publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });\n',
  };
  const calls = [];
  const github = async (app, op, p) => {
    calls.push(op);
    assert.strictEqual(app, 'github');
    if (op === 'repos.get') return { ok: true, data: { private: false } };
    if (op === 'tree.get') return { ok: true, data: { entries: Object.entries(repoFiles).map(([path, c]) => ({ path, type: 'blob', size: c.length })), truncated: false } };
    if (op === 'contents.get') return { ok: true, data: { type: 'file', isBinary: false, content: repoFiles[p.path] } };
    return { ok: false, error: { message: 'unexpected op' } };
  };
  const inv = await run('scan_github.ts', { repos: [{ owner: 'acme', repo: 'website' }] }, { integration: github });
  const out = JSON.stringify(inv);
  assert.ok(!out.includes(FAKE_KEY_BODY), 'key material never appears in the output');
  const rt = Object.fromEntries(inv.runtimes.map(r => [`${r.runtime}@${r.path}`, r.status]));
  assert.strictEqual(rt['Go@go.mod'], 'not_ready', 'Go before 1.24');
  assert.strictEqual(rt['Node@Dockerfile'], 'ready', 'Node 24.5.0 and later bundles OpenSSL 3.5');
  assert.strictEqual(rt['Node@.nvmrc'], 'not_ready', 'no Node 20 release bundles OpenSSL 3.5');
  const rules = inv.findings.map(f => `${f.rule}@${f.path}:${f.line}`);
  assert.ok(rules.includes('private_key_committed@deploy/server.key:1'), 'private key reported by path and line');
  assert.ok(rules.some(r => r.startsWith('nginx_curve_pin@nginx/site.conf')));
  assert.ok(rules.some(r => r.startsWith('nginx_no_tls13@nginx/site.conf') || r.startsWith('nginx_old_tls@nginx/site.conf')));
  assert.ok(rules.some(r => r.startsWith('classical_keygen@src/keys.js')));
  assert.ok(!inv.findings.some(f => f.path.startsWith('node_modules/')), 'dependencies are skipped');
  assert.ok(inv.findings.every(f => f.fix && f.sources.every(s => inv.sources[s])), 'every finding has a fix and real sources');
  assert.ok(calls.every(op => ['repos.get', 'tree.get', 'contents.get'].includes(op)), 'read-only GitHub calls');
  const failed = await run('scan_github.ts', { repos: [{ owner: 'acme', repo: 'secret' }] }, { integration: async () => ({ ok: false, error: { message: 'Not Found' } }) });
  assert.ok(failed.notes[0].includes('acme/secret') && failed.findings.length === 0, 'an unreadable repo becomes a note');

  // prioritise_inventory: agent numbers are checked, leftovers kept, fixed grouping without the agent.
  const pri = await run('prioritise_inventory.ts', { findings: inv.findings }, { agent: async () => ({ groups: [{ title: 'Do first \u2014 keys', items: [1, 999, 1] }] }) });
  assert.strictEqual(pri.byAgent, true);
  assert.deepStrictEqual(pri.groups[0], { title: 'Do first, keys', items: [0] });
  assert.strictEqual(pri.groups.flatMap(g => g.items).length, inv.findings.length, 'no finding is lost');
  const priNo = await run('prioritise_inventory.ts', { findings: inv.findings }, { agent: async () => { throw new Error('down'); } });
  assert.strictEqual(priNo.byAgent, false);
  assert.strictEqual(priNo.groups[0].title, 'Keys and certificates in the code');

  // format_report: beyond the website and crypto inventory sections when asked for.
  const full = await run('format_report.ts', {
    results: scored.results.slice(0, 1), sources: scored.sources, warnings: [], summary: 'All set.', priority: [], checked_on: '2026-12-10',
    groups: priNo.groups,
    mail: [{ domain: 'ballet.dev', host: 'aspmx.l.google.com', status: 'hybrid', detail: 'Negotiated X25519MLKEM768 on TLS 1.3' }],
    extra_hosts: [{ host: 'github.com', port: 22, kind: 'ssh', status: 'mlkem', detail: 'Offers mlkem768x25519-sha256', banner: 'SSH-2.0-test' }],
    beyond_findings: [], beyond_sources: {},
    inv_findings: inv.findings, inv_runtimes: inv.runtimes, inv_stats: inv.stats, inv_notes: inv.notes, inv_total: inv.total, inv_sources: inv.sources,
  });
  assert.ok(full.markdown.includes('## Beyond the website'));
  assert.ok(full.markdown.includes('## Crypto inventory from your code'));
  assert.ok(full.markdown.includes('deploy/server.key'));
  assert.ok(!full.markdown.includes(FAKE_KEY_BODY));
  assert.ok(full.markdown.includes('https://csrc.nist.gov/pubs/ir/8547/final') && full.markdown.includes('cisa.gov'));
  assert.ok(!/[\u2014\u2013]/.test(full.markdown + full.slack), 'no long dashes');

  console.log('pqc-readiness-check: all checks passed');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
