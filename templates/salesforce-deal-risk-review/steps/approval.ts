const { scored_deals } = input_data as { scored_deals: Array<Record<string, unknown>> };

const summary = `${scored_deals.length} at-risk deals require Salesforce update approval.\n\n` +
  scored_deals.map((d: Record<string, unknown>) => 
    `${d.name} (Risk: ${d.risk_score}/10) - ${d.risk_reason}`
  ).join('\n');

const approved = await metaphor.waitForInput({
  prompt: 'Review at-risk deals before Salesforce update',
  details: summary,
  schema: {
    type: 'object',
    properties: {
      proceed: { type: 'boolean', description: 'Approve Salesforce updates' },
    },
    required: ['proceed'],
  },
});

const result = {
  approved_updates: approved.proceed ? scored_deals : [],
};
