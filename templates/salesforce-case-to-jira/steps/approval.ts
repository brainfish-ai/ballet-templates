const { case: sfCase, classification, duplicates, jira_project_key } = input_data as {
  case: { id?: string; case_number?: string; subject?: string; description?: string };
  classification: { label: string; reason: string; suggested_summary: string };
  duplicates: Array<{ key: string; summary: string; status: string }>;
  jira_project_key: string;
};

let result: Record<string, unknown>;

if (classification?.label !== 'bug') {
  result = {
    decision: {
      approved: false,
      notes: 'Skipped approval because case was not classified as a bug',
      skipped: true,
    },
  };
} else {
  const dupLines =
    (duplicates ?? []).length === 0
      ? 'No open Jira duplicates found.'
      : (duplicates ?? [])
          .map((d) => `- ${d.key}: ${d.summary} (${d.status})`)
          .join('\n');

  const details = [
    `Salesforce Case ${sfCase.case_number}: ${sfCase.subject}`,
    `Classification: ${classification.label} (${classification.reason})`,
    `Suggested summary: ${classification.suggested_summary}`,
    `Jira project: ${jira_project_key}`,
    '',
    'Possible duplicates:',
    dupLines,
    '',
    String(sfCase.description ?? '').slice(0, 4000),
  ].join('\n');

  const reply = await metaphor.waitForInput({
    prompt: `Approve creating a Jira bug in ${jira_project_key}?`,
    details,
    schema: {
      type: 'object',
      properties: {
        approved: {
          type: 'boolean',
          description: 'Approve creating the Jira issue',
        },
        notes: {
          type: 'string',
          description: 'Optional notes or why it was denied',
        },
      },
      required: ['approved'],
    },
  });

  result = {
    decision: {
      approved: Boolean(reply?.approved),
      notes: String(reply?.notes ?? ''),
      skipped: false,
      decided_at: new Date().toISOString(),
    },
  };
}
