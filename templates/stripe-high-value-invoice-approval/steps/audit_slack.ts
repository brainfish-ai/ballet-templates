const { invoices, slack_channel, amount_threshold_cents } = input_data as {
  invoices: Array<Record<string, unknown>>;
  slack_channel: string;
  amount_threshold_cents: number | string;
};

const lines = (invoices || []).map((invoice) => {
  const decision = (invoice.decision as Record<string, unknown> | undefined) || {};
  const sendResult = (invoice.send_result as Record<string, unknown> | undefined) || {};
  return [
    `• ${invoice.id} | ${invoice.amount_due} ${invoice.currency} cents | ${decision.status || invoice.hold_status}`,
    `  approver: ${decision.named_approver || 'n/a'} | decided_at: ${decision.decided_at || 'n/a'}`,
    `  finalized: ${Boolean(sendResult.finalized)} | sent: ${Boolean(sendResult.sent)} | reason: ${sendResult.reason || 'n/a'}`,
  ].join('\n');
});

const audit = {
  event: 'stripe_high_value_invoice_approval',
  posted_at: new Date().toISOString(),
  amount_threshold_cents: Number(amount_threshold_cents),
  invoices: (invoices || []).map((invoice) => ({
    id: invoice.id,
    amount_due: invoice.amount_due,
    decision: invoice.decision ?? null,
    send_result: invoice.send_result ?? null,
  })),
};

const text = `*Stripe invoice approval audit*
Threshold: ${amount_threshold_cents} cents
Invoices: ${(invoices || []).length}

${lines.join('\n') || 'No invoices processed'}

Audit:
\`\`\`
${JSON.stringify(audit, null, 2)}
\`\`\``;

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack audit post failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  channel: slack_channel,
  ts: slackResult.data?.ts ?? null,
  audit,
};
