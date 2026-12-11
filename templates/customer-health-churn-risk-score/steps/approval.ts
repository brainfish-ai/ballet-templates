const { scored_accounts } = input_data as { scored_accounts: Array<Record<string, unknown>> };

const summary = `${scored_accounts.length} accounts scored. Health score breakdown:\n\n` +
  scored_accounts.map((a: Record<string, unknown>) => 
    `${a.name}: ${a.health_score}/100 (${a.health_status})${a.risk_explanation ? ` - ${a.risk_explanation}` : ''}`
  ).join('\n');

const approved = await metaphor.waitForInput({
  message: summary,
  schema: {
    type: 'object',
    properties: {
      proceed: { type: 'boolean', description: 'Approve CRM updates with health scores' },
    },
    required: ['proceed'],
  },
});

const result = {
  approved_accounts: approved.proceed ? scored_accounts : [],
};
