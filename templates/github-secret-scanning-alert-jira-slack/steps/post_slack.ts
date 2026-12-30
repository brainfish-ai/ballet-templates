const { slack_channel, evidence, summary } = input_data as {
  slack_channel: string;
  evidence: { totals?: { repos?: number; open_alerts?: number } };
  summary: {
    total_open?: number;
    by_secret_type?: Record<string, number>;
    samples?: Array<{ repo: string; secret_type: string; path: string | null; html_url: string | null }>;
  };
};

const types = Object.entries(summary.by_secret_type || {})
  .map(([k, v]) => `${k}: ${v}`)
  .join(', ');

const sampleLines = (summary.samples || [])
  .slice(0, 8)
  .map(
    (s) =>
      `• ${s.repo} ${s.secret_type}${s.path ? ` @ ${s.path}` : ''}${s.html_url ? ` <${s.html_url}>` : ''}`,
  )
  .join('\n');

const text = `*GitHub secret scanning alerts*
Open alerts: ${summary.total_open ?? evidence.totals?.open_alerts ?? 0} across ${evidence.totals?.repos ?? 0} repos

By secret_type: ${types || 'none'}

${sampleLines || 'No open alerts.'}

Metadata only. No secret values are posted. Approve Jira tickets in Ballet Studio.`;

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
};