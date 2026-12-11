const { file } = input_data as { file: Record<string, unknown> };

const fileName = String(file.name);

const match = fileName.match(/([A-Z]{3,}[-_\s]\d+)/i);
const opportunityName = match ? match[1].replace(/[-_\s]/g, ' ') : null;

if (!opportunityName) {
  const result = { 
    opportunity: null, 
    reason: 'Could not extract opportunity name from filename',
  };
  return;
}

const sf = await metaphor.integration('salesforce', 'query');

const query = `
  SELECT Id, Name, StageName, Amount, CloseDate, Account.Name, Owner.Email
  FROM Opportunity
  WHERE Name LIKE '%${opportunityName}%'
  AND IsClosed = false
  LIMIT 1
`;

const result_query = await sf.query(query);
const opp = result_query.records?.[0];

if (!opp) {
  const result = { 
    opportunity: null, 
    reason: `No open opportunity found matching "${opportunityName}"`,
  };
  return;
}

const result = {
  opportunity: {
    id: opp.Id,
    name: opp.Name,
    stage: opp.StageName,
    amount: opp.Amount,
    close_date: opp.CloseDate,
    account_name: (opp.Account as Record<string, unknown>)?.Name,
    owner_email: (opp.Owner as Record<string, unknown>)?.Email,
  },
  reason: null,
};
