const { metrics, narrative, report_date, slack_channel } = input_data as {
  metrics: {
    pipeline: {
      open_count: number;
      open_amount: number;
      weighted_pipeline: number;
      stages: Record<string, { count: number; amount: number; weighted: number }>;
    };
    support: { tickets_created: number; tickets_open: number; tickets_solved: number; tickets_high_or_urgent: number };
    revenue: { paid_invoice_count: number; paid_revenue: number; currencies: string[] };
  };
  narrative: string;
  report_date: string;
  slack_channel: string;
};

const stageLines = Object.entries(metrics.pipeline.stages || {})
  .sort((a, b) => b[1].amount - a[1].amount)
  .slice(0, 8)
  .map(([stage, data]) => `• ${stage}: ${data.count} · ${data.amount.toFixed(2)} · weighted ${data.weighted.toFixed(2)}`)
  .join('\n');

const text = [
  `*Weekly executive report* · week ending ${report_date}`,
  narrative,
  '',
  `Pipeline: ${metrics.pipeline.open_count} open · ${metrics.pipeline.open_amount.toFixed(2)} · weighted ${metrics.pipeline.weighted_pipeline.toFixed(2)}`,
  stageLines || '• No open opportunities',
  `Support: ${metrics.support.tickets_created} created · ${metrics.support.tickets_open} still open · ${metrics.support.tickets_high_or_urgent} high/urgent · ${metrics.support.tickets_solved} solved/closed`,
  `Revenue: ${metrics.revenue.paid_invoice_count} paid invoices · ${metrics.revenue.paid_revenue.toFixed(2)} ${metrics.revenue.currencies.join(', ') || ''}`.trim(),
].join('\n');

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});
if (!slackResult.ok) {
  throw new Error(`Slack weekly report failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  slack_ts: slackResult.data?.ts ?? null,
  report_date,
};
