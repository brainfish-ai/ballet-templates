const { stage_filter } = input_data as { stage_filter: string };

const query = `
  SELECT Id, Name, StageName, CloseDate, Amount, OwnerId, Owner.Email, 
         LastActivityDate, LastModifiedDate, AccountId, Account.Name
  FROM Opportunity
  WHERE StageName = '${stage_filter}'
  AND IsClosed = false
  ORDER BY CloseDate ASC
`;

const res = await metaphor.integration('salesforce', 'query', { soql: query });
if (!res.ok) {
  throw new Error(`Salesforce query failed: ${res.error?.message ?? 'unknown error'}`);
}
const records = (res.data as { records?: unknown[] })?.records || [];

const now = new Date();
const deals = records.map((opp: Record<string, unknown>) => {
  const closeDate = opp.CloseDate ? new Date(String(opp.CloseDate)) : null;
  const lastActivity = opp.LastActivityDate ? new Date(String(opp.LastActivityDate)) : null;
  
  const daysSinceLastTouch = lastActivity 
    ? Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24))
    : 999;
  
  const daysToClose = closeDate
    ? Math.floor((closeDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : 999;
  
  return {
    id: opp.Id,
    name: opp.Name,
    stage: opp.StageName,
    close_date: opp.CloseDate,
    amount: opp.Amount,
    owner_email: (opp.Owner as Record<string, unknown>)?.Email,
    account_name: (opp.Account as Record<string, unknown>)?.Name,
    days_since_last_touch: daysSinceLastTouch,
    days_to_close: daysToClose,
    is_flagged: daysSinceLastTouch > 7 && daysToClose < 14,
  };
});

const result_output = { deals, flagged_count: deals.filter((d: { is_flagged: boolean }) => d.is_flagged).length };
