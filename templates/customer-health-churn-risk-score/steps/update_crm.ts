const { approved_accounts } = input_data as { approved_accounts: Array<Record<string, unknown>> };

if (approved_accounts.length === 0) {
  const result = { updated: 0 };
  return;
}

const sf = await metaphor.integration('salesforce', 'update');

for (const account of approved_accounts) {
  await sf.update('Account', {
    Id: account.id,
    Health_Score__c: account.health_score,
    Health_Status__c: account.health_status,
    Risk_Notes__c: account.risk_explanation || '',
  });
}

const result = { updated: approved_accounts.length };
