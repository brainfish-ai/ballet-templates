// An agent puts the gaps in priority order and writes a short plain-English summary. Code checks every id it returns.
const { results } = input_data as {
  results: { id: string; name: string; kind: string; verdict: string; score: number; headline: string; gaps: { id: string; severity: string; host: string | null; what: string }[] }[];
};

const rank = { high: 0, medium: 1, low: 2 } as const;
const flat = results.flatMap(r => r.gaps.filter(g => g.severity !== 'low').map(g => ({ key: `${r.id}|${g.id}`, entity: r.name, kind: r.kind, severity: g.severity, what: g.what })));
const fallback = [...flat].sort((a, b) => (rank as any)[a.severity] - (rank as any)[b.severity]).slice(0, 5).map(g => g.key);

const facts = results.map(r => `- ${r.name} (${r.kind === 'vendor' ? 'vendor' : 'your domain'}): ${r.verdict}, score ${r.score}/100. ${r.headline}`).join('\n');
const gapLines = flat.map(g => `[${g.key}] (${g.severity}) ${g.entity}: ${g.what}`).join('\n');

const ownRes = results.filter(r => r.kind !== 'vendor');
const venRes = results.filter(r => r.kind === 'vendor');
const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
const readyOwn = ownRes.filter(r => r.verdict === 'Ready').length;
const readyVen = venRes.filter(r => r.verdict === 'Ready').length;
// The counts sentence is written by code so the numbers are always right.
let counts = ownRes.length > 0 ? `${readyOwn} of your ${n(ownRes.length, 'domain is', 'domains are')} ready` : '';
if (venRes.length > 0) counts += `${counts ? ', and ' : ''}${readyVen} of ${n(venRes.length, 'vendor is', 'vendors are')} ready`;
counts = counts ? `${counts.charAt(0).toUpperCase()}${counts.slice(1)}.` : '';

let summary = '';
let priority = fallback;
if (flat.length > 0) {
  try {
    const res: any = await metaphor.agent('pq-readiness-advisor', {
      prompt: `Results:\n${facts}\n\nGaps, each with its key in square brackets:\n${gapLines}`,
    });
    let parsed: any = res;
    if (typeof res === 'string' || (typeof res?.text === 'string' && typeof res?.summary !== 'string')) {
      const m = String(typeof res === 'string' ? res : res.text).match(/\{[\s\S]*\}/);
      try {
        parsed = m ? JSON.parse(m[0]) : {};
      } catch {
        parsed = {};
      }
    }
    const valid = new Set(flat.map(g => g.key));
    const picked = (Array.isArray(parsed?.priority) ? parsed.priority : []).map(String).filter((k: string) => valid.has(k));
    const unique = Array.from(new Set<string>(picked)).slice(0, 5);
    if (unique.length > 0) priority = unique;
    if (typeof parsed?.summary === 'string') summary = parsed.summary.replace(/[\u2014\u2013]/g, ',').trim();
  } catch {
    // Fall back to severity order and the plain summary below.
  }
}
if (!summary) summary = flat.length === 0 ? 'No gaps were found.' : 'The gaps that matter most are listed first below.';
summary = `${counts} ${summary}`.trim();

const result = { summary, priority: priority.map(k => { const [entity, gap] = k.split('|'); return { entity, gap }; }) };
