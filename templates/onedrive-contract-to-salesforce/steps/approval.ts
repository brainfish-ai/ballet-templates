const { opportunities, terms, file } = input_data as { 
  opportunities: Array<Record<string, unknown>>;
  terms: Record<string, unknown>;
  file: Record<string, unknown>;
};

if (opportunities.length === 0) {
  const result = { approved: null, reason: 'No matching opportunity found' };
  return;
}

const summary = `Found ${opportunities.length} matching opportunities for contract "${file.name}".

Extracted terms:
- Value: ${terms.contract_value || 'Not specified'}
- Start: ${terms.start_date || 'Not specified'}
- End: ${terms.end_date || 'Not specified'}
- Payment: ${terms.payment_terms || 'Not specified'}

Opportunities:
${opportunities.map((o: Record<string, unknown>) => `  - ${o.Name} (${o.StageName}, ${o.Amount})`).join('\n')}

Select the opportunity to update with these contract terms.`;

const approved = await metaphor.waitForInput({
  prompt: 'Review contract extraction and select opportunity',
  details: summary,
  schema: {
    type: 'object',
    properties: {
      opportunity_id: { type: 'string', description: 'Salesforce Opportunity ID to update' },
    },
    required: ['opportunity_id'],
  },
});

const result = { approved };
