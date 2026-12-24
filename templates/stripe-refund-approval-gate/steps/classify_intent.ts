const { ticket } = input_data as {
  ticket: {
    id: number;
    subject: string;
    description: string;
    status: string;
    requester_email: string;
  };
};

const out = await metaphor.agent('refund-intent-classifier', {
  prompt: [
    `Ticket #${ticket.id}`,
    `Subject: ${ticket.subject || '(none)'}`,
    `Status: ${ticket.status || 'unknown'}`,
    `Requester: ${ticket.requester_email || 'unknown'}`,
    '',
    ticket.description || '(no description)',
  ].join('\n'),
});

const intents = ['refund', 'cancellation', 'other'] as const;
const reasons = ['requested_by_customer', 'duplicate', 'unknown'] as const;
const confidence = ['high', 'medium', 'low'] as const;

const result = {
  classification: {
    intent: intents.includes(out?.intent) ? out.intent : 'other',
    requested_amount_hint: String(out?.requested_amount_hint ?? ''),
    stripe_reason: reasons.includes(out?.stripe_reason) ? out.stripe_reason : 'requested_by_customer',
    summary: String(out?.summary ?? ''),
    confidence: confidence.includes(out?.confidence) ? out.confidence : 'low',
  },
};
