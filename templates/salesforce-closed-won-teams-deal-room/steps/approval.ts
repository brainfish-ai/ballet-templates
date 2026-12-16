const { opportunity, channel, handoff } = input_data as {
  opportunity: Record<string, unknown>;
  channel: { id: string; name: string };
  handoff: string;
};

const approval = await metaphor.waitForInput({
  prompt: 'Review Microsoft Teams deal room before inviting customer-facing staff',
  details: `Channel: ${channel.name} (${channel.id})\nAccount: ${opportunity.account_name}\nDeal: ${opportunity.name}\nAmount: ${opportunity.amount}\n\nHandoff brief:\n${handoff}`,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Approve to invite customer-facing staff',
      },
      notes: {
        type: 'string',
        description: 'Optional notes or changes needed',
      },
    },
    required: ['approved'],
  },
});

if (!approval.approved) {
  throw new Error('Deal room invites were not approved');
}

const result = {
  approved: true,
  notes: approval.notes || '',
};
