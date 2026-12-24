const { report_date, window_start, opportunities, tickets, invoices } = input_data as {
  report_date: string;
  window_start: string;
  opportunities: Array<{ amount: number; stage: string; probability: number }>;
  tickets: Array<{ status: string; priority: string }>;
  invoices: Array<{ amount_paid: number; currency: string }>;
};

const stages: Record<string, { count: number; amount: number; weighted: number }> = {};
for (const opp of opportunities ?? []) {
  const stage = opp.stage || 'Unknown';
  if (!stages[stage]) stages[stage] = { count: 0, amount: 0, weighted: 0 };
  const amount = Number(opp.amount) || 0;
  const probability = Number(opp.probability) || 0;
  stages[stage].count += 1;
  stages[stage].amount += amount;
  stages[stage].weighted += amount * (probability / 100);
}

const pipeline_count = (opportunities ?? []).length;
const pipeline_amount = (opportunities ?? []).reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
const weighted_pipeline = (opportunities ?? []).reduce(
  (sum, o) => sum + (Number(o.amount) || 0) * ((Number(o.probability) || 0) / 100),
  0,
);

const ticketRows = tickets ?? [];
const tickets_created = ticketRows.length;
const tickets_open = ticketRows.filter((t) => t.status === 'new' || t.status === 'open' || t.status === 'pending').length;
const tickets_solved = ticketRows.filter((t) => t.status === 'solved' || t.status === 'closed').length;
const tickets_high = ticketRows.filter((t) => t.priority === 'high' || t.priority === 'urgent').length;

const invoiceRows = invoices ?? [];
const paid_invoice_count = invoiceRows.length;
const paid_revenue_cents = invoiceRows.reduce((sum, inv) => sum + (Number(inv.amount_paid) || 0), 0);
const currencies = [...new Set(invoiceRows.map((inv) => String(inv.currency || 'usd').toUpperCase()))];

const metrics = {
  window_start,
  report_date,
  pipeline: {
    open_count: pipeline_count,
    open_amount: Number(pipeline_amount.toFixed(2)),
    weighted_pipeline: Number(weighted_pipeline.toFixed(2)),
    stages,
  },
  support: {
    tickets_created,
    tickets_open,
    tickets_solved,
    tickets_high_or_urgent: tickets_high,
  },
  revenue: {
    paid_invoice_count,
    paid_revenue_cents,
    paid_revenue: Number((paid_revenue_cents / 100).toFixed(2)),
    currencies,
  },
};

const result = { report_date, metrics };
