const { opportunity, terms } = input_data as { 
  opportunity: Record<string, unknown> | null;
  terms: Record<string, unknown>;
};

if (!opportunity) {
  const result = { approved: false, reason: 'No matching opportunity found' };
  return;
}

const summary = `Contract signed for ${opportunity.name}!\n\nExtracted terms:\n` +
  `Start Date: ${terms.start_date}\n` +
  `End Date: ${terms.end_date}\n` +
  `Contract Value: $${terms.contract_value}\n` +
  `Renewal Terms: ${terms.renewal_terms}\n\n` +
  `Approve to update Salesforce opportunity ${opportunity.id} to Closed Won and write contract terms?`;

const approved = await metaphor.waitForInput({
  message: summary,
  schema: {
    type: 'object',
    properties: {
      proceed: { type: 'boolean', description: 'Approve Salesforce update' },
    },
    required: ['proceed'],
  },
});

const result = { approved: approved.proceed };
