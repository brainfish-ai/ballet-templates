const { incident, brief, decision, jira_project_key, issue_type, vendor } = input_data as {
  incident: {
    vendor_name: string;
    breach_summary: string;
    affected_systems?: string[];
    vendor_domain?: string | null;
    reported_at?: string;
  };
  brief: { markdown: string; severity?: string; comms_draft?: string };
  decision: { approved: boolean; notes?: string };
  jira_project_key: string;
  issue_type?: string;
  vendor: { found?: boolean; company?: unknown };
};

let result: Record<string, unknown>;

if (!decision?.approved) {
  result = {
    jira: null,
    created: false,
    reason: 'Not approved',
  };
} else {
  const baseUrl = String(metaphor.secret('JIRA_BASE_URL')).replace(/\/$/, '');
  const email = metaphor.secret('JIRA_EMAIL');
  const token = metaphor.secret('JIRA_API_TOKEN');
  const auth = Buffer.from(`${email}:${token}`).toString('base64');

  const summary = `Vendor breach: ${incident.vendor_name}`.slice(0, 120);
  const descriptionText = [
    `Vendor: ${incident.vendor_name}`,
    incident.vendor_domain ? `Domain: ${incident.vendor_domain}` : null,
    `Reported at: ${incident.reported_at ?? new Date().toISOString()}`,
    `Draft severity: ${brief.severity ?? 'medium'}`,
    '',
    incident.breach_summary,
    '',
    `Affected systems: ${(incident.affected_systems || []).join(', ') || 'n/a'}`,
    decision.notes ? `Incident commander notes: ${decision.notes}` : null,
    vendor?.found ? 'HubSpot vendor record found and attached below.' : null,
    vendor?.company ? `HubSpot company: ${JSON.stringify(vendor.company).slice(0, 2000)}` : null,
    '',
  ]
    .filter(Boolean)
    .join('\n');

  const fullDescription = `${descriptionText}\n\n---\n\n${brief.markdown ?? ''}\n\n---\n\nComms draft:\n${brief.comms_draft ?? ''}`;

  const body = {
    fields: {
      project: { key: jira_project_key },
      summary,
      issuetype: { name: issue_type || 'Incident' },
      description: {
        type: 'doc',
        version: 1,
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: fullDescription.slice(0, 15000) }],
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