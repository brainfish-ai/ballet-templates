const { approval, filtered, jira_project_key, issue_type, group_by_repo } = input_data as {
  approval: {
    approved_alert_keys: string[];
    notes?: string;
    group_by_repo?: boolean;
  };
  filtered: {
    critical: Array<{
      key: string;
      repo: string;
      package?: string | null;
      summary?: string | null;
      number?: unknown;
    }>;
  };
  jira_project_key: string;
  issue_type?: string;
  group_by_repo?: boolean;
};

const approved = new Set((approval.approved_alert_keys || []).map(String));
const alerts = (filtered.critical || []).filter((a) => approved.has(a.key));

const baseUrl = String(metaphor.secret('JIRA_BASE_URL')).replace(/\/$/, '');
const email = metaphor.secret('JIRA_EMAIL');
const token = metaphor.secret('JIRA_API_TOKEN');
const auth = Buffer.from(`${email}:${token}`).toString('base64');
const typeName = issue_type || 'Task';

async function createIssue(summary: string, descriptionText: string) {
  const body = {
    fields: {
      project: { key: jira_project_key },
      summary: summary.slice(0, 120),
      issuetype: { name: typeName },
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

  return (await res.json()) as { id?: string; key?: string; self?: string };
}

const issues: Array<Record<string, unknown>> = [];

if (group_by_repo || approval.group_by_repo) {
  const byRepo = new Map<string, typeof alerts>();
  for (const alert of alerts) {
    if (!byRepo.has(alert.repo)) byRepo.set(alert.repo, []);
    byRepo.get(alert.repo)!.push(alert);
  }

  for (const [repo, repoAlerts] of byRepo) {
    const lines = repoAlerts
      .map(
        (a) =>
          `- ${a.package ?? 'package'} alert #${a.number ?? 'n/a'}: ${a.summary ?? ''} (${a.key})`,
      )
      .join('\n');
    const summary = `Dependabot critical: ${repo} (${repoAlerts.length} alerts)`;
    const description = [
      'Approved critical Dependabot alerts grouped by repository.',
      approval.notes ? `Approver notes: ${approval.notes}` : null,
      '',
      lines,
    ]
      .filter(Boolean)
      .join('\n');

    const created = await createIssue(summary, description);
    issues.push({
      repo,
      created: true,
      jira: {
        id: created.id ?? null,
        key: created.key ?? null,
        browse_url: created.key ? `${baseUrl}/browse/${created.key}` : null,
      },
      alert_keys: repoAlerts.map((a) => a.key),
    });
  }
} else {
  for (const alert of alerts) {
    const summary =
      `Dependabot critical ${alert.repo}: ${alert.package ?? 'dependency'}`.slice(0, 120);
    const description = [
      `Repository: ${alert.repo}`,
      `Alert key: ${alert.key}`,
      `Package: ${alert.package ?? 'n/a'}`,
      alert.summary ? `Advisory: ${alert.summary}` : null,
      approval.notes ? `Approver notes: ${approval.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const created = await createIssue(summary, description);
    issues.push({
      alert_key: alert.key,
      created: true,
      jira: {
        id: created.id ?? null,
        key: created.key ?? null,
        browse_url: created.key ? `${baseUrl}/browse/${created.key}` : null,
      },
    });
  }
}

const result = {
  issues,
  created_count: issues.length,
  skipped_count: (filtered.critical || []).length - alerts.length,
};