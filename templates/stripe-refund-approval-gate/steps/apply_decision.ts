const { ticket, classification, billing, crm, decision, slack_channel, amount_cents } = input_data as {
  ticket: { id: number; subject: string; tags: string[] };
  classification: { intent: string; stripe_reason: string; summary: string };
  billing: {
    charge_id: string | null;
    payment_intent_id: string | null;
    remaining_refundable: number;
    currency: string | null;
  };
  crm: {
    account_id: string | null;
    case_id: string | null;
    opportunity_id: string | null;
  };
  decision: { approved: boolean; notes: string; decided_at: string; status: string };
  slack_channel: string;
  amount_cents?: number | string;
};

async function postSlack(text: string) {
  const slackResult = await metaphor.integration('slack_bot', 'messages.send', { channel: slack_channel, text });
  if (!slackResult.ok) {
    throw new Error(`Slack audit post failed: ${slackResult.error?.message ?? 'unknown error'}`);
  }
  return slackResult.data?.ts ?? null;
}

async function noteZendesk(body: string, extraTags: string[]) {
  const id = Number(ticket.id);
  const current = await metaphor.integration('zendesk', 'tickets.get', { id });
  const existing = current.ok ? ((current.data?.ticket?.tags || ticket.tags || []) as string[]) : ticket.tags || [];
  const update = await metaphor.integration('zendesk', 'tickets.update', {
    id,
    tags: [...new Set([...existing, ...extraTags])],
  });
  if (!update.ok) {
    throw new Error(`Zendesk ticket update failed: ${update.error?.message ?? 'unknown error'}`);
  }
  const reply = await metaphor.integration('zendesk', 'tickets.reply', { id, body, public: false });
  if (!reply.ok) {
    throw new Error(`Zendesk internal note failed: ${reply.error?.message ?? 'unknown error'}`);
  }
}

async function writeSalesforceNote(body: string) {
  const parentId = crm.case_id || crm.opportunity_id || crm.account_id;
  if (!parentId) return { written: false, parent_id: null, method: 'none' };

  const feed = await metaphor.integration('salesforce', 'records.create', {
    sobject: 'FeedItem',
    fields: { ParentId: parentId, Body: body.slice(0, 10000) },
  });
  if (feed.ok) {
    return { written: true, parent_id: parentId, method: 'FeedItem', id: feed.data?.id ?? null };
  }

  if (crm.case_id) {
    const caseGet = await metaphor.integration('salesforce', 'records.get', {
      sobject: 'Case',
      id: crm.case_id,
      fields: ['Id', 'Description'],
    });
    const current = caseGet.ok ? String((caseGet.data as Record<string, unknown>)?.Description ?? '') : '';
    const updated = await metaphor.integration('salesforce', 'records.update', {
      sobject: 'Case',
      id: crm.case_id,
      fields: { Description: `${current ? `${current}\n\n` : ''}${body}`.slice(0, 32000) },
    });
    if (!updated.ok) {
      throw new Error(`Salesforce case note failed: ${updated.error?.message ?? feed.error?.message ?? 'unknown error'}`);
    }
    return { written: true, parent_id: crm.case_id, method: 'Case.Description' };
  }

  throw new Error(`Salesforce note failed: ${feed.error?.message ?? 'unknown error'}`);
}

let result: Record<string, unknown>;

if (!decision.approved) {
  const denial = [
    `[Refund denied] Ticket #${ticket.id}`,
    `Intent: ${classification.intent}`,
    `Reviewer notes: ${decision.notes || 'none'}`,
    `Decided at: ${decision.decided_at}`,
    'No Stripe refund was issued.',
  ].join('\n');
  await noteZendesk(denial, ['refund_denied']);
  const slackTs = await postSlack(`Refund denied for ticket #${ticket.id}. ${decision.notes || 'No notes.'} No Stripe refund was issued.`);
  result = {
    approved: false,
    refunded: false,
    refund_id: null,
    zendesk_updated: true,
    salesforce: { written: false },
    slack_ts: slackTs,
    audit: denial,
  };
} else {
  const moneyIntent = classification.intent === 'refund' || classification.intent === 'cancellation';
  let refundId: string | null = null;
  let refundAmount: number | null = null;

  if (moneyIntent) {
    if (!billing.charge_id && !billing.payment_intent_id) {
      throw new Error('Refund approved but no Stripe charge or PaymentIntent was found. Supply charge_id and re-run.');
    }
    const requested =
      amount_cents !== undefined && amount_cents !== null && String(amount_cents).trim() !== '' && !String(amount_cents).includes('{{')
        ? Number(amount_cents)
        : undefined;
    if (requested !== undefined && (!Number.isFinite(requested) || requested <= 0)) {
      throw new Error('amount_cents must be a positive number when provided');
    }
    if (requested !== undefined && billing.remaining_refundable > 0 && requested > billing.remaining_refundable) {
      throw new Error(`Requested refund ${requested} exceeds remaining refundable amount ${billing.remaining_refundable}`);
    }

    const reason = classification.stripe_reason === 'duplicate' ? 'duplicate' : 'requested_by_customer';
    const refundRes = await metaphor.integration('stripe', 'refunds.create', {
      ...(billing.charge_id ? { charge: billing.charge_id } : { paymentIntent: billing.payment_intent_id }),
      ...(requested !== undefined ? { amount: requested } : {}),
      reason,
      idempotencyKey: `refund-ticket-${ticket.id}-${billing.charge_id || billing.payment_intent_id}`,
    });
    if (!refundRes.ok) {
      throw new Error(`Stripe refund failed: ${refundRes.error?.message ?? JSON.stringify(refundRes.error)}`);
    }
    const refundData = (refundRes.data?.data || refundRes.data || {}) as Record<string, unknown>;
    refundId = refundData.id ? String(refundData.id) : null;
    refundAmount = refundData.amount !== undefined ? Number(refundData.amount) : requested ?? billing.remaining_refundable;
  }

  const audit = [
    `[Refund ${moneyIntent ? 'approved' : 'reviewed'}] Ticket #${ticket.id}`,
    `Intent: ${classification.intent}`,
    `Summary: ${classification.summary}`,
    moneyIntent
      ? `Stripe refund: ${refundId || 'created'} amount ${refundAmount ?? 'full remaining'} ${billing.currency || ''}`.trim()
      : 'No Stripe refund issued because the classified intent was not refund or cancellation.',
    `Reviewer notes: ${decision.notes || 'none'}`,
    `Decided at: ${decision.decided_at}`,
  ].join('\n');

  const salesforce = await writeSalesforceNote(audit);
  await noteZendesk(audit, moneyIntent ? ['refund_processed'] : ['refund_reviewed']);
  const slackTs = await postSlack(
    moneyIntent
      ? `Refund approved for ticket #${ticket.id}. Stripe refund ${refundId || 'created'}. Salesforce note ${salesforce.written ? 'written' : 'skipped'}.`
      : `Ticket #${ticket.id} approved for review only. Intent was ${classification.intent}, so no refund was issued.`,
  );

  result = {
    approved: true,
    refunded: Boolean(refundId),
    refund_id: refundId,
    refund_amount: refundAmount,
    zendesk_updated: true,
    salesforce,
    slack_ts: slackTs,
    audit,
  };
}
