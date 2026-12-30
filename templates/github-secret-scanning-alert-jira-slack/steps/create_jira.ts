const { evidence, summary, decision, jira_project_key, issue_type } = input_data as {
  evidence: {
    repos?: Array<{
      repo: string;
      alerts: Array<{
        number: unknown;
        secret_type: string;
        state: string | null;
        html_url: string | null;
        location?: { path?: string | null } | null;
      }>;
    }>;
  };
  summary: Record<string, unknown>;
  decision: { approved: boolean; notes?: string; max_issues?: number };
  jira_project_key: string;
  issue_type?: string;
};

let result: Record<string, unknown>;

if (!decision?.approved) {
  result = {
    created: false,
    issues: [],
    reason: 'Not approved',
  };
} else {
  const baseUrl = String(metaphor.secret('JIRA_BASE_URL')).replace(/\/$/, '');
  const email = metaphor.secret('JIRA_EMAIL');
  const token = metaphor.secret('JIRA_API_TOKEN');
  const auth = Buffer.from(`${email}:${token}`).toString('base64');
  const cap = decision.max_issues ?? 10;

  const issues: Array<Record<string, unknown>> = [];
  let createdCount = 0;

  for (const row of evidence.repos || []) {
    for (const alert of row.alerts || []) {
      if (createdCount >= cap) break;

      const summaryLine = `[Secret scanning] ${row.repo} ${alert.secret_type} #${alert.number}`;
      const descriptionText = [
        'GitHub secret scanning alert (metadata only).',
        `Repository: ${row.repo}`,
        `Alert number: ${alert.number}`,
        `secret_type: ${alert.secret_type}`,
        `state: ${alert.state}`,
        `path: ${alert.location?.path ?? 'n/a'}`,
        alert.html_url ? `GitHub: ${alert.html_url}` : null,
        decision.notes ? `Approver notes: ${decision.notes}` : null,
        '',
        'Do not paste secret values into this ticket.',
      ]
        .filter(Boolean)
        .join('\n');

      const body = {
        fields: {
          project: { key: jira_project_key },
          summary: summaryLine.slice(0, 200),
          issuetype: { name: issue_type || 'Task' },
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

      const created = (await res.json()) as { key?: string; id?: string };
      issues.push({
        repo: row.repo,
        alert_number: alert.number,
        jira_key: created.key ?? null,
        browse_url: created.key ? `${baseUrl}/browse/${created.key}` : null,
      });
      createdCount += 1;
    }
    if (createdCount >= cap) break;
  }

  result = {
    created: issues.length > 0,
    issues,
    summary_snapshot: summary,
    created_count: issues.length,
  };
}