const { ticket, classification, billing, crm, slack_ts, amount_cents } = input_data as {
  ticket: Record<string, unknown>;
  classification: Record<string, unknown>;
  billing: Record<string, unknown>;
  crm: Record<string, unknown>;
  slack_ts: string | null;
  amount_cents?: number | string;
};

const proposed =
  amount_cents !== undefined && amount_cents !== null && String(amount_cents).trim() !== '' && !String(amount_cents).includes('{{')
    ? Number(amount_cents)
    : Number(billing.remaining_refundable ?? 0);

const details = [
  `Ticket: #${ticket.id} ${ticket.subject}`,
  `Requester: ${ticket.requester_email || 'n/a'}`,
  `Intent: ${classification.intent}`,
  `Summary: ${classification.summary}`,
  `Stripe customer: ${billing.customer_id || 'not found'}`,
  `Charge: ${billing.charge_id || 'none'}`,
  `Remaining refundable: ${billing.remaining_refundable} ${billing.currency || ''}`.trim(),
  `Proposed amount (cents): ${Number.isFinite(proposed) ? proposed : 'full remaining'}`,
  `Salesforce account: ${crm.account_name || 'not matched'}`,
  `Slack message: ${slack_ts || 'n/a'}`,
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: `Approve Stripe refund for ticket #${ticket.id}?`,
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Approve issuing the Stripe refund and writing Salesforce and Zendesk notes',
      },
      notes: {
        type: 'string',
        description: 'Optional reviewer notes stored on the audit trail',
      },
    },
    required: ['approved'],
  },
});

const approved = Boolean(reply?.approved);

const result = {
  decision: {
    approved,
    status: approved ? 'Approved' : 'Denied',
    notes: String(reply?.notes ?? ''),
    decided_at: new Date().toISOString(),
  },
};
