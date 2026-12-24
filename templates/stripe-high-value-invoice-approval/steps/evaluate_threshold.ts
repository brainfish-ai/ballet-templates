const { invoices, amount_threshold_cents } = input_data as {
  invoices: Array<Record<string, unknown>>;
  amount_threshold_cents: number | string;
};

const threshold = Number(amount_threshold_cents);
if (!Number.isFinite(threshold) || threshold < 0) {
  throw new Error('amount_threshold_cents must be a non-negative number of cents');
}

const evaluated = (invoices || []).map((invoice) => {
  const amountDue = Number(invoice.amount_due ?? 0);
  const held = amountDue >= threshold;
  return {
    ...invoice,
    amount_due: amountDue,
    threshold_cents: threshold,
    held,
    hold_status: held ? 'held' : 'not_held',
  };
});

const result = {
  invoices: evaluated,
  held_count: evaluated.filter((invoice) => invoice.held).length,
  not_held_count: evaluated.filter((invoice) => !invoice.held).length,
  amount_threshold_cents: threshold,
};
