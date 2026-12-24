const { slack_channel, account, opportunity, risk, brief } = input_data as {
  slack_channel: string;
  account: Record<string, unknown>;
  opportunity: Record<string, unknown> | null;
  risk: { level?: string; flags?: Array<{ code?: string; severity?: string; detail?: string }> };
  brief: { headline?: string; sentiment?: string; brief?: string; talking_points?: string[] };
};

const flagLines = (risk.flags || [])
  .map((flag) => `• [${flag.severity}] ${flag.code}: ${flag.detail}`)
  .join('\n');
const talking = (brief.talking_points || []).map((point) => `• ${point}`).join('\n');

const text = `*Renewal brief: ${account.name}*
Risk: ${risk.level || 'unknown'} | Sentiment: ${brief.sentiment || 'mixed'}
Opportunity: ${opportunity?.name || 'none'} | Close: ${opportunity?.close_date || 'n/a'} | Amount: ${opportunity?.amount ?? 'n/a'}
Owner: ${opportunity?.owner_name || account.owner_name || 'n/a'}

${brief.headline || ''}

${brief.brief || ''}

*Risk flags (deterministic)*
${flagLines || 'No risk flags'}

*Talking points*
${talking || 'None'}

This brief is internal. Confirm outreach with the account owner.`;

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack post failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  channel: slack_channel,
  ts: slackResult.data?.ts ?? null,
  risk_level: risk.level ?? null,
};
