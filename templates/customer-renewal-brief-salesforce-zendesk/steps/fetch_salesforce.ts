const { account_id, opportunity_id } = input_data as {
  account_id?: string;
  opportunity_id?: string;
};

function assertSalesforceId(value: string, label: string): string {
  const id = String(value || '').trim();
  if (!/^[a-zA-Z0-9]{15,18}$/.test(id)) {
    throw new Error(`${label} must be a 15- or 18-character Salesforce Id`);
  }
  return id;
}

const opportunityId = opportunity_id ? assertSalesforceId(opportunity_id, 'opportunity_id') : '';
const accountIdInput = account_id ? assertSalesforceId(account_id, 'account_id') : '';

if (!opportunityId && !accountIdInput) {
  throw new Error('Provide account_id or opportunity_id');
}

let opportunity: Record<string, unknown> | null = null;
let accountId = accountIdInput;

if (opportunityId) {
  const oppQuery = `
    SELECT Id, Name, StageName, CloseDate, Amount, Type, IsClosed,
           LastActivityDate, AccountId, Owner.Name, Owner.Email
    FROM Opportunity
    WHERE Id = '${opportunityId}'
    LIMIT 1
  `;
  const oppRes = await metaphor.integration('salesforce', 'query', { soql: oppQuery });
  if (!oppRes.ok) {
    throw new Error(`Salesforce Opportunity query failed: ${oppRes.error?.message ?? 'unknown error'}`);
  }
  const oppRecord = ((oppRes.data as { records?: Array<Record<string, unknown>> })?.records || [])[0];
  if (!oppRecord) {
    throw new Error(`Opportunity ${opportunityId} not found`);
  }
  const owner = (oppRecord.Owner as Record<string, unknown> | null) || {};
  opportunity = {
    id: oppRecord.Id,
    name: oppRecord.Name,
    stage: oppRecord.StageName,
    close_date: oppRecord.CloseDate ?? null,
    amount: oppRecord.Amount ?? null,
    type: oppRecord.Type ?? null,
    is_closed: Boolean(oppRecord.IsClosed),
    last_activity: oppRecord.LastActivityDate ?? null,
    account_id: oppRecord.AccountId ?? null,
    owner_name: owner.Name ?? null,
    owner_email: owner.Email ?? null,
  };
  if (!accountId && oppRecord.AccountId) {
    accountId = assertSalesforceId(String(oppRecord.AccountId), 'AccountId');
  }
}

if (!accountId) {
  throw new Error('Could not resolve a Salesforce Account Id from the provided inputs');
}

const accountQuery = `
  SELECT Id, Name, Industry, AnnualRevenue, NumberOfEmployees,
         LastActivityDate, Website, Owner.Name, Owner.Email
  FROM Account
  WHERE Id = '${accountId}'
  LIMIT 1
`;
const accountRes = await metaphor.integration('salesforce', 'query', { soql: accountQuery });
if (!accountRes.ok) {
  throw new Error(`Salesforce Account query failed: ${accountRes.error?.message ?? 'unknown error'}`);
}
const accountRecord = ((accountRes.data as { records?: Array<Record<string, unknown>> })?.records || [])[0];
if (!accountRecord) {
  throw new Error(`Account ${accountId} not found`);
}

if (!opportunity) {
  const relatedQuery = `
    SELECT Id, Name, StageName, CloseDate, Amount, Type, IsClosed,
           LastActivityDate, AccountId, Owner.Name, Owner.Email
    FROM Opportunity
    WHERE AccountId = '${accountId}'
    AND IsClosed = false
    ORDER BY CloseDate ASC
    LIMIT 1
  `;
  const relatedRes = await metaphor.integration('salesforce', 'query', { soql: relatedQuery });
  if (!relatedRes.ok) {
    throw new Error(`Salesforce related Opportunity query failed: ${relatedRes.error?.message ?? 'unknown error'}`);
  }
  const related = ((relatedRes.data as { records?: Array<Record<string, unknown>> })?.records || [])[0];
  if (related) {
    const owner = (related.Owner as Record<string, unknown> | null) || {};
    opportunity = {
      id: related.Id,
      name: related.Name,
      stage: related.StageName,
      close_date: related.CloseDate ?? null,
      amount: related.Amount ?? null,
      type: related.Type ?? null,
      is_closed: Boolean(related.IsClosed),
      last_activity: related.LastActivityDate ?? null,
      account_id: related.AccountId ?? null,
      owner_name: owner.Name ?? null,
      owner_email: owner.Email ?? null,
    };
  }
}

const owner = (accountRecord.Owner as Record<string, unknown> | null) || {};
const account = {
  id: accountRecord.Id,
  name: accountRecord.Name,
  industry: accountRecord.Industry ?? null,
  revenue: accountRecord.AnnualRevenue ?? null,
  employees: accountRecord.NumberOfEmployees ?? null,
  last_activity: accountRecord.LastActivityDate ?? null,
  website: accountRecord.Website ?? null,
  owner_name: owner.Name ?? null,
  owner_email: owner.Email ?? null,
};

const result = { account, opportunity };
