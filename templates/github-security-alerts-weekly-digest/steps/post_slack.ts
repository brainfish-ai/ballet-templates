const { slack_channel, evidence, summary, digest, week_label } = input_data as {
  slack_channel: string;
  evidence: { totals?: { repos?: number; dependabot_open?: number; code_scanning_open?: number } };
  summary: {
    critical_or_high?: number;
    dependabot_severity?: Record<string, number>;
    code_scanning_severity?: Record<string, number>;
  };
  digest: { headline?: string; digest?: string; priorities?: string[] };
  week_label?: string;
};

const label = week_label || new Date().toISOString().slice(0, 10);
const priorities = (digest.priorities || []).map((item) => `• ${item}`).join('\n');
const dep = summary.dependabot_severity || {};
const scan = summary.code_scanning_severity || {};

const text = `*GitHub security digest (${label})*
${digest.headline || ''}

Repos: ${evidence.totals?.repos ?? 0}
Dependabot open: ${evidence.totals?.dependabot_open ?? 0} (critical ${dep.critical ?? 0}, high ${dep.high ?? 0})
Code scanning open: ${evidence.totals?.code_scanning_open ?? 0} (critical ${scan.critical ?? 0}, high ${scan.high ?? 0})
Critical or high: ${summary.critical_or_high ?? 0}

${digest.digest || ''}

*Priorities*
${priorities || 'None'}

Severity counts are computed in code. The AI digest is a summary only.`;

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
