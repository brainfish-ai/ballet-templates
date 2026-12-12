const { ticket, classification, decision, jira_project_key, issue_type } = input_data as {
  ticket: { id: number | string; subject: string; description: string; url?: string | null };
  classification: { label: string; reason: string; suggested_summary: string };
  decision: { approved: boolean; notes: string; skipped?: boolean };
  jira_project_key: string;
  issue_type?: string;
};

let result: Record<string, unknown>;

if (!decision?.approved) {
  result = {
    jira: null,
    created: false,
    reason: decision?.skipped ? 'Not a bug' : 'Not approved',
  };
} else {
  const baseUrl = String(metaphor.secret('JIRA_BASE_URL')).replace(/\/$/, '');
  const email = metaphor.secret('JIRA_EMAIL');
  const token = metaphor.secret('JIRA_API_TOKEN');
  const auth = Buffer.from(`${email}:${token}`).toString('base64');

  const summary =
    classification.suggested_summary ||
    String(ticket.subject || `Zendesk ticket ${ticket.id}`).slice(0, 120);

  const descriptionText = [
    `Escalated from Zendesk ticket #${ticket.id}`,
    ticket.url ? `Zendesk URL: ${ticket.url}` : null,
    `Classifier reason: ${classification.reason}`,
    decision.notes ? `Approver notes: ${decision.notes}` : null,
    '',
    String(ticket.description ?? ''),
  ]
    .filter(Boolean)
    .join('\n');

  const body = {
    fields: {
      project: { key: jira_project_key },
      summary,
      issuetype: { name: issue_type || 'Bug' },
      description: {
        type: 'doc',
        version: 1,
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: descriptionText.slice(0, 15000) }],
          },
        ],
      },
    },
  };

  const res = await fetch(`${baseUrl}/rest/api/3/issue`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Jira create failed: ${res.status} ${await res.text()}`);
  }

  const created = (await res.json()) as { id?: string; key?: string; self?: string };

  result = {
    created: true,
    jira: {
      id: created.id ?? null,
      key: created.key ?? null,
      self: created.self ?? null,
      browse_url: created.key ? `${baseUrl}/browse/${created.key}` : null,
    },
  };
}
