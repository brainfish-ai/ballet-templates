const { invoices } = input_data as { invoices: Array<Record<string, unknown>> };

const processed: Array<Record<string, unknown>> = [];

for (const invoice of invoices || []) {
  const decision = (invoice.decision as Record<string, unknown> | undefined) || {};
  const invoiceId = String(invoice.id ?? '');

  if (decision.status === 'not_held') {
    processed.push({
      ...invoice,
      send_result: {
        finalized: false,
        sent: false,
        skipped: true,
        reason: 'not_held',
      },
    });
    continue;
  }

  if (!decision.approved) {
    processed.push({
      ...invoice,
      send_result: {
        finalized: false,
        sent: false,
        skipped: true,
        reason: 'denied',
      },
    });
    continue;
  }

  let finalized = false;
  if (String(invoice.status) === 'draft') {
    const finalizeRes = await metaphor.integration('stripe', 'invoices.finalize', { invoiceId });
    if (!finalizeRes.ok) {
      throw new Error(`Stripe invoices.finalize failed for ${invoiceId}: ${finalizeRes.error?.message ?? 'unknown error'}`);
    }
    finalized = true;
  }

  const sendRes = await metaphor.integration('stripe', 'invoices.send', { invoiceId });
  if (!sendRes.ok) {
    throw new Error(`Stripe invoices.send failed for ${invoiceId}: ${sendRes.error?.message ?? 'unknown error'}`);
  }

  processed.push({
    ...invoice,
    send_result: {
      finalized,
      sent: true,
      skipped: false,
      reason: 'approved',
      sent_at: new Date().toISOString(),
    },
  });
}

const result = {
  invoices: processed,
  sent_count: processed.filter((invoice) => (invoice.send_result as { sent?: boolean })?.sent).length,
};
