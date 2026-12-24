const { report_date } = input_data as { report_date?: string };

const resolvedDate = report_date && String(report_date).trim()
  ? String(report_date).trim()
  : new Date().toISOString().slice(0, 10);

const query = `
  SELECT Id, Name, Amount, StageName, Probability, CloseDate,
         Account.Name, Owner.Name, Owner.Email, LastActivityDate, Type
  FROM Opportunity
  WHERE IsClosed = false
  ORDER BY Amount DESC NULLS LAST
`;

const res = await metaphor.integration('salesforce', 'query', { soql: query });
if (!res.ok) {
  throw new Error(`Salesforce pipeline query failed: ${res.error?.message ?? 'unknown error'}`);
}

const records = ((res.data as { records?: unknown[] })?.records || []) as Array<Record<string, unknown>>;

const opportunities = records.map((opp) => {
  const account = (opp.Account as Record<string, unknown> | undefined) || {};
  const owner = (opp.Owner as Record<string, unknown> | undefined) || {};
  return {
    id: opp.Id,
    name: opp.Name,
    amount: Number(opp.Amount ?? 0),
    stage: String(opp.StageName ?? 'Unknown'),
    probability: Number(opp.Probability ?? 0),
    close_date: opp.CloseDate ?? null,
    account_name: account.Name ?? null,
    owner_name: owner.Name ?? null,
    owner_email: owner.Email ?? null,
    last_activity: opp.LastActivityDate ?? null,
    type: opp.Type ?? null,
  };
});

const result = {
  report_date: resolvedDate,
  opportunities,
  count: opportunities.length,
};
