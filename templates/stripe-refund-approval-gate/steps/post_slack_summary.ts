const { ticket, classification, billing, crm, slack_channel, amount_cents } = input_data as {
  ticket: Record<string, unknown>;
  classification: Record<string, unknown>;
  billing: Record<string, unknown>;
  crm: Record<string, unknown>;
  slack_channel: string;
  amount_cents?: number | string;
};

const requested =
  amount_cents !== undefined && amount_cents !== null && String(amount_cents).trim() !== '' && !String(amount_cents).includes('{{')
    ? Number(amount_cents)
    : Number(billing.remaining_refundable ?? 0);

const text = [
  `*Refund approval needed* for Zendesk ticket #${ticket.id}`,
  `Subject: ${ticket.subject}`,
  `Requester: ${ticket.requester_name || 'n/a'} <${ticket.requester_email || 'no email'}>`,
  `Intent: ${classification.intent} (${classification.confidence})`,
  `AI summary: ${classification.summary}`,
  `Stripe customer: ${billing.customer_id || 'not found'}`,
  `Charge: ${billing.charge_id || 'none'} · remaining ${billing.remaining_refundable} ${billing.currency || ''}`.trim(),
  `Proposed refund: ${Number.isFinite(requested) ? requested : 'n/a'} ${billing.currency || ''}`.trim(),
  `Salesforce account: ${crm.account_name || 'not matched'} (${crm.account_id || 'n/a'})`,
  `Open case: ${crm.case_number || 'none'} · Opportunity: ${crm.opportunity_name || 'none'}`,
  `Ticket: ${ticket.ticket_url}`,
  '',
  'Continue this run in Studio to approve or deny. A refund is issued only after approval.',
].join('\n');

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack summary failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  slack_ts: slackResult.data?.ts ?? null,
  slack_channel,
  proposed_amount_cents: Number.isFinite(requested) ? requested : null,
};
