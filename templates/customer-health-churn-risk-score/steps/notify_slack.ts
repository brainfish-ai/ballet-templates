const { approved } = input_data as { approved: Array<Record<string, unknown>> };

const highRisk = approved.filter((s: Record<string, unknown>) => Number(s.risk_score) >= 70);

if (highRisk.length === 0) {
  const result = { alerted: false };
  return;
}

const message = `⚠️ ${highRisk.length} accounts at HIGH churn risk:

${highRisk.map((s: Record<string, unknown>) => 
  `• *${s.account_name}*: ${s.risk_score}/100 (${s.risk_level})\n  ${s.reasoning}`
).join('\n\n')}

CS team should reach out ASAP.`;

const res = await metaphor.integration('slack_bot', 'messages.send', {
  channel: '#customer-success',
  text: message,
});

if (!res.ok) {
  throw new Error(`Slack post failed: ${res.error?.message ?? 'unknown error'}`);
}

const result = { alerted: true, count: highRisk.length };
