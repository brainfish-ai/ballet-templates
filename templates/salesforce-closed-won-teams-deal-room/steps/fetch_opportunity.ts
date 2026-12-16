const { opportunity_id } = input_data as { opportunity_id: string };

const query = `
  SELECT Id, Name, Amount, CloseDate, StageName,
         Account.Name, Account.Industry, Account.AnnualRevenue, Account.NumberOfEmployees,
         Owner.Name, Owner.Email
  FROM Opportunity
  WHERE Id = '${opportunity_id}'
`;

const res = await metaphor.integration('salesforce', 'query', { soql: query });
if (!res.ok) {
  throw new Error(`Salesforce query failed: ${res.error?.message ?? 'unknown error'}`);
}

const opp = ((res.data as { records?: unknown[] })?.records || [])[0] as Record<string, unknown> | undefined;

if (!opp) {
  throw new Error(`Opportunity ${opportunity_id} not found`);
}

const account = (opp.Account as Record<string, unknown> | null) || {};
const owner = (opp.Owner as Record<string, unknown> | null) || {};

const result = {
  opportunity: {
    id: opp.Id,
    name: opp.Name,
    amount: opp.Amount,
    close_date: opp.CloseDate,
    stage: opp.StageName,
    account_name: account.Name,
    account_industry: account.Industry,
    account_revenue: account.AnnualRevenue,
    account_employees: account.NumberOfEmployees,
    owner_name: owner.Name,
    owner_email: owner.Email,
  },
};
