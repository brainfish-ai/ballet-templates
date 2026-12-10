// Writes the report a business owner can read: a verdict per domain, what is missing and how to fix it.
type Gap = { id: string; severity: string; host: string | null; what: string; fix: string; sources: string[] };
type Host = { host: string; status: string; tls13: boolean | null; group: string | null; detail: string };
type Res = {
  id: string; kind: string; name: string; domain: string; ready: boolean; verdict: string; headline: string; score: number; grade: string;
  breakdown: { hybrid: number; tls13: number; statement: number }; hosts: Host[]; hostsChecked: number; hostsHybrid: number;
  statements: { quote: string; url: string; date: string | null; label: string }[]; gaps: Gap[];
};
const { results, sources, summary, priority, warnings, checked_on } = input_data as {
  results: Res[]; sources: Record<string, { title: string; url: string }>; summary: string; priority: { entity: string; gap: string }[]; warnings: string[]; checked_on: string;
};

const CHECKER = 'https://webcrawl.app/tools/post-quantum-readiness-checker';
const sev = { high: 0, medium: 1, low: 2 } as Record<string, number>;
const prioIndex = (r: Res, g: Gap) => {
  const i = priority.findIndex(p => p.entity === r.id && p.gap === g.id);
  return i === -1 ? 99 : i;
};
const hostLine = (h: Host) => {
  const state = h.status === 'hybrid' ? 'Hybrid ML-KEM key exchange, TLS 1.3' : h.status === 'classical' ? 'TLS 1.3, classical key exchange only' : h.status === 'tls12_only' ? 'TLS 1.2 or older only' : `Not scored (${h.detail.charAt(0).toLowerCase()}${h.detail.slice(1)})`;
  return `| ${h.host} | ${state} |`;
};
const cite = (g: Gap) => (g.sources.length ? ` Sources: ${[...new Set(g.sources)].map(s => `[${sources[s]!.title}](${sources[s]!.url})`).join('; ')}.` : '');

const own = results.filter(r => r.kind === 'own');
const vendors = results.filter(r => r.kind === 'vendor');
const L: string[] = [];
L.push('# Post-quantum readiness report', '', `Checked on ${checked_on}.`, '');
L.push(summary, '');
L.push('| Domain | Verdict | Score | Hosts on hybrid key exchange |', '|---|---|---|---|');
for (const r of results) L.push(`| ${r.kind === 'vendor' ? `${r.name} (vendor)` : r.domain} | ${r.verdict} | ${r.hostsChecked ? `${r.score}/100 (${r.grade})` : 'n/a'} | ${r.hostsChecked ? `${r.hostsHybrid} of ${r.hostsChecked}` : 'n/a'} |`);
L.push('');

const section = (r: Res) => {
  L.push(`### ${r.kind === 'vendor' ? `${r.name} (${r.domain})` : r.domain}`, '', `**${r.headline}**`, '');
  if (r.hostsChecked) L.push(`Score ${r.score}/100, grade ${r.grade}: ${r.breakdown.hybrid}/60 for hybrid key exchange, ${r.breakdown.tls13}/20 for TLS 1.3, ${r.breakdown.statement}/20 for a published post-quantum statement.`, '');
  L.push('| Host | Result |', '|---|---|', ...r.hosts.map(hostLine), '');
  const gaps = r.gaps.filter(g => g.severity !== 'low').sort((a, b) => prioIndex(r, a) - prioIndex(r, b) || sev[a.severity]! - sev[b.severity]!);
  if (gaps.length) {
    L.push("**What's missing**", '');
    gaps.forEach((g, i) => L.push(`${i + 1}. ${g.what}`, `   **Fix:** ${g.fix}${cite(g)}`));
    L.push('');
  } else if (r.ready) L.push('Nothing is missing for what this check covers.', '');
  const notes = r.gaps.filter(g => !gaps.includes(g));
  for (const g of notes) L.push(`_Note: ${g.what}_`);
  if (notes.length) L.push('');
  if (r.statements.length) {
    L.push('**What they have published**', '');
    for (const s of r.statements) L.push(`> ${s.quote}`, `> [${s.url}](${s.url})${s.date && /20\d\d/.test(s.date) ? ` (${s.date})` : ''}`, '');
  }
};
if (own.length) { L.push('## Your domains', ''); own.forEach(section); }
if (vendors.length) { L.push('## Your vendors', ''); vendors.forEach(section); }

L.push('## What this check covers', '',
  'Ready means every checked host agrees the hybrid key exchange over TLS 1.3 and the company publishes a clear statement of what it supports or plans. The score out of 100 uses the same weights as the free Webcrawl checker: 60 for hybrid key exchange, 20 for TLS 1.3 and 20 for a published statement.',
  '',
  'It tests whether each public host agrees a hybrid post-quantum key exchange (X25519MLKEM768, which combines classical X25519 with ML-KEM-768 from NIST FIPS 203) over TLS 1.3, and whether the company publishes a post-quantum statement. That protects traffic recorded today from being decrypted later by a quantum computer.',
  '',
  'It does not cover certificates and digital signatures, email, VPNs, SSH, databases, data at rest or systems behind your firewall. A handshake shows one client, one host and one moment, and a host behind a CDN shows the CDN edge, not the server behind it. "Not found" for a statement means our search did not return one, not that none exists.',
  '',
  `Dates to plan around: NIST IR 8547 (final, October 2026) says quantum-vulnerable public-key cryptography will be deprecated after 2030 and disallowed after 2035.`, '',
  `For a full cited report on one domain, run the free checker at ${CHECKER}.`, '');
const used = new Set(results.flatMap(r => r.gaps.flatMap(g => g.sources)).concat(['fips203', 'ir8547', 'rfc10024']));
L.push('## Sources', '', ...[...used].map(s => `- [${sources[s]!.title}](${sources[s]!.url})`), '');
if (warnings?.length) L.push('## Notes on your input', '', ...warnings.map(w => `- ${w}`), '');
const markdown = L.join('\n').replace(/[\u2014\u2013]/g, ',');

const slackLines = [`*Post-quantum readiness report* (${checked_on})`, summary, ''];
for (const r of results) {
  slackLines.push(`${r.verdict === 'Ready' ? ':white_check_mark:' : r.verdict === 'Not ready' ? ':x:' : ':grey_question:'} *${r.kind === 'vendor' ? r.name : r.domain}*: ${r.headline}`);
  const top = r.gaps.filter(g => g.severity === 'high').slice(0, 3);
  for (const g of top) slackLines.push(`   • ${g.what}`);
}
slackLines.push('', `Full cited report on one domain: ${CHECKER}`);
const slack = slackLines.join('\n').replace(/[\u2014\u2013]/g, ',').slice(0, 3800);

const result = { markdown, slack };
