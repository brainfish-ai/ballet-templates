const { scored_accounts } = input_data as { scored_accounts: Array<Record<string, unknown>> };

const at_risk = scored_accounts.filter((a: Record<string, unknown>) => a.health_status !== 'Healthy');

if (at_risk.length === 0) {
  const result = { posted: false };
  return;
}

const slack = await metaphor.integration('slack_bot', 'postMessage');

const message = `🚨 ${at_risk.length} at-risk customer accounts need attention:\n\n` +
  at_risk
    .sort((a: Record<string, unknown>, b: Record<string, unknown>) => Number(a.health_score) - Number(b.health_score))
    .map((a: Record<string, unknown>) => 
      `• *${a.name}* (Health: ${a.health_score}/100 - ${a.health_status}) - ${a.risk_explanation} - CSM: ${a.csm || 'Unassigned'}`
    )
    .join('\n');

await slack.postMessage({
  channel: '#customer-health',
  text: message,
});

const result = { posted: true };
