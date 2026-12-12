const { opportunity, tier, requested_discount_percent, approver_email, teams_message_id } =
  input_data as {
    opportunity: Record<string, unknown>;
    tier: Record<string, unknown>;
    requested_discount_percent: number | string;
    approver_email: string;
    teams_message_id: string | null;
  };

const details = [
  `Named approver: ${approver_email}`,
  `Opportunity: ${opportunity.name} (${opportunity.id})`,
  `Account: ${opportunity.account_name ?? 'n/a'}`,
  `Requested discount: ${Number(requested_discount_percent)}%`,
  `Tier: ${tier.name} (${tier.threshold_label})`,
  `Teams message id: ${teams_message_id ?? 'n/a'}`,
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: `Discount approval for ${approver_email}`,
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: `Approve the ${Number(requested_discount_percent)}% discount as ${approver_email}`,
      },
      notes: {
        type: 'string',
        description: 'Optional notes stored on the Salesforce writeback',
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
    named_approver: approver_email,
    decided_at: new Date().toISOString(),
  },
};
