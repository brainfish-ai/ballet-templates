// Writes the report a business owner can read: a verdict per domain, what is missing and how to fix it.
type Gap = { id: string; severity: string; host: string | null; what: string; fix: string; sources: string[] };
type Host = { host: string; status: string; tls13: boolean | null; group: string | null; detail: string };
type Res = {
  id: string; kind: string; name: string; domain: string; ready: boolean; verdict: string; headline: string; score: number; grade: string;
  breakdown: { hybrid: number; tls13: number; statement: number }; hosts: Host[]; hostsChecked: number; hostsHybrid: number;
  statements: { quote: string; url: string; date: string | null; label: string }[]; gaps: Gap[];
};
type Src = Record<string, { title: string; url: string }>;
type Extra = { host: string; port: number; kind: string; status: string; detail: string; banner?: string | null };
type Mail = { domain: string; host?: string; status: string; detail: string };
type BeyondFinding = { id: string; area: string; target: string; severity: string; what: string; fix: string; sources: string[] };
type InvFinding = { id: string; repo: string; path: string; line: number | null; rule: string; category: string; severity: string; what: string; fix: string; sources: string[] };
type Runtime = { repo: string; path: string; line: number | null; runtime: string; version: string; status: string; note: string };
const { results, sources: siteSources, summary, priority, warnings, checked_on, groups } = input_data as {
  results: Res[]; sources: Src; summary: string; priority: { entity: string; gap: string }[]; warnings: string[]; checked_on: string;
  groups?: { title: string; items: number[] }[] | null;
};
// Beyond the website (mail, extra hosts, SSH) and the source scan, each field mapped on its own.
const mail: Mail[] = input_data.mail ?? [];
const extra_hosts: Extra[] = input_data.extra_hosts ?? [];
const beyond_findings: BeyondFinding[] = input_data.beyond_findings ?? [];
const beyond_sources: Src = input_data.beyond_sources ?? {};
const inv_findings: InvFinding[] = input_data.inv_findings ?? [];
const inv_runtimes: Runtime[] = input_data.inv_runtimes ?? [];
const inv_stats: Record<string, { files: number; scanned: number; skipped: number; truncated: boolean }> = input_data.inv_stats ?? {};
const inv_notes: string[] = input_data.inv_notes ?? [];
const inv_total: number = input_data.inv_total ?? 0;
const inv_sources: Src = input_data.inv_sources ?? {};
const beyond = { extra: extra_hosts, mail, findings: beyond_findings, sources: beyond_sources };
// The inventory section only appears when at least one repository was asked for.
const inventory = Object.keys(inv_stats).length + inv_notes.length > 0
  ? { findings: inv_findings, runtimes: inv_runtimes, stats: inv_stats, notes: inv_notes, total: inv_total, sources: inv_sources }
  : null;
const sources: Src = { ...(beyond?.sources ?? {}), ...(inventory?.sources ?? {}), ...siteSources };

const CHECKER = 'https://webcrawl.app/tools/post-quantum-readiness-checker';
const GUIDE = 'https://webcrawl.app/guides/post-quantum-readiness';
const CHECKLIST = `${GUIDE}/checklist`;
// The checklist link carries the domain and only the gaps it failed: hybrid (a host lacks X25519MLKEM768),
// tls13 (a host has no TLS 1.3) and statement (missing or mention-only).
const SCORED = ['hybrid', 'classical', 'tls12_only'];
const failedGaps = (r: Res): string[] => {
  const scored = r.hosts.filter(h => SCORED.includes(h.status));
  const out: string[] = [];
  if (scored.some(h => h.status !== 'hybrid')) out.push('hybrid');
  if (scored.some(h => h.status === 'tls12_only')) out.push('tls13');
  if (r.breakdown.statement < 20) out.push('statement');
  return out;
};
const checklistUrl = (r: Res) => {
  const gaps = failedGaps(r);
  return `${CHECKLIST}?domain=${encodeURIComponent(r.domain)}${gaps.length ? `&gaps=${gaps.join(',')}` : ''}`;
};
const sev = { high: 0, medium: 1, low: 2 } as Record<string, number>;
const prioIndex = (r: Res, g: Gap) => {
  const i = priority.findIndex(p => p.entity === r.id && p.gap === g.id);
  return i === -1 ? 99 : i;
};
const hostLine = (h: Host) => {
  const state = h.status === 'hybrid' ? 'Hybrid ML-KEM key exchange, TLS 1.3' : h.status === 'classical' ? 'TLS 1.3, classical key exchange only' : h.status === 'tls12_only' ? 'TLS 1.2 or older only' : `Not scored (${h.detail.charAt(0).toLowerCase()}${h.detail.slice(1)})`;
  return `| ${h.host} | ${state} |`;
};
const cite = (g: { sources: string[] }) => (g.sources.length ? ` Sources: ${[...new Set(g.sources)].filter(s => sources[s]).map(s => `[${sources[s]!.title}](${sources[s]!.url})`).join('; ')}.` : '');

const own = results.filter(r => r.kind === 'own');
const vendors = results.filter(r => r.kind === 'vendor');
const L: string[] = [];
L.push('# Post-quantum readiness report', '', `Checked on ${checked_on}.`, '');
L.push(summary, '');
L.push(`New to post-quantum cryptography? Read the [plain-language guide to post-quantum readiness](${GUIDE}) first.`, '');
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
  if (!r.ready && r.hostsChecked) L.push(`[Fix checklist for ${r.domain}](${checklistUrl(r)}): the engineer steps for the gaps above.`, '');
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

// Beyond the website: extra hosts, SSH and mail. Not part of the score.
const extra = beyond?.extra ?? [];
const bFindings = beyond?.findings ?? [];
const RESULT: Record<string, string> = { hybrid: 'Hybrid ML-KEM key exchange, TLS 1.3', classical: 'TLS 1.3, classical key exchange only', tls12_only: 'TLS 1.2 or older only', mlkem: 'Offers ML-KEM hybrid key exchange (mlkem768x25519-sha256)', sntrup: 'Offers sntrup761x25519 hybrid only', no_starttls: 'No STARTTLS, mail is not encrypted in transit' };
const res = (x: { status: string; detail: string }) => RESULT[x.status] ?? `Not tested (${x.detail.charAt(0).toLowerCase()}${x.detail.slice(1)})`;
if (extra.length || mail.length) {
  L.push('## Beyond the website', '', 'These checks are not part of the score above. They look at mail for your domains and at any extra hosts you listed.', '');
  if (mail.length) L.push('**Mail (STARTTLS on port 25)**', '', '| Domain | Mail server | Result |', '|---|---|---|', ...mail.map(m => `| ${m.domain} | ${m.host ?? 'none'} | ${res(m)} |`), '');
  const tlsX = extra.filter(x => x.kind === 'tls');
  const sshX = extra.filter(x => x.kind === 'ssh');
  if (tlsX.length) L.push('**Extra hosts (TLS)**', '', '| Host | Result |', '|---|---|', ...tlsX.map(x => `| ${x.host}:${x.port} | ${res(x)} |`), '');
  if (sshX.length) L.push('**SSH servers (key exchange offered, no login)**', '', '| Host | Server | Result |', '|---|---|---|', ...sshX.map(x => `| ${x.host}:${x.port} | ${x.banner ? x.banner.replace(/^SSH-2\.0-/, '') : 'unknown'} | ${res(x)} |`), '');
  const fix = bFindings.filter(f => f.severity !== 'low' || f.area === 'ssh').sort((a, b) => sev[a.severity]! - sev[b.severity]!);
  if (fix.length) {
    L.push("**What's missing beyond the website**", '');
    fix.forEach((f, i) => L.push(`${i + 1}. ${f.what}`, `   **Fix:** ${f.fix}${cite(f)}`));
    L.push('');
  } else L.push('Nothing to fix in these checks.', '');
  for (const f of bFindings.filter(f => f.severity === 'low' && f.area !== 'ssh')) L.push(`_Note: ${f.what}_`, '');
}

// Crypto inventory from the source scan.
if (inventory) {
  const inv = inventory.findings ?? [];
  L.push('## Crypto inventory from your code', '',
    'A crypto inventory is a list of where your systems use cryptography that a large quantum computer could break, so you can plan what to change first. NIST IR 8547 and CISA both say to start with one. This part comes from fixed rules over the files in your repositories. It shows the file and line, never the contents.', '');
  for (const [repo, st] of Object.entries(inventory.stats ?? {})) L.push(`- ${repo}: ${st.scanned} files read${st.skipped ? `, ${st.skipped} skipped (too large or unreadable)` : ''}${st.truncated ? ', and the file list was cut short by GitHub' : ''}.`);
  for (const n of inventory.notes ?? []) L.push(`- ${n}`);
  L.push('');
  const rts = (inventory.runtimes ?? []).slice(0, 12);
  if (rts.length) {
    const label: Record<string, string> = { ready: 'Ready', check: 'Check the deployed version', not_ready: 'Not ready', info: 'Depends on OpenSSL' };
    L.push('**Runtimes that decide post-quantum TLS**', '', '| Runtime | Version | Where | Status |', '|---|---|---|---|', ...rts.map(r => `| ${r.runtime} | ${r.version} | ${r.repo}/${r.path}${r.line ? `:${r.line}` : ''} | ${label[r.status] ?? r.status} |`), '');
  }
  if (!inv.length) L.push('No findings: no committed keys, pinned classical TLS settings, classical key generation or outdated runtimes were found by the rules.', '');
  const order = groups?.length ? groups : [{ title: 'Findings', items: inv.map((_, i) => i) }];
  let n = 0;
  for (const g of order) {
    const items = g.items.map(i => inv[i]).filter((f): f is InvFinding => !!f);
    if (!items.length) continue;
    L.push(`**${g.title}**`, '');
    // Same rule and same wording: one line, with every place it occurs.
    const byRule = new Map<string, InvFinding[]>();
    for (const f of items) byRule.set(`${f.rule}|${f.what}`, [...(byRule.get(`${f.rule}|${f.what}`) ?? []), f]);
    for (const fs of byRule.values()) {
      const where = fs.map(f => `${f.repo}/${f.path}${f.line ? `:${f.line}` : ''}`);
      L.push(`${++n}. ${fs[0]!.what} Where: ${where.slice(0, 5).join(', ')}${where.length > 5 ? ` and ${where.length - 5} more` : ''}.`, `   **Fix:** ${fs[0]!.fix}${cite(fs[0]!)}`);
    }
    L.push('');
  }
  if (inventory.total > inv.length) L.push(`_Showing the first ${inv.length} of ${inventory.total} findings._`, '');
  L.push(`Next step: keep this list with an owner for each item, and re-run it when you change runtimes or TLS settings. ${cite({ sources: ['ir8547', 'cisa_inventory'] }).trim()}`, '');
}

L.push('## What this check covers', '',
  'Ready means every checked host agrees the hybrid key exchange over TLS 1.3 and the company publishes a clear statement of what it supports or plans. The score out of 100 uses the same weights as the free Webcrawl checker: 60 for hybrid key exchange, 20 for TLS 1.3 and 20 for a published statement.',
  '',
  'It tests whether each public host agrees a hybrid post-quantum key exchange (X25519MLKEM768, which combines classical X25519 with ML-KEM-768 from NIST FIPS 203) over TLS 1.3, and whether the company publishes a post-quantum statement. That protects traffic recorded today from being decrypted later by a quantum computer.',
  '',
  'The score does not cover certificates and digital signatures, VPNs, databases, data at rest or systems behind your firewall. Mail, SSH, extra hosts and your source code are covered only by the optional checks, reported apart from the score. A handshake shows one client, one host and one moment, and a host behind a CDN shows the CDN edge, not the server behind it. "Not found" for a statement means our search did not return one, not that none exists.',
  '',
  `Dates to plan around: NIST IR 8547 (final, October 2026) says quantum-vulnerable public-key cryptography will be deprecated after 2030 and disallowed after 2035.`, '',
  `For a full cited report on one domain, run the free checker at ${CHECKER}.`, '');
const used = new Set(results.flatMap(r => r.gaps.flatMap(g => g.sources)).concat(['fips203', 'ir8547', 'rfc10024'], bFindings.flatMap(f => f.sources), (inventory?.findings ?? []).flatMap(f => f.sources), inventory ? ['cisa_inventory'] : []).filter(s => sources[s]));
L.push('## Sources', '', ...[...used].map(s => `- [${sources[s]!.title}](${sources[s]!.url})`), '');
if (warnings?.length) L.push('## Notes on your input', '', ...warnings.map(w => `- ${w}`), '');
const markdown = L.join('\n').replace(/[\u2014\u2013]/g, ',');

const slackLines = [`*Post-quantum readiness report* (${checked_on})`, summary, ''];
for (const r of results) {
  slackLines.push(`${r.verdict === 'Ready' ? ':white_check_mark:' : r.verdict === 'Not ready' ? ':x:' : ':grey_question:'} *${r.kind === 'vendor' ? r.name : r.domain}*: ${r.headline}`);
  const top = r.gaps.filter(g => g.severity === 'high').slice(0, 3);
  for (const g of top) slackLines.push(`   • ${g.what}`);
  if (!r.ready && r.hostsChecked) slackLines.push(`   <${checklistUrl(r)}|Fix checklist>`);
}
const bHigh = bFindings.filter(f => f.severity !== 'low').length;
if (beyond && (extra.length || mail.length)) slackLines.push(`Beyond the website: ${bHigh ? `${bHigh} ${bHigh === 1 ? 'thing' : 'things'} to fix` : 'nothing to fix'} (mail${extra.length ? ', extra hosts' : ''}).`);
if (inventory) slackLines.push(`Crypto inventory: ${inventory.total} ${inventory.total === 1 ? 'finding' : 'findings'} in ${Object.keys(inventory.stats ?? {}).length} ${Object.keys(inventory.stats ?? {}).length === 1 ? 'repository' : 'repositories'}.`);
slackLines.push('', `New to this? <${GUIDE}|Plain-language guide>. Full cited report on one domain: ${CHECKER}`);
const slack = slackLines.join('\n').replace(/[\u2014\u2013]/g, ',').slice(0, 3800);

const result = { markdown, slack };
