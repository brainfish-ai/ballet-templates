const { approved_updates } = input_data as { approved_updates: Array<Record<string, unknown>> };

if (approved_updates.length === 0) {
  const result = { updated: 0 };
  return;
}

const sf = await metaphor.integration('salesforce', 'update');

for (const deal of approved_updates) {
  await sf.update('Opportunity', {
    Id: deal.id,
    Risk_Score__c: deal.risk_score,
    Risk_Reason__c: deal.risk_reason,
  });
}

const result = { updated: approved_updates.length };
