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

const opp = ((res.data as { records?: unknown[] })?.records || [])[0];

if (!opp) {
  throw new Error(`Opportunity ${opportunity_id} not found`);
}

const result = {
  opportunity: {
    id: (opp as Record<string, unknown>).Id,
    name: (opp as Record<string, unknown>).Name,
    amount: (opp as Record<string, unknown>).Amount,
    close_date: (opp as Record<string, unknown>).CloseDate,
    stage: (opp as Record<string, unknown>).StageName,
    account_name: ((opp as Record<string, unknown>).Account as Record<string, unknown>)?.Name,
    account_industry: ((opp as Record<string, unknown>).Account as Record<string, unknown>)?.Industry,
    account_revenue: ((opp as Record<string, unknown>).Account as Record<string, unknown>)?.AnnualRevenue,
    account_employees: ((opp as Record<string, unknown>).Account as Record<string, unknown>)?.NumberOfEmployees,
    owner_name: ((opp as Record<string, unknown>).Owner as Record<string, unknown>)?.Name,
    owner_email: ((opp as Record<string, unknown>).Owner as Record<string, unknown>)?.Email,
  },
};
