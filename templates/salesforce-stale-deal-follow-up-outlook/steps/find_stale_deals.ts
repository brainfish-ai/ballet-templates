const { days_stale } = input_data as { days_stale: number };

const sf = await metaphor.integration('salesforce', 'query');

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

const result_query = await sf.query(query);
const stale_deals = (result_query.records || []).map((opp: Record<string, unknown>) => ({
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
