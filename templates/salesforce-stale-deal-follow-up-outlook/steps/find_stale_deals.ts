const { days_stale } = input_data as { days_stale: number };

const cutoffDate = new Date();
cutoffDate.setDate(cutoffDate.getDate() - days_stale);
const cutoffStr = cutoffDate.toISOString().split('T')[0];

const query = `
  SELECT Id, Name, StageName, Amount, CloseDate, 
         Account.Name, Account.Industry, Owner.Email,
         LastActivityDate, Description
  FROM Opportunity
  WHERE IsClosed = false
  AND LastActivityDate < ${cutoffStr}
  ORDER BY Amount DESC
  LIMIT 20
`;

const res = await metaphor.integration('salesforce', 'query', { soql: query });
if (!res.ok) {
  throw new Error(`Salesforce query failed: ${res.error?.message ?? 'unknown error'}`);
}
const stale_deals = ((res.data as { records?: unknown[] })?.records || []).map((opp: Record<string, unknown>) => ({
  id: opp.Id,
  name: opp.Name,
  stage: opp.StageName,
  amount: opp.Amount,
  close_date: opp.CloseDate,
  account_name: (opp.Account as Record<string, unknown>)?.Name,
  account_industry: (opp.Account as Record<string, unknown>)?.Industry,
  owner_email: (opp.Owner as Record<string, unknown>)?.Email,
  last_activity: opp.LastActivityDate,
  description: opp.Description,
}));

const result = { stale_deals, count: stale_deals.length };
