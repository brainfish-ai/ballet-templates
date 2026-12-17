const { approved_accounts } = input_data as { approved_accounts: Array<Record<string, unknown>> };

if (!approved_accounts || approved_accounts.length === 0) {
  const result = { updated: 0, skipped: true, reason: 'No approved accounts to write back' };
  return;
}

for (const account of approved_accounts) {
  const riskNotes = [account.explanation, account.risk_notes]
    .filter(Boolean)
    .map(String)
    .join('\n\n');

  const res = await metaphor.integration('salesforce', 'records.update', {
    sobject: 'Account',
    id: String(account.account_id),
    fields: {
      Health_Score__c: account.health_score,
      Health_Status__c: account.health_status,
      Risk_Notes__c: riskNotes,
    },
  });

  if (!res.ok) {
    throw new Error(`Salesforce update failed for ${account.account_name}: ${res.error?.message ?? 'unknown error'}`);
  }
}

const result = { updated: approved_accounts.length };
