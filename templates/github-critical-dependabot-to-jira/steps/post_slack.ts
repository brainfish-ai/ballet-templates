const { slack_channel, evidence, filtered } = input_data as {
  slack_channel: string;
  evidence: { totals?: { repos?: number; dependabot_open?: number } };
  filtered: {
    critical_count: number;
    high_count: number;
    critical: Array<{ repo: string; package?: string | null; summary?: string | null }>;
  };
};

const samples = (filtered.critical || [])
  .slice(0, 8)
  .map((a) => `• ${a.repo}: ${a.package ?? 'package'} ${a.summary ?? ''}`.trim())
  .join('\n');

const text = `*GitHub Dependabot critical digest*
Repos scanned: ${evidence.totals?.repos ?? 0}
Open alerts: ${evidence.totals?.dependabot_open ?? 0}
Critical: ${filtered.critical_count ?? 0}
High: ${filtered.high_count ?? 0}

*Critical samples*
${samples || 'None'}

Approve Jira tickets in Studio before issues are created.`;

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack digest post failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  channel: slack_channel,
  ts: slackResult.data?.ts ?? null,
};