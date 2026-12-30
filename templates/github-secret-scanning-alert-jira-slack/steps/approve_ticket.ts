const { evidence, summary, jira_project_key } = input_data as {
  evidence: Record<string, unknown>;
  summary: { total_open?: number; by_secret_type?: Record<string, number>; samples?: unknown[] };
  jira_project_key: string;
};

const typeLines = Object.entries(summary.by_secret_type || {})
  .map(([k, v]) => `- ${k}: ${v}`)
  .join('\n');

const details = [
  `Open secret scanning alerts: ${summary.total_open ?? 0}`,
  `Jira project: ${jira_project_key}`,
  '',
  'Counts by secret_type:',
  typeLines || 'None',
  '',
  'Sample metadata:',
  JSON.stringify(summary.samples || [], null, 2).slice(0, 6000),
  '',
  'No secret values are shown. Approve only if remediation tickets should be created.',
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: `Create Jira issues in ${jira_project_key} for these secret scanning alerts?`,
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Create Jira issues for the open alerts',
      },
      notes: {
        type: 'string',
        description: 'Security or approver notes for the audit log',
      },
      max_issues: {
        type: 'number',
        description: 'Optional cap on how many Jira issues to create (default 10)',
      },
    },
    required: ['approved'],
  },
});

const result = {
  decision: {
    approved: Boolean(reply?.approved),
    notes: String(reply?.notes ?? ''),
    max_issues:
      typeof reply?.max_issues === 'number' && reply.max_issues > 0 ? reply.max_issues : 10,
    decided_at: new Date().toISOString(),
    evidence_ref: { totals: (evidence as { totals?: unknown }).totals },
  },
};