const { submission, score, explanation, slack_channel } = input_data as {
  submission: { email: string; name?: string | null; company?: string | null; contact_url?: string | null };
  score: { score: number; high_risk: boolean; signals: string[] };
  explanation: { text: string; recommended_action: string };
  slack_channel: string;
};

let result: Record<string, unknown>;

if (!score.high_risk) {
  result = {
    posted: false,
    skipped: true,
    reason: 'not high risk',
  };
} else {
  const text = [
    '*HubSpot signup abuse alert (HIGH RISK)*',
    `Email: ${submission.email}`,
    submission.name ? `Name: ${submission.name}` : null,
    submission.company ? `Company: ${submission.company}` : null,
    `Score: ${score.score}/100`,
    `Signals: ${(score.signals || []).join(', ') || 'none'}`,
    `AI explanation: ${explanation.text || 'n/a'}`,
    `Recommended: ${explanation.recommended_action || 'review'}`,
    submission.contact_url ? `Contact: ${submission.contact_url}` : null,
    '',
    'Ballet run history records this alert and any approved HubSpot writeback.',
  ]
    .filter(Boolean)
    .join('\n');

  const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
    channel: slack_channel,
    text,
  });

  if (!slackResult.ok) {
    throw new Error(`Slack abuse alert failed: ${slackResult.error?.message ?? 'unknown error'}`);
  }

  result = {
    posted: true,
    skipped: false,
    channel: slack_channel,
    ts: slackResult.data?.ts ?? null,
  };
}