const { approved_updates } = input_data as { approved_updates: Array<Record<string, unknown>> };

if (approved_updates.length === 0) {
  const result = { updated: 0 };
  return;
}

for (const deal of approved_updates) {
  const res = await metaphor.integration('salesforce', 'records.update', {
    sobject: 'Opportunity',
    id: String(deal.id),
    fields: {
      Risk_Score__c: deal.risk_score,
      Risk_Reason__c: deal.risk_reason,
    },
  });
  if (!res.ok) {
    throw new Error(`Salesforce update failed for ${deal.id}: ${res.error?.message ?? 'unknown error'}`);
  }
}

const result = { updated: approved_updates.length };
