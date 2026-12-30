const { incident, brief, jira_project_key } = input_data as {
  incident: {
    vendor_name: string;
    breach_summary: string;
    affected_systems?: string[];
  };
  brief: { markdown: string; severity?: string };
  jira_project_key: string;
};

const details = [
  `Vendor: ${incident.vendor_name}`,
  `Draft severity: ${brief.severity ?? 'medium'}`,
  `Jira project: ${jira_project_key}`,
  '',
  incident.breach_summary,
  '',
  `Affected systems: ${(incident.affected_systems || []).join(', ') || 'n/a'}`,
  '',
  String(brief.markdown ?? '').slice(0, 6000),
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: `Approve creating a Jira incident in ${jira_project_key}?`,
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Approve creating the Jira incident ticket',
      },
      notes: {
        type: 'string',
        description: 'Optional incident commander notes',
      },
    },
    required: ['approved'],
  },
});

const result = {
  decision: {
    approved: Boolean(reply?.approved),
    notes: String(reply?.notes ?? ''),
    decided_at: new Date().toISOString(),
  },
};