const {
  github,
  cloud,
  summaries,
  slack,
  quarter_label,
  also_log_sharepoint,
} = input_data as {
  github: { totals?: Record<string, number>; collected_at?: string };
  cloud: { control_count?: number; collected_at?: string };
  summaries: Array<{ control_id?: string }>;
  slack: { posted?: boolean; ts?: string | null };
  quarter_label?: string;
  also_log_sharepoint?: boolean | string;
};

const enabled =
  also_log_sharepoint === true
  || String(also_log_sharepoint ?? '').toLowerCase() === 'true';

let result: Record<string, unknown>;

if (!enabled) {
  result = {
    logged: false,
    skipped: true,
    reason: 'also_log_sharepoint is false',
  };
} else {
  const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
  const siteId = metaphor.secret('SHAREPOINT_SITE_ID');
  const listId = metaphor.secret('SHAREPOINT_LIST_ID');
  const label = quarter_label || new Date().toISOString().slice(0, 7);
  const controlIds = (summaries || []).map((s) => s.control_id).filter(Boolean).slice(0, 20);

  const res = await fetch(`https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        Title: `ISO 27001 evidence ${label}`,
        Framework: 'ISO 27001',
        QuarterLabel: label,
        DependabotOpen: String(github.totals?.dependabot_open ?? 0),
        CodeScanningOpen: String(github.totals?.code_scanning_open ?? 0),
        CloudControlCount: String(cloud.control_count ?? 0),
        SummaryControlIds: controlIds.join(', '),
        SlackPosted: slack.posted ? 'yes' : 'no',
        SlackMessageTs: slack.ts || '',
        CollectedAt: new Date().toISOString(),
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`SharePoint evidence log failed: ${res.status} ${await res.text()}`);
  }

  const created = (await res.json()) as { id?: string; webUrl?: string };
  result = {
    logged: true,
    skipped: false,
    list_item_id: created.id ?? null,
    web_url: created.webUrl ?? null,
  };
}