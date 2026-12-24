const { account, stripe_customer_id } = input_data as {
  account: { name?: string };
  stripe_customer_id?: string;
};

const accountName = String(account?.name ?? '').trim();
let customerId = String(stripe_customer_id ?? '').trim();

if (!customerId && accountName) {
  const searchRes = await metaphor.integration('stripe', 'customers.search', {
    query: `name:'${accountName.replace(/'/g, "\\'")}'`,
    limit: 1,
  });
  if (!searchRes.ok) {
    throw new Error(`Stripe customers.search failed: ${searchRes.error?.message ?? 'unknown error'}`);
  }
  const searchPayload = searchRes.data as { data?: Array<Record<string, unknown>> | { data?: Array<Record<string, unknown>> } };
  const searchRows = (Array.isArray(searchPayload?.data)
    ? searchPayload.data
    : (searchPayload?.data as { data?: Array<Record<string, unknown>> } | undefined)?.data) || [];
  const found = searchRows[0];
  if (found?.id) customerId = String(found.id);
}

let customer: Record<string, unknown> | null = null;
let subscriptions: Array<Record<string, unknown>> = [];
let invoices: Array<Record<string, unknown>> = [];

if (customerId) {
  const customerRes = await metaphor.integration('stripe', 'customers.get', { customerId });
  if (!customerRes.ok) {
    throw new Error(`Stripe customers.get failed: ${customerRes.error?.message ?? 'unknown error'}`);
  }
  customer = (customerRes.data as Record<string, unknown>) || null;

  const subsRes = await metaphor.integration('stripe', 'subscriptions.search', {
    query: `customer:'${customerId}'`,
    limit: 20,
  });
  if (!subsRes.ok) {
    throw new Error(`Stripe subscriptions.search failed: ${subsRes.error?.message ?? 'unknown error'}`);
  }
  const subsPayload = subsRes.data as { data?: Array<Record<string, unknown>> | { data?: Array<Record<string, unknown>> } };
  subscriptions = (Array.isArray(subsPayload?.data)
    ? subsPayload.data
    : (subsPayload?.data as { data?: Array<Record<string, unknown>> } | undefined)?.data) || [];

  const invoicesRes = await metaphor.integration('stripe', 'invoices.list', {
    customer: customerId,
    limit: 20,
  });
  if (!invoicesRes.ok) {
    throw new Error(`Stripe invoices.list failed: ${invoicesRes.error?.message ?? 'unknown error'}`);
  }
  const invoicesPayload = invoicesRes.data as { data?: Array<Record<string, unknown>> | { data?: Array<Record<string, unknown>> } };
  invoices = (Array.isArray(invoicesPayload?.data)
    ? invoicesPayload.data
    : (invoicesPayload?.data as { data?: Array<Record<string, unknown>> } | undefined)?.data) || [];
}

const activeStatuses = new Set(['active', 'trialing', 'past_due', 'unpaid']);
const active = subscriptions.filter((sub) => activeStatuses.has(String(sub.status)));
const pastDue = subscriptions.filter((sub) => sub.status === 'past_due' || sub.status === 'unpaid');
const openInvoices = invoices.filter((inv) => inv.status === 'open' || inv.status === 'uncollectible');

const stripe = {
  matched: Boolean(customerId),
  customer_id: customerId || null,
  customer_email: customer?.email ?? null,
  customer_name: customer?.name ?? null,
  subscription_status: active[0] ? String(active[0].status) : subscriptions[0] ? String(subscriptions[0].status) : null,
  subscription_count: subscriptions.length,
  past_due_count: pastDue.length,
  invoice_count: invoices.length,
  open_or_uncollectible_invoices: openInvoices.length,
  recent_invoices: invoices.slice(0, 8).map((inv) => ({
    id: inv.id ?? null,
    status: inv.status ?? null,
    amount_due: inv.amount_due ?? null,
    currency: inv.currency ?? null,
    paid: inv.paid ?? null,
  })),
};

const result = { stripe };
