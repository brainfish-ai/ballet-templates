// An agent groups the source scan findings and puts them in order. Code checks every number it returns,
// and the findings themselves (what, where, fix, sources) always come from the fixed rules.
const { findings } = input_data as {
  findings: { id: string; severity: string; category: string; rule: string; repo: string; path: string; line: number | null; what: string }[];
};

const rank: Record<string, number> = { high: 0, medium: 1, low: 2 };
const LABELS: Record<string, string> = { key_material: 'Keys and certificates in the code', runtime: 'Runtimes and libraries', tls_config: 'Settings that hold back TLS', key_generation: 'Keys the code creates' };
const fallback = () => {
  const order = ['key_material', 'runtime', 'tls_config', 'key_generation'];
  return order
    .map(c => ({ title: LABELS[c]!, items: findings.map((f, i) => (f.category === c ? i : -1)).filter(i => i >= 0).sort((a, b) => rank[findings[a]!.severity]! - rank[findings[b]!.severity]!) }))
    .filter(g => g.items.length);
};

let groups = fallback();
let byAgent = false;
if (findings.length > 1) {
  try {
    const lines = findings.map((f, i) => `${i + 1}. (${f.severity}, ${f.category}) ${f.repo} ${f.path}${f.line ? `:${f.line}` : ''}: ${f.what}`).join('\n');
    const res: any = await metaphor.agent('pq-inventory-prioritiser', { prompt: `Findings from a source code scan, numbered:\n\n${lines.slice(0, 20000)}` });
    let parsed: any = res;
    if (typeof res === 'string' || (typeof res?.text === 'string' && !Array.isArray(res?.groups))) {
      const m = String(typeof res === 'string' ? res : res.text).match(/\{[\s\S]*\}/);
      try { parsed = m ? JSON.parse(m[0]) : {}; } catch { parsed = {}; }
    }
    const used = new Set<number>();
    const out: { title: string; items: number[] }[] = [];
    for (const g of Array.isArray(parsed?.groups) ? parsed.groups : []) {
      const title = String(g?.title ?? '').replace(/\s*[\u2014\u2013]\s*/g, ', ').trim().slice(0, 80);
      const items: number[] = [...new Set<number>((Array.isArray(g?.items) ? g.items : []).map((n: any) => Number(n) - 1))].filter((i: number) => Number.isInteger(i) && i >= 0 && i < findings.length && !used.has(i));
      items.forEach((i: number) => used.add(i));
      if (title && items.length) out.push({ title, items });
    }
    // Anything the agent left out goes into a last group, so no finding is lost.
    const rest = findings.map((_, i) => i).filter(i => !used.has(i));
    if (rest.length) out.push({ title: 'Other findings', items: rest });
    if (out.length) { groups = out; byAgent = true; }
  } catch {
    // Keep the fixed grouping.
  }
}

const result = { groups, byAgent };
