const { report_date } = input_data as { report_date?: string };

const unresolved = (value: unknown) =>
  value === null || value === undefined || String(value).trim() === '' || String(value).includes('{{');

const resolvedDate = !unresolved(report_date) ? String(report_date).trim() : new Date().toISOString().slice(0, 10);
const windowStartDate = new Date(`${resolvedDate}T00:00:00.000Z`);
windowStartDate.setUTCDate(windowStartDate.getUTCDate() - 7);
const window_start = windowStartDate.toISOString();

const query = `
  SELECT Id, Name, Amount, StageName, Probability, CloseDate, Account.Name
  FROM Opportunity
  WHERE IsClosed = false
  ORDER BY Amount DESC NULLS LAST
  LIMIT 500
`;

const res = await metaphor.integration('salesforce', 'query', { soql: query });
if (!res.ok) {
  throw new Error(`Salesforce pipeline query failed: ${res.error?.message ?? 'unknown error'}`);
}

const records = ((res.data as { records?: unknown[] })?.records || []) as Array<Record<string, unknown>>;
const opportunities = records.map((opp) => ({
  id: opp.Id,
  name: opp.Name,
  amount: Number(opp.Amount ?? 0),
  stage: String(opp.StageName ?? 'Unknown'),
  probability: Number(opp.Probability ?? 0),
  close_date: opp.CloseDate ?? null,
  account_name: ((opp.Account as Record<string, unknown> | undefined) || {}).Name ?? null,
}));

const result = {
  report_date: resolvedDate,
  window_start,
  opportunities,
  count: opportunities.length,
};
