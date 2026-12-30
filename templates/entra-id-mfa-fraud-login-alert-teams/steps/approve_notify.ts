const { summary, brief, manager_email } = input_data as {
  summary: { event_count?: number; sample_users?: string[] };
  brief: { headline?: string; brief?: string };
  manager_email?: string;
};

const details = [
  brief.headline || 'MFA fraud alert',
  brief.brief || '',
  `Events in window: ${summary.event_count ?? 0}`,
  `Sample users: ${(summary.sample_users || []).join(', ') || 'none'}`,
  manager_email ? `Manager email on file: ${manager_email}` : 'No manager_email input set',
  '',
  'Approve only if an Outlook notification should be sent.',
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: 'Send optional Outlook notification to the manager?',
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Send Outlook email to manager_email when set',
      },
      notes: {
        type: 'string',
        description: 'Approver notes for the audit log',
      },
      override_manager_email: {
        type: 'string',
        description: 'Optional manager email override for this run',
      },
    },
    required: ['approved'],
  },
});

const result = {
  decision: {
    approved: Boolean(reply?.approved),
    notes: String(reply?.notes ?? ''),
    manager_email: String(reply?.override_manager_email || manager_email || ''),
    decided_at: new Date().toISOString(),
  },
};