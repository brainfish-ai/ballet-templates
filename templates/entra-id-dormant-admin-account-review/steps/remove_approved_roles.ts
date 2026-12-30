const { decisions } = input_data as {
  decisions: Array<{
    assignment_id: string;
    user_principal_name?: string | null;
    role_name?: string | null;
    decision: string;
  }>;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const approved = decisions.filter((d) => d.decision === 'approved_remove_role' && d.assignment_id);
const removals: Array<{
  assignment_id: string;
  user_principal_name: string | null;
  role_name: string | null;
  status: number;
  removed: boolean;
}> = [];

for (const row of approved) {
  const res = await fetch(
    `https://graph.microsoft.com/v1.0/roleManagement/directory/roleAssignments/${row.assignment_id}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!res.ok && res.status !== 204) {
    throw new Error(
      `Remove role assignment ${row.assignment_id} failed: ${res.status} ${await res.text()}`,
    );
  }

  removals.push({
    assignment_id: row.assignment_id,
    user_principal_name: row.user_principal_name ?? null,
    role_name: row.role_name ?? null,
    status: res.status,
    removed: res.status === 204 || res.ok,
  });
}

const result = {
  removals,
  removed_count: removals.filter((r) => r.removed).length,
};