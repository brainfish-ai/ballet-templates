const { report, proposed_fixes } = input_data as {
  report: { headline?: string; apply_recommendation?: string };
  proposed_fixes: Array<{ id: string; reason: string }>;
};

const details = [
  report.headline || 'Salesforce hygiene report',
  report.apply_recommendation || '',
  '',
  'Proposed fix ids:',
  ...(proposed_fixes ?? []).map((f) => `- ${f.id}: ${f.reason}`),
  '',
  'Set approved to false to keep this run report-only. To apply updates, set approved to true and list fix ids, or ALL.',
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: 'Approve Salesforce hygiene updates?',
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'False keeps the run report-only. True allows the listed Salesforce field updates.',
      },
      approved_action_ids: {
        type: 'string',
        description: 'Comma-separated fix ids, or ALL. Ignored when approved is false.',
      },
      notes: {
        type: 'string',
        description: 'Optional reviewer notes',
      },
    },
    required: ['approved'],
  },
});

const approved = Boolean(reply?.approved);
const rawIds = String(reply?.approved_action_ids ?? '').trim();
const applyAll = approved && rawIds.toUpperCase() === 'ALL';
const approved_action_ids = !approved
  ? []
  : applyAll
    ? (proposed_fixes ?? []).map((f) => f.id)
    : rawIds
      ? rawIds.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

const result = {
  decision: {
    approved,
    approved_action_ids,
    notes: String(reply?.notes ?? ''),
    decided_at: new Date().toISOString(),
    report_only: !approved || approved_action_ids.length === 0,
  },
};
