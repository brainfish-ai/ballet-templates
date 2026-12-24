const { invoice_id, draft_limit } = input_data as {
  invoice_id?: string;
  draft_limit?: number | string;
};

function normalizeInvoice(raw: Record<string, unknown>) {
  return {
    id: String(raw.id ?? ''),
    status: String(raw.status ?? ''),
    customer: raw.customer ?? null,
    amount_due: Number(raw.amount_due ?? raw.total ?? 0),
    currency: String(raw.currency ?? 'usd').toUpperCase(),
    collection_method: raw.collection_method ?? null,
    hosted_invoice_url: raw.hosted_invoice_url ?? null,
    number: raw.number ?? null,
    customer_email: raw.customer_email ?? null,
    customer_name: raw.customer_name ?? null,
  };
}

const invoices: Array<Record<string, unknown>> = [];
const requestedId = String(invoice_id ?? '').trim();

if (requestedId) {
  const invoiceRes = await metaphor.integration('stripe', 'invoices.get', { invoiceId: requestedId });
  if (!invoiceRes.ok) {
    throw new Error(`Stripe invoices.get failed: ${invoiceRes.error?.message ?? 'unknown error'}`);
  }
  const raw = (invoiceRes.data as Record<string, unknown>) || {};
  invoices.push(normalizeInvoice(raw));
} else {
  const limit = Math.min(Math.max(Number(draft_limit) || 10, 1), 25);
  const listRes = await metaphor.integration('stripe', 'invoices.list', {
    status: 'draft',
    limit,
  });
  if (!listRes.ok) {
    throw new Error(`Stripe invoices.list failed: ${listRes.error?.message ?? 'unknown error'}`);
  }
  const listPayload = listRes.data as { data?: Array<Record<string, unknown>> | { data?: Array<Record<string, unknown>> } };
  const rows = ((Array.isArray(listPayload?.data)
    ? listPayload.data
    : (listPayload?.data as { data?: Array<Record<string, unknown>> } | undefined)?.data) || []) as Array<Record<string, unknown>>;
  for (const row of rows) invoices.push(normalizeInvoice(row));
}

for (const invoice of invoices) {
  const customerId = String(invoice.customer ?? '');
  if (!customerId) continue;
  const customerRes = await metaphor.integration('stripe', 'customers.get', { customerId });
  if (!customerRes.ok) {
    throw new Error(`Stripe customers.get failed for ${customerId}: ${customerRes.error?.message ?? 'unknown error'}`);
  }
  const customer = (customerRes.data as Record<string, unknown>) || {};
  invoice.customer_email = customer.email ?? invoice.customer_email ?? null;
  invoice.customer_name = customer.name ?? invoice.customer_name ?? null;
}

const result = {
  invoices,
  source: requestedId ? 'invoice_id' : 'draft_list',
  count: invoices.length,
};
