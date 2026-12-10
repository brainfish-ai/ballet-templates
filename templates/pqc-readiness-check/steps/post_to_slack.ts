const { slack_channel, text } = input_data as { slack_channel?: string; text: string };

let result: { sent: boolean; reason?: string; channel?: string; ts?: string } = {
  sent: false,
  reason: 'No Slack channel set, so the report is only in the run output',
};

if (slack_channel && String(slack_channel).trim()) {
  const res = await metaphor.integration('slack_bot', 'messages.send', { channel: slack_channel, text });
  if (!res.ok) throw new Error(`Slack post failed: ${res.error?.message ?? JSON.stringify(res.error)}`);
  result = { sent: true, channel: slack_channel, ts: res.data?.ts };
}
