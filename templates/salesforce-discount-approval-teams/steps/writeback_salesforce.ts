const { opportunity, decision, requested_discount_percent, approver_email, tier } = input_data as {
  opportunity: Record<string, unknown>;
  decision: {
    approved: boolean;
    status: string;
    notes: string;
    named_approver: string;
    decided_at: string;
  };
  requested_discount_percent: number | string;
  approver_email: string;
  tier: Record<string, unknown>;
};

const percent = Number(requested_discount_percent);
const fields: Record<string, unknown> = {
  Discount_Percent__c: decision.approved ? percent : 0,
  Discount_Status__c: decision.status,
  Discount_Approver__c: approver_email,
  Discount_Notes__c: [
    `Tier: ${tier.name}`,
    `Requested: ${percent}%`,
    decision.notes ? `Notes: ${decision.notes}` : null,
    `Decided at: ${decision.decided_at}`,
  ]
    .filter(Boolean)
    .join(' | ')
    .slice(0, 255),
};

const res = await metaphor.integration('salesforce', 'records.update', {
  sobject: 'Opportunity',
  id: String(opportunity.id),
  fields,
});

if (!res.ok) {
  throw new Error(`Salesforce Opportunity update failed: ${res.error?.message ?? 'unknown error'}`);
}

const result = {
  updated: true,
  opportunity_id: opportunity.id,
  status: decision.status,
  fields_updated: Object.keys(fields),
};
