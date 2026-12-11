const { account_ids } = input_data as { account_ids: string[] };

const accountList = account_ids.map((id) => `'${id}'`).join(',');

const sfQuery = `
  SELECT Id, Name, Industry, AnnualRevenue, NumberOfEmployees, 
         Account_Health_Score__c, Last_Activity_Date__c
  FROM Account
  WHERE Id IN (${accountList})
`;

const sfRes = await metaphor.integration('salesforce', 'query', { soql: sfQuery });
if (!sfRes.ok) {
  throw new Error(`Salesforce query failed: ${sfRes.error?.message ?? 'unknown error'}`);
}

const accounts = (sfRes.data as { records?: unknown[] })?.records || [];

const enrichedAccounts = [];

for (const account of accounts) {
  const acc = account as Record<string, unknown>;
  
  const zendeskRes = await metaphor.integration('zendesk', 'organizations.search', {
    name: String(acc.Name),
  });
  
  const zendesk = zendeskRes.ok ? (zendeskRes.data as { organizations?: unknown[] })?.organizations?.[0] : null;
  
  const stripeRes = await metaphor.integration('stripe', 'customers.search', {
    query: `name:'${acc.Name}'`,
    limit: 1,
  });
  
  const stripe = stripeRes.ok ? (stripeRes.data as { data?: unknown[] })?.data?.[0] : null;
  
  enrichedAccounts.push({
    sf_id: acc.Id,
    name: acc.Name,
    industry: acc.Industry,
    revenue: acc.AnnualRevenue,
    employees: acc.NumberOfEmployees,
    last_activity: acc.Last_Activity_Date__c,
    support_tickets: zendesk ? (zendesk as Record<string, unknown>).ticket_count : 0,
    stripe_mrr: stripe ? (stripe as Record<string, unknown>).mrr : null,
  });
}

const result = { accounts: enrichedAccounts };
