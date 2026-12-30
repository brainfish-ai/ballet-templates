const { reports, scoring } = input_data as {
  reports: Array<Record<string, unknown>>;
  scoring: { scored?: Array<Record<string, unknown>> };
};

const scoredRows = scoring.scored || [];
const byId = new Map(scoredRows.map((s) => [String(s.message_id), s]));

const packet = (reports || []).map((r) => {
  const id = String(r.message_id);
  const score = byId.get(id) || {};
  return {
    message_id: id,
    subject: String(r.subject || '').slice(0, 200),
    from: r.from,
    received: r.received,
    risk_score: score.risk_score,
    band: score.band,
    reasons: score.reasons,
    url_count: score.url_count,
    sample_urls: score.sample_urls,
    body_preview: String(r.body_preview || '').slice(0, 800),
  };
});

const prompt = `Draft triage verdicts for these scored Outlook phishing reports only.

Scored batch JSON:
${JSON.stringify({ summary: { count: packet.length }, items: packet }).slice(0, 14000)}

Use risk_score and reasons as authoritative.`;

const response = await metaphor.agent('phishing-triage-analyst', { prompt });

const verdict = {
  summary: String(response?.summary ?? ''),
  items: Array.isArray(response?.items)
    ? response.items.map((item: Record<string, unknown>) => ({
        message_id: String(item.message_id ?? ''),
        disposition: String(item.disposition ?? 'suspicious'),
        analyst_notes: String(item.analyst_notes ?? '').slice(0, 2000),
        suggested_reply_to_reporter: String(item.suggested_reply_to_reporter ?? '').slice(0, 1500),
      }))
    : [],
  recommended_actions: Array.isArray(response?.recommended_actions)
    ? response.recommended_actions.map((a: unknown) => String(a)).slice(0, 8)
    : [],
  drafted_at: new Date().toISOString(),
};

const result = { verdict };