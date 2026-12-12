const { draft, approver_name, team, existing_issue_id } = input_data as {
  draft: { title: string; description: string; change_type: string };
  approver_name: string;
  team: string;
  existing_issue_id?: string;
};

const details = [
  `Named approver: ${approver_name}`,
  `Linear team: ${team}`,
  `Change type: ${existing_issue_id ? 'update' : draft.change_type}`,
  existing_issue_id ? `Existing issue: ${existing_issue_id}` : 'New issue',
  '',
  `Title: ${draft.title}`,
  '',
  draft.description,
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: `Approve Linear MCP write as ${approver_name}?`,
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Approve calling Linear MCP save_issue',
      },
      notes: {
        type: 'string',
        description: 'Reason if denied, or optional notes if approved',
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
    named_approver: approver_name,
    decided_at: new Date().toISOString(),
  },
};

// On deny, skip the Linear MCP write and jump to log_denial.
if (!approved) {
  result.__next = 'log_denial';
}
