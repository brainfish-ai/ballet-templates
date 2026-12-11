const { approved } = input_data as { approved: Array<Record<string, unknown>> };

if (approved.length === 0) {
  const result = { updated: 0 };
  return;
}

for (const account of approved) {
  const res = await metaphor.integration('salesforce', 'records.update', {
    sobject: 'Account',
    id: String(account.account_id),
    fields: {
      Churn_Risk_Score__c: account.risk_score,
      Churn_Risk_Level__c: account.risk_level,
      Last_Scored_Date__c: new Date().toISOString().split('T')[0],
    },
  });

  if (!res.ok) {
    throw new Error(`Salesforce update failed for ${account.account_name}: ${res.error?.message ?? 'unknown error'}`);
  }
}

const result = { updated: approved.length };
