const { conversation, classification, linear, slack_channel } = input_data as {
  conversation: { id: string; title: string; url: string };
  classification: { label: string; reason: string };
  linear: { created?: boolean; skipped?: boolean; identifier?: string | null; url?: string | null; reason?: string };
  slack_channel: string;
};

const linearLine = linear?.identifier
  ? `Linear ${linear.identifier}${linear.url ? ` ${linear.url}` : ''}`
  : linear?.reason || 'Linear issue was not created';

const text = [
  `Intercom bug escalation for conversation ${conversation.id}`,
  `Title: ${conversation.title}`,
  `Classification: ${classification.label} (${classification.reason})`,
  linearLine,
  conversation.url,
].join('\n');

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack confirmation failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  channel: slack_channel,
  ts: slackResult.data?.ts ?? null,
  linear_identifier: linear?.identifier ?? null,
};
