const { notes, extracted, opportunity_id, linear_team } = input_data as {
  notes: { page_id: string; title: string };
  extracted: {
    deal_summary: string;
    next_step: string;
    stage: string;
    amount: number | null;
    action_items: Array<{ title: string; owner: string; due: string }>;
  };
  opportunity_id: string;
  linear_team: string;
};

const actions = (extracted.action_items || [])
  .map((item) => `- ${item.title}${item.owner ? ` (${item.owner})` : ''}${item.due ? ` due ${item.due}` : ''}`)
  .join('\n');

const details = [
  `Notion page: ${notes.title} (${notes.page_id})`,
  `Salesforce opportunity: ${opportunity_id}`,
  `Linear team: ${linear_team}`,
  `Stage: ${extracted.stage || 'unchanged'}`,
  `Amount: ${extracted.amount ?? 'unchanged'}`,
  `Next step: ${extracted.next_step || 'none'}`,
  '',
  extracted.deal_summary,
  '',
  'Action items:',
  actions || '- none',
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: 'Approve Salesforce and Linear writes from these meeting notes?',
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Approve CRM and Linear writes',
      },
      notes: {
        type: 'string',
        description: 'Optional approver notes',
      },
    },
    required: ['approved'],
  },
});

const approved = Boolean(reply?.approved);
const result: Record<string, unknown> = {
  decision: {
    approved,
    notes: String(reply?.notes ?? ''),
    decided_at: new Date().toISOString(),
  },
};

if (!approved) {
  result.__next = 'summarize_result';
}
