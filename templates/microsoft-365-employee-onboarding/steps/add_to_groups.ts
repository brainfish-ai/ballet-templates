const { user, group_ids } = input_data as {
  user: { id: string; user_principal_name: string; display_name: string };
  group_ids?: string[];
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');

// Replace these sample group object IDs with your Microsoft Entra ID groups.
const defaultGroupIds = [
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
];

const targets = Array.isArray(group_ids) && group_ids.length > 0 ? group_ids : defaultGroupIds;
const added: Array<{ group_id: string; ok: boolean; status: number }> = [];

for (const groupId of targets) {
  const res = await fetch(`https://graph.microsoft.com/v1.0/groups/${groupId}/members/$ref`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      '@odata.id': `https://graph.microsoft.com/v1.0/directoryObjects/${user.id}`,
    }),
  });

  if (!res.ok && res.status !== 400) {
    throw new Error(`Add to group ${groupId} failed: ${res.status} ${await res.text()}`);
  }

  added.push({ group_id: groupId, ok: res.ok || res.status === 400, status: res.status });
}

const result = {
  groups: {
    user_id: user.id,
    group_ids: targets,
    added,
  },
};
