const { user } = input_data as {
  user: { id: string; user_principal_name: string };
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const at = new Date().toISOString();

const memberOfRes = await fetch(
  `https://graph.microsoft.com/v1.0/users/${user.id}/memberOf?$select=id,displayName,@odata.type`,
  { headers: { Authorization: `Bearer ${token}` } },
);

if (!memberOfRes.ok) {
  throw new Error(`List memberships failed: ${memberOfRes.status} ${await memberOfRes.text()}`);
}

const memberOf = (await memberOfRes.json()) as {
  value?: Array<{ id?: string; displayName?: string; '@odata.type'?: string }>;
};

const groups = (memberOf.value || []).filter((item) =>
  String(item['@odata.type'] || '').toLowerCase().includes('group'),
);

const removals: Array<{ group_id: string; display_name: string | null; status: number }> = [];

for (const group of groups) {
  if (!group.id) continue;
  const res = await fetch(
    `https://graph.microsoft.com/v1.0/groups/${group.id}/members/${user.id}/$ref`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!res.ok && res.status !== 404) {
    throw new Error(`Remove group ${group.id} failed: ${res.status} ${await res.text()}`);
  }

  removals.push({
    group_id: group.id,
    display_name: group.displayName ?? null,
    status: res.status,
  });
}

const result = {
  evidence: {
    step: 'remove_group_memberships',
    at,
    user_id: user.id,
    user_principal_name: user.user_principal_name,
    removed_count: removals.length,
    removals,
  },
};
