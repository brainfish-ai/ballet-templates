const { metrics, report_date } = input_data as {
  metrics: {
    pipeline: { open_count: number; open_amount: number; weighted_pipeline: number };
    support: { tickets_created: number; tickets_open: number; tickets_solved: number; tickets_high_or_urgent: number };
    revenue: { paid_invoice_count: number; paid_revenue: number; currencies: string[] };
  };
  report_date: string;
};

const response = await metaphor.agent('exec-weekly-narrative', {
  prompt: [
    `Week ending ${report_date}. Use only these numbers.`,
    `Open Salesforce pipeline: ${metrics.pipeline.open_count} opportunities, amount ${metrics.pipeline.open_amount}, weighted ${metrics.pipeline.weighted_pipeline}.`,
    `Zendesk tickets created in window: ${metrics.support.tickets_created}. Still open/pending/new: ${metrics.support.tickets_open}. Solved or closed: ${metrics.support.tickets_solved}. High or urgent: ${metrics.support.tickets_high_or_urgent}.`,
    `Stripe paid invoices: ${metrics.revenue.paid_invoice_count}. Paid revenue: ${metrics.revenue.paid_revenue} ${metrics.revenue.currencies.join(', ') || 'USD'}.`,
  ].join('\n'),
});

const fallback = `Open pipeline is ${metrics.pipeline.open_count} opportunities totaling ${metrics.pipeline.open_amount}. Support logged ${metrics.support.tickets_created} tickets, with ${metrics.support.tickets_high_or_urgent} high or urgent. Stripe collected ${metrics.revenue.paid_revenue} across ${metrics.revenue.paid_invoice_count} paid invoices.`;

const result = {
  narrative: String(response?.narrative ?? fallback),
};
