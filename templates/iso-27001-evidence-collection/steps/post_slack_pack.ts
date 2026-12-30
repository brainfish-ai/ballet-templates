const { github, cloud, summaries, slack_channel, quarter_label } = input_data as {
  github: { totals?: { repos?: number; dependabot_open?: number; code_scanning_open?: number } };
  cloud: { control_count?: number };
  summaries: Array<{ control_id?: string; title?: string; summary?: string }>;
  slack_channel: string;
  quarter_label?: string;
};

const label = quarter_label || new Date().toISOString().slice(0, 7);
const summaryLines = (summaries || [])
  .slice(0, 8)
  .map((item) => `• ${item.control_id ?? 'Annex A'} ${item.title ?? ''}: ${item.summary ?? ''}`.trim())
  .join('\n');

const text = `*ISO 27001 evidence pack (${label})*
GitHub repos: ${github.totals?.repos ?? 0}
Dependabot open: ${github.totals?.dependabot_open ?? 0}
Code scanning open: ${github.totals?.code_scanning_open ?? 0}
Cloud evidence objects: ${cloud.control_count ?? 0}

*Draft Annex A summaries (AI, not authoritative):*
${summaryLines || 'No summaries drafted'}

Ballet run history is the evidence trail for this ISO 27001 collection.`;

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack evidence pack failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  channel: slack_channel,
  ts: slackResult.data?.ts ?? null,
  summary_count: (summaries || []).length,
};