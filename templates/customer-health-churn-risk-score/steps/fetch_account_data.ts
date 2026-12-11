const { account_ids } = input_data as { account_ids: string[] };

const accounts = [];

for (const account_id of account_ids) {
  const sf = await metaphor.integration('salesforce', 'query');
  
  const accountQuery = `
    SELECT Id, Name, AnnualRevenue, CSM__c, Last_Login__c, 
           Product_Usage_Score__c, NPS_Score__c
    FROM Account
    WHERE Id = '${account_id}'
  `;
  const accountResult = await sf.query(accountQuery);
  const account = accountResult.records?.[0];
  
  if (!account) continue;
  
  const zendesk = await metaphor.integration('zendesk', 'search');
  const ticketsQuery = `type:ticket requester:${account.Name} created>30days`;
  const ticketsResult = await zendesk.search({ query: ticketsQuery });
  const openTickets = ticketsResult.results?.filter((t: { status: string }) => t.status === 'open').length || 0;
  
  const stripe = await metaphor.integration('stripe', 'retrieve');
  const customer = await stripe.retrieveCustomer({ query: { email: account.Name } });
  const subscriptionActive = customer.subscriptions?.data?.[0]?.status === 'active';
  const lastPaymentFailed = customer.invoice_settings?.default_payment_method === null;
  
  accounts.push({
    id: account.Id,
    name: account.Name,
    revenue: account.AnnualRevenue,
    csm: account.CSM__c,
    last_login_days: account.Last_Login__c ? Math.floor((Date.now() - new Date(account.Last_Login__c).getTime()) / (1000 * 60 * 60 * 24)) : 999,
    usage_score: account.Product_Usage_Score__c || 0,
    nps: account.NPS_Score__c,
    open_tickets: openTickets,
    subscription_active: subscriptionActive,
    payment_failed: lastPaymentFailed,
  });
}

const result = { accounts };
