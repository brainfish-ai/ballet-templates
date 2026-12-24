const { report_date, window_start } = input_data as { report_date: string; window_start: string };

const windowStartMs = Date.parse(window_start) || Date.now() - 7 * 24 * 60 * 60 * 1000;
const createdGte = String(Math.floor(windowStartMs / 1000));

const ticketRes = await metaphor.integration('zendesk', 'tickets.list', {
  per_page: 100,
  sort_by: 'created_at',
  sort_order: 'desc',
});
if (!ticketRes.ok) {
  throw new Error(`Zendesk tickets.list failed: ${ticketRes.error?.message ?? 'unknown error'}`);
}

const allTickets = ((ticketRes.data as { tickets?: Array<Record<string, unknown>> })?.tickets || []) as Array<
  Record<string, unknown>
>;
const tickets = allTickets
  .filter((t) => {
    const created = Date.parse(String(t.created_at ?? '')) || 0;
    return created >= windowStartMs;
  })
  .map((t) => ({
    id: t.id,
    status: String(t.status ?? ''),
    priority: String(t.priority ?? 'normal'),
    created_at: t.created_at ?? null,
  }));

const invoices: Array<Record<string, unknown>> = [];
let startingAfter: string | undefined;
for (let page = 0; page < 5; page += 1) {
  const invoiceRes = await metaphor.integration('stripe', 'invoices.list', {
    status: 'paid',
    createdGte,
    limit: 100,
    ...(startingAfter ? { startingAfter } : {}),
  });
  if (!invoiceRes.ok) {
    throw new Error(`Stripe invoices.list failed: ${invoiceRes.error?.message ?? 'unknown error'}`);
  }
  const data = invoiceRes.data as Record<string, unknown>;
  const rows = Array.isArray(data?.data)
    ? (data.data as Array<Record<string, unknown>>)
    : Array.isArray((data?.data as Record<string, unknown> | undefined)?.data)
      ? (((data.data as Record<string, unknown>).data as Array<Record<string, unknown>>) ?? [])
      : [];
  invoices.push(
    ...rows.map((inv) => ({
      id: inv.id,
      amount_paid: Number(inv.amount_paid ?? 0),
      currency: String(inv.currency ?? 'usd'),
      status: inv.status,
      created: inv.created ?? null,
    })),
  );
  const last = rows[rows.length - 1];
  const hasMore = Boolean(data?.has_more ?? (data?.data as Record<string, unknown> | undefined)?.has_more);
  if (!hasMore || !last?.id) break;
  startingAfter = String(last.id);
}

const result = {
  report_date,
  window_start,
  tickets,
  invoices,
  tickets_listed: allTickets.length,
  invoices_listed: invoices.length,
};
