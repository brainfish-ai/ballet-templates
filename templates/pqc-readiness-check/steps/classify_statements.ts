// Labels each quote. An agent decides whose position a quote describes; plain rules then decide plan or support
// versus a mention, using the same keywords as the free Webcrawl checker so the scores line up.
// The quote text and link always come from the pages we read.
const { statements } = input_data as { statements: Record<string, { quotes: { url: string; quote: string }[] }> };

type Label = 'plan_or_support' | 'mention_only' | 'not_relevant';
type Whose = 'own' | 'other' | 'not_relevant';

// A statement that says something is planned, or already done, counts as a plan or support statement.
const PLAN = /\b(will|plans? to|planning|roadmap|working (on|towards)|exploring|evaluat\w+|intend\w*|in the process|upcoming|expects?|migrat\w+|prepar\w+|timeline|by (the end of )?(20\d\d|Q[1-4]))\b/i;
const DONE = /\b(now|already|currently|today|has|have|is|are)\b[^.]{0,60}\b(support\w*|enabled?|available|deployed|default|rolled out|uses?|using|offers?|protected|negotiat\w+)\b|\b(supports?|enabled|uses|implements|deployed|negotiates?|by default)\b/i;
const byRule = (quote: string): Label => (PLAN.test(quote) || DONE.test(quote) ? 'plan_or_support' : 'mention_only');

const lines: { id: string; i: number }[] = [];
const text: string[] = [];
for (const [id, s] of Object.entries(statements)) {
  (s.quotes ?? []).forEach((q, i) => {
    lines.push({ id, i });
    text.push(`${lines.length}. [${id.replace(/^[a-z]+:/, '')}] ${q.quote}`);
  });
}

// Until the agent answers, every quote counts as the company's own words.
const whose: Record<string, Whose[]> = {};
for (const id of Object.keys(statements)) whose[id] = (statements[id]!.quotes ?? []).map(() => 'own' as Whose);
let judged = 0;

if (text.length > 0) {
  try {
    const res: any = await metaphor.agent('pq-statement-reviewer', {
      prompt: `Quotes found on each company's own website, numbered. The company is in square brackets.\n\n${text.slice(0, 60).join('\n')}`,
    });
    let parsed: any = res;
    if (typeof res === 'string' || (typeof res?.text === 'string' && !Array.isArray(res?.labels))) {
      const m = String(typeof res === 'string' ? res : res.text).match(/\{[\s\S]*\}/);
      try {
        parsed = m ? JSON.parse(m[0]) : {};
      } catch {
        parsed = {};
      }
    }
    for (const l of Array.isArray(parsed?.labels) ? parsed.labels : []) {
      const n = Number(l?.n);
      const w = l?.label as Whose;
      if (Number.isInteger(n) && n >= 1 && n <= lines.length && ['own', 'other', 'not_relevant'].includes(w)) {
        const { id, i } = lines[n - 1]!;
        whose[id]![i] = w;
        judged++;
      }
    }
  } catch {
    // Without the agent, the keyword rules alone decide.
  }
}

const classified: Record<string, { quote: string; url: string; title: string; date: string | null; label: Label; whose: Whose }[]> = {};
for (const [id, s] of Object.entries(statements)) {
  classified[id] = (s.quotes ?? []).map((q: any, i: number) => {
    const w = whose[id]![i]!;
    const label: Label = w === 'not_relevant' ? 'not_relevant' : w === 'other' ? 'mention_only' : byRule(q.quote);
    return { ...q, label, whose: w };
  });
}

const result = { classified, judged, total: text.length };
