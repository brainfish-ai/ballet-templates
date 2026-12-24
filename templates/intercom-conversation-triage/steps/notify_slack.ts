const { redacted, slack_channel } = input_data as {
  redacted: Array<{
    id: string;
    title: string;
    text: string;
    contact_name: string;
    triage: { urgency: string; churn_risk: string; category: string; summary: string; suggested_action: string };
    needs_slack: boolean;
  }>;
  slack_channel: string;
};

const flagged = (redacted ?? []).filter((item) => item.needs_slack);
let result: Record<string, unknown>;

if (flagged.length === 0) {
  result = { posted: false, count: 0, reason: 'No high urgency or high churn-risk conversations' };
} else {
  const text = [
    `*Intercom triage*: ${flagged.length} conversation(s) need attention`,
    ...flagged.map((item) =>
      [
        `• #${item.id} · ${item.triage.category} · urgency ${item.triage.urgency} · churn ${item.triage.churn_risk}`,
        `  ${item.title || '(no title)'}`,
        `  ${item.triage.summary}`,
        `  Next: ${item.triage.suggested_action}`,
        `  Redacted excerpt: ${item.text.slice(0, 280)}`,
      ].join('\n'),
    ),
  ].join('\n\n');

  const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
    channel: slack_channel,
    text,
  });
  if (!slackResult.ok) {
    throw new Error(`Slack triage post failed: ${slackResult.error?.message ?? 'unknown error'}`);
  }

  result = {
    posted: true,
    count: flagged.length,
    slack_ts: slackResult.data?.ts ?? null,
  };
}
