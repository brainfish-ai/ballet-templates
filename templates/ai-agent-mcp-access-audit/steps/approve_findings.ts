const { inventory, findings, remediation } = input_data as {
  inventory: { label?: string; item_count?: number };
  findings: Array<Record<string, unknown>>;
  remediation: Array<{ item_name?: string; action?: string; notes?: string }>;
};

let result: Record<string, unknown>;

if (!findings.length) {
  result = {
    approval: {
      approved: true,
      skipped: true,
      broadcast: true,
      notes: 'No findings; audit notification only',
      decided_at: new Date().toISOString(),
    },
  };
} else {
  const lines = findings
    .slice(0, 15)
    .map((f) => `- ${f.item_name}: ${f.code} (${f.severity}) ${f.message}`)
    .join('\n');
  const remediationLines = (remediation || [])
    .slice(0, 10)
    .map((r) => `- ${r.item_name}: ${r.action} ${r.notes || ''}`.trim())
    .join('\n');

  const details = [
    `Audit label: ${inventory.label || 'n/a'}`,
    `Items reviewed: ${inventory.item_count ?? 0}`,
    `Findings: ${findings.length}`,
    '',
    lines,
    '',
    'Draft remediation:',
    remediationLines || 'none',
  ].join('\n');

  const reply = await metaphor.waitForInput({
    prompt: 'Approve sending Slack and Outlook audit notifications with these findings?',
    details,
    schema: {
      type: 'object',
      properties: {
        approved: {
          type: 'boolean',
          description: 'Approve audit notifications',
        },
        broadcast: {
          type: 'boolean',
          description: 'Send Slack and Outlook (false logs only in run history)',
        },
        notes: {
          type: 'string',
          description: 'Reviewer notes for the audit log',
        },
      },
      required: ['approved'],
    },
  });

  result = {
    approval: {
      approved: Boolean(reply?.approved),
      broadcast: reply?.broadcast !== false,
      skipped: false,
      notes: String(reply?.notes ?? ''),
      decided_at: new Date().toISOString(),
    },
  };
}