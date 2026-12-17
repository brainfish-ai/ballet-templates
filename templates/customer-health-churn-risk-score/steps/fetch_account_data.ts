const { account_ids } = input_data as { account_ids: string[] };

const accountList = account_ids.map((id) => `'${id}'`).join(',');

// Standard Salesforce fields only so the template runs without custom input
// fields. Add Last_Login_Date__c, Product_Usage_Score__c, or NPS__c to this
// SOQL (and the push below) when you want those formula inputs.
const sfQuery = `
  SELECT Id, Name, Industry, AnnualRevenue, NumberOfEmployees,
         LastActivityDate, Owner.Name, Owner.Email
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
  const owner = (acc.Owner as Record<string, unknown> | null) || {};
  const accountName = String(acc.Name ?? '');

  // Zendesk organization objects do not include ticket_count. Count open tickets
  // with the Search API (results include `count`).
  let openTickets = 0;
  if (accountName) {
    const zendeskRes = await metaphor.integration('zendesk', 'tickets.search', {
      query: `type:ticket organization:"${accountName.replace(/"/g, '')}" status<solved`,
    });
    if (zendeskRes.ok) {
      const zd = zendeskRes.data as { count?: number; results?: unknown[] };
      openTickets = typeof zd.count === 'number' ? zd.count : (zd.results?.length ?? 0);
    }
  }

  // Stripe Customer objects have no `mrr` field. Search the customer, then list
  // subscriptions and open/uncollectible invoices to derive MRR and failures.
  let stripeCustomerId: string | null = null;
  let stripeMrr = 0;
  let subscriptionStatus: string | null = null;
  let failedPayments = 0;

  const stripeSearch = await metaphor.integration('stripe', 'customers.search', {
    query: `name:'${accountName.replace(/'/g, "\\'")}'`,
    limit: 1,
  });

  const stripeCustomer = stripeSearch.ok
    ? ((stripeSearch.data as { data?: Array<Record<string, unknown>> })?.data?.[0] ?? null)
    : null;

  if (stripeCustomer?.id) {
    stripeCustomerId = String(stripeCustomer.id);

    const subsRes = await metaphor.integration('stripe', 'api.get', {
      path: '/v1/subscriptions',
      query: {
        customer: stripeCustomerId,
        status: 'all',
        limit: 100,
      },
    });

    if (subsRes.ok) {
      const subs = ((subsRes.data as { data?: { data?: Array<Record<string, unknown>> } })?.data?.data
        ?? (subsRes.data as { data?: Array<Record<string, unknown>> })?.data
        ?? []) as Array<Record<string, unknown>>;

      const active = subs.filter((s) => s.status === 'active' || s.status === 'trialing' || s.status === 'past_due');
      subscriptionStatus = active[0]
        ? String(active[0].status)
        : subs[0]
          ? String(subs[0].status)
          : null;

      for (const sub of active) {
        const items = ((sub.items as { data?: Array<Record<string, unknown>> })?.data) || [];
        for (const item of items) {
          const price = (item.price as Record<string, unknown> | null) || {};
          const unitAmount = Number(price.unit_amount ?? 0);
          const quantity = Number(item.quantity ?? 1);
          const interval = String((price.recurring as Record<string, unknown> | null)?.interval ?? 'month');
          const intervalCount = Number((price.recurring as Record<string, unknown> | null)?.interval_count ?? 1);
          let monthly = (unitAmount * quantity) / 100;
          if (interval === 'year') monthly = monthly / (12 * intervalCount);
          else if (interval === 'week') monthly = (monthly * 52) / (12 * intervalCount);
          else if (interval === 'day') monthly = (monthly * 365) / (12 * intervalCount);
          else monthly = monthly / intervalCount;
          stripeMrr += monthly;
        }
      }
    }

    const invoicesRes = await metaphor.integration('stripe', 'api.get', {
      path: '/v1/invoices',
      query: {
        customer: stripeCustomerId,
        limit: 20,
      },
    });

    if (invoicesRes.ok) {
      const invoices = ((invoicesRes.data as { data?: { data?: Array<Record<string, unknown>> } })?.data?.data
        ?? (invoicesRes.data as { data?: Array<Record<string, unknown>> })?.data
        ?? []) as Array<Record<string, unknown>>;
      failedPayments = invoices.filter((inv) =>
        inv.status === 'open' || inv.status === 'uncollectible' || Boolean(inv.attempted && !inv.paid),
      ).length;
    }
  }

  enrichedAccounts.push({
    sf_id: acc.Id,
    name: accountName,
    industry: acc.Industry,
    revenue: acc.AnnualRevenue,
    employees: acc.NumberOfEmployees,
    last_activity: acc.LastActivityDate ?? null,
    last_login: null,
    product_usage_score: null,
    nps: null,
    owner_name: owner.Name ?? null,
    owner_email: owner.Email ?? null,
    open_tickets: openTickets,
    stripe_customer_id: stripeCustomerId,
    stripe_mrr: stripeMrr > 0 ? Math.round(stripeMrr * 100) / 100 : null,
    subscription_status: subscriptionStatus,
    failed_payments: failedPayments,
  });
}

const result = { accounts: enrichedAccounts };
