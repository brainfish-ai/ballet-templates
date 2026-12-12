const { decisions } = input_data as {
  decisions: Array<{
    id: string;
    display_name?: string | null;
    user_principal_name?: string | null;
    decision: string;
  }>;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const approved = decisions.filter((d) => d.decision === 'approved_remove' && d.id);
const removals: Array<{
  id: string;
  user_principal_name: string | null;
  status: number;
  removed: boolean;
}> = [];

for (const guest of approved) {
  const res = await fetch(`https://graph.microsoft.com/v1.0/users/${guest.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok && res.status !== 204) {
    throw new Error(`Remove guest ${guest.id} failed: ${res.status} ${await res.text()}`);
  }

  removals.push({
    id: guest.id,
    user_principal_name: guest.user_principal_name ?? null,
    status: res.status,
    removed: res.status === 204 || res.ok,
  });
}

const result = {
  removals,
  removed_count: removals.filter((r) => r.removed).length,
};
