const { extracted, decision, opportunity_id } = input_data as {
  extracted: {
    deal_summary: string;
    next_step: string;
    stage: string;
    amount: number | null;
  };
  decision: { approved: boolean; notes: string };
  opportunity_id: string;
};

let result: Record<string, unknown>;

if (!decision?.approved) {
  result = { updated: false, skipped: true, reason: 'CRM writes were not approved' };
} else {
  const fields: Record<string, unknown> = {
    NextStep: extracted.next_step || extracted.deal_summary.slice(0, 255),
    Description: [extracted.deal_summary, decision.notes ? `Approver notes: ${decision.notes}` : null]
      .filter(Boolean)
      .join('\n\n'),
  };
  if (extracted.stage) fields.StageName = extracted.stage;
  if (extracted.amount != null && Number.isFinite(extracted.amount)) fields.Amount = extracted.amount;

  const updateRes = await metaphor.integration('salesforce', 'records.update', {
    sobject: 'Opportunity',
    id: opportunity_id,
    fields,
  });

  if (!updateRes.ok) {
    throw new Error(`Salesforce opportunity update failed: ${updateRes.error?.message ?? 'unknown error'}`);
  }

  result = {
    updated: true,
    skipped: false,
    opportunity_id,
    fields,
  };
}
