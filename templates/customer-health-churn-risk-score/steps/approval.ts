const { scored_accounts } = input_data as { scored_accounts: Array<Record<string, unknown>> };

const atRisk = scored_accounts.filter((s) => Number(s.health_score) < 70);

const summary = `Review ${scored_accounts.length} account health score(s) before CRM writeback.

${scored_accounts.map((s) =>
  `  - ${s.account_name}: ${s.health_score}/100 (${s.health_status})\n    ${s.explanation || s.risk_notes}`,
).join('\n\n')}

${atRisk.length > 0
  ? `${atRisk.length} account(s) are Watch / At Risk / Critical.`
  : 'All accounts are in the Healthy range.'}

Approve to write Health_Score__c, Health_Status__c, and Risk_Notes__c to Salesforce.`;

const decision = await metaphor.waitForInput({
  prompt: 'Approve CRM health score writeback',
  details: summary,
  schema: {
    type: 'object',
    properties: {
      proceed: { type: 'boolean', description: 'Approve writing health scores to the CRM' },
    },
    required: ['proceed'],
  },
});

const result = {
  approved_accounts: decision.proceed ? scored_accounts : [],
};
