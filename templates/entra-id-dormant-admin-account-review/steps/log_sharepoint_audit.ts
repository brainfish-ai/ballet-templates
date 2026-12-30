const { decisions, removals } = input_data as {
  decisions: Array<{
    assignment_id: string;
    display_name?: string | null;
    user_principal_name?: string | null;
    role_name?: string | null;
    last_sign_in?: string | null;
    decision: string;
  }>;
  removals: Array<{ assignment_id: string; removed: boolean }>;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const siteId = metaphor.secret('SHAREPOINT_SITE_ID');
const listId = metaphor.secret('SHAREPOINT_LIST_ID');
const removedIds = new Set(removals.filter((r) => r.removed).map((r) => r.assignment_id));
const reviewedAt = new Date().toISOString();
const rows: Array<{ assignment_id: string; status: number }> = [];

for (const decision of decisions) {
  const res = await fetch(
    `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fields: {
          Title: decision.user_principal_name || decision.assignment_id,
          AdminUPN: decision.user_principal_name || decision.assignment_id,
          DisplayName: decision.display_name || '',
          RoleName: decision.role_name || '',
          LastSignIn: decision.last_sign_in || '',
          Decision: decision.decision,
          RoleRemoved: removedIds.has(decision.assignment_id) ? 'yes' : 'no',
          ReviewedAt: reviewedAt,
        },
      }),
    },
  );

  if (!res.ok) {
    throw new Error(`SharePoint audit row failed: ${res.status} ${await res.text()}`);
  }

  rows.push({ assignment_id: decision.assignment_id, status: res.status });
}

const result = {
  logged: true,
  row_count: rows.length,
  site_id: siteId,
  list_id: listId,
  rows,
};