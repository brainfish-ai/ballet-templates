const { opportunity_id } = input_data as { opportunity_id: string };

const sf = await metaphor.integration('salesforce', 'query');

const query = `
  SELECT Id, Name, Amount, CloseDate, StageName,
         Account.Name, Account.Industry, Account.AnnualRevenue, Account.NumberOfEmployees,
         Owner.Name, Owner.Email
  FROM Opportunity
  WHERE Id = '${opportunity_id}'
`;

const result_query = await sf.query(query);
const opp = result_query.records?.[0];

if (!opp) {
  throw new Error(`Opportunity ${opportunity_id} not found`);
}

const result = {
  opportunity: {
    id: opp.Id,
    name: opp.Name,
    amount: opp.Amount,
    close_date: opp.CloseDate,
    stage: opp.StageName,
    account_name: (opp.Account as Record<string, unknown>)?.Name,
    account_industry: (opp.Account as Record<string, unknown>)?.Industry,
    account_revenue: (opp.Account as Record<string, unknown>)?.AnnualRevenue,
    account_employees: (opp.Account as Record<string, unknown>)?.NumberOfEmployees,
    owner_name: (opp.Owner as Record<string, unknown>)?.Name,
    owner_email: (opp.Owner as Record<string, unknown>)?.Email,
  },
};
