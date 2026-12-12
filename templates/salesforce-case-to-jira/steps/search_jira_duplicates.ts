const { case: sfCase, classification, jira_project_key } = input_data as {
  case: { subject?: string; case_number?: string };
  classification: { label: string };
  jira_project_key: string;
};

let result: Record<string, unknown>;

if (classification?.label !== 'bug') {
  result = { duplicates: [], skipped: true, reason: 'Not classified as bug' };
} else {
  const baseUrl = String(metaphor.secret('JIRA_BASE_URL')).replace(/\/$/, '');
  const email = metaphor.secret('JIRA_EMAIL');
  const token = metaphor.secret('JIRA_API_TOKEN');
  const auth = Buffer.from(`${email}:${token}`).toString('base64');

  const subject = String(sfCase.subject || sfCase.case_number || '')
    .replace(/"/g, ' ')
    .trim()
    .slice(0, 80);
  const jql = `project = ${jira_project_key} AND resolution = Unresolved AND text ~ "${subject}" ORDER BY updated DESC`;

  const res = await fetch(
    `${baseUrl}/rest/api/3/search?maxResults=5&jql=${encodeURIComponent(jql)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: 'application/json',
      },
    },
  );

  if (!res.ok) {
    throw new Error(`Jira search failed: ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as {
    issues?: Array<{ key?: string; fields?: { summary?: string; status?: { name?: string } } }>;
  };

  const duplicates = (data.issues ?? []).map((issue) => ({
    key: issue.key ?? '',
    summary: issue.fields?.summary ?? '',
    status: issue.fields?.status?.name ?? '',
  }));

  result = {
    duplicates,
    jql,
    skipped: false,
  };
}
