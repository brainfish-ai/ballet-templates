const { invoices, slack_channel, approver_name, amount_threshold_cents } = input_data as {
  invoices: Array<Record<string, unknown>>;
  slack_channel: string;
  approver_name?: string;
  amount_threshold_cents: number | string;
};

const approver = String(approver_name || 'billing approver').trim() || 'billing approver';
const decided: Array<Record<string, unknown>> = [];

for (const invoice of invoices || []) {
  if (!invoice.held) {
    decided.push({
      ...invoice,
      decision: {
        status: 'not_held',
        approved: false,
        held: false,
        decided_at: new Date().toISOString(),
        named_approver: null,
        notes: 'Amount due is below amount_threshold_cents. Approval skipped.',
      },
    });
    continue;
  }

  const reviewText = `*High-value Stripe invoice needs approval*
Invoice: ${invoice.id} ${invoice.number ? `(${invoice.number})` : ''}
Customer: ${invoice.customer_name || invoice.customer || 'n/a'} ${invoice.customer_email ? `<${invoice.customer_email}>` : ''}
Amount due: ${invoice.amount_due} ${invoice.currency} cents
Threshold: ${amount_threshold_cents} cents
Status: ${invoice.status}
Collection method: ${invoice.collection_method || 'n/a'}
Hosted URL: ${invoice.hosted_invoice_url || 'n/a'}
Named approver: ${approver}

Approve in Ballet to finalize and send. Deny to leave the invoice unchanged.`;

  const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
    channel: slack_channel,
    text: reviewText,
  });
  if (!slackResult.ok) {
    throw new Error(`Slack review post failed: ${slackResult.error?.message ?? 'unknown error'}`);
  }

  const reply = await metaphor.waitForInput({
    prompt: `Approve sending Stripe invoice ${invoice.id} as ${approver}?`,
    details: reviewText,
    schema: {
      type: 'object',
      properties: {
        approved: {
          type: 'boolean',
          description: `Approve finalize and send for invoice ${invoice.id}`,
        },
        notes: {
          type: 'string',
          description: 'Optional notes stored on the audit trail',
        },
      },
      required: ['approved'],
    },
  });

  const approved = Boolean(reply?.approved);
  decided.push({
    ...invoice,
    review_slack_ts: slackResult.data?.ts ?? null,
    decision: {
      status: approved ? 'approved' : 'denied',
      approved,
      held: true,
      decided_at: new Date().toISOString(),
      named_approver: approver,
      notes: String(reply?.notes ?? ''),
    },
  });
}

const result = {
  invoices: decided,
  held_count: decided.filter((invoice) => (invoice.decision as { held?: boolean })?.held).length,
  not_held_count: decided.filter((invoice) => (invoice.decision as { status?: string })?.status === 'not_held').length,
};
