const { scored_deals } = input_data as { scored_deals: Array<Record<string, unknown>> };

if (scored_deals.length === 0) {
  const result = { posted: false };
  return;
}

const message = `🚨 ${scored_deals.length} at-risk deals need attention:\n\n` +
  scored_deals
    .sort((a: Record<string, unknown>, b: Record<string, unknown>) => Number(b.risk_score) - Number(a.risk_score))
    .map((d: Record<string, unknown>) => 
      `• *${d.name}* (Risk: ${d.risk_score}/10) - ${d.risk_reason} - Owner: ${d.owner_email}`
    )
    .join('\n');

const res = await metaphor.integration('slack_bot', 'messages.send', {
  channel: '#sales-pipeline',
  text: message,
});

if (!res.ok) {
  throw new Error(`Slack post failed: ${res.error?.message ?? 'unknown error'}`);
}

const result = { posted: true };
