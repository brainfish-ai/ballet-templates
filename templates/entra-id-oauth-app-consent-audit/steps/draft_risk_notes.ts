const { scored, summary } = input_data as {
  scored: Array<Record<string, unknown>>;
  summary: Record<string, unknown>;
};

const flagged = (scored || []).filter((g) => Boolean((g as { flagged?: boolean }).flagged));
const context = {
  summary,
  grants: flagged.slice(0, 40),
};

let headline = `${flagged.length} flagged OAuth grant(s) of ${scored.length} reviewed.`;
let grant_notes: Array<{ grant_id: string; note: string }> = flagged.slice(0, 10).map((g) => ({
  grant_id: String((g as { grant_id?: string }).grant_id ?? ''),
  note: `Risk flags: ${((g as { risk_flags?: string[] }).risk_flags || []).join(', ') || 'review'}`,
}));
let priorities = ['Review admin-consent grants with high-risk scopes first.'];
let used_agent = false;

try {
  const res = await metaphor.agent('oauth-consent-risk-writer', {
    prompt: `OAuth consent audit context (JSON):\n${JSON.stringify(context).slice(0, 30000)}`,
  });
  if (res?.headline) headline = String(res.headline);
  if (Array.isArray(res?.grant_notes)) grant_notes = res.grant_notes as typeof grant_notes;
  if (Array.isArray(res?.priorities)) priorities = res.priorities as string[];
  used_agent = true;
} catch {
  // Optional AI: keep deterministic fallback notes.
}

const packet = {
  generated_at: new Date().toISOString(),
  summary,
  headline,
  grant_notes,
  priorities,
  grants: flagged,
  grant_count: flagged.length,
  used_agent,
};

const result = { packet };