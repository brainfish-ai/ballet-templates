const { slack_channel, reports, scoring, verdict } = input_data as {
  slack_channel: string;
  reports: Array<{ message_id: string; subject?: string }>;
  scoring: {
    summary?: { high?: number; medium?: number; low?: number; count?: number };
    scored?: Array<{ message_id: string; band: string; risk_score: number }>;
  };
  verdict: { summary?: string; recommended_actions?: string[] };
};

const summary = scoring.summary || {};
const scoredRows = scoring.scored || [];
const lines = (reports || []).map((r) => {
  const row = scoredRows.find((s) => s.message_id === r.message_id);
  return `• ${r.subject || r.message_id} (${row?.band ?? '?'}, score ${row?.risk_score ?? '?'})`;
});

const actions = (verdict.recommended_actions || []).map((a) => `• ${a}`).join('\n');

const text = `*Outlook phishing triage*
${verdict.summary || 'Batch ready for review'}

Reports: ${summary.count ?? reports.length} (high ${summary.high ?? 0}, medium ${summary.medium ?? 0}, low ${summary.low ?? 0})

${lines.join('\n')}

*Recommended actions*
${actions || 'None'}

Approve reporter replies in Ballet Studio before this automation emails anyone.`;

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack alert failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  channel: slack_channel,
  ts: slackResult.data?.ts ?? null,
  alerted_at: new Date().toISOString(),
};