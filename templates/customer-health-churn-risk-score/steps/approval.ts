const { scored } = input_data as { scored: Array<Record<string, unknown>> };

const highRisk = scored.filter((s: Record<string, unknown>) => Number(s.risk_score) >= 70);

if (highRisk.length === 0) {
  const result = { approved: scored };
  return;
}

const summary = `${highRisk.length} accounts scored at HIGH or CRITICAL churn risk:

${highRisk.map((s: Record<string, unknown>) => 
  `  - ${s.account_name}: ${s.risk_score}/100 (${s.risk_level})\n    Reasoning: ${s.reasoning}`
).join('\n\n')}

Approve to update Salesforce with these scores and alert the CS team.`;

const approved = await metaphor.waitForInput({
  prompt: 'Review high-risk churn scores',
  details: summary,
  schema: {
    type: 'object',
    properties: {
      proceed: { type: 'boolean', description: 'Approve updates and alerts' },
    },
    required: ['proceed'],
  },
});

const result = { approved: approved.proceed ? scored : [] };
