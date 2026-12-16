const { user, disable, sessions, groups, delete_after_approval } = input_data as {
  user: { id: string; display_name: string; user_principal_name: string; mail?: string };
  disable: Record<string, unknown>;
  sessions: Record<string, unknown>;
  groups: { removed_count?: number; removals?: unknown[] };
  delete_after_approval?: boolean;
};

const offerDelete = delete_after_approval !== false;

const evidence_pack = {
  user,
  disable,
  sessions,
  groups,
  collected_at: new Date().toISOString(),
};

const details = `Offboarding evidence for ${user.display_name} <${user.user_principal_name}>

Disable sign-in: ${JSON.stringify(disable)}
Revoke sessions: ${JSON.stringify(sessions)}
Groups removed: ${groups.removed_count ?? 0}

Approve hard delete only after verifying mailbox and device handoff.`;

const decision = await metaphor.waitForInput({
  prompt: `Approve deletion for ${user.display_name}?`,
  details,
  schema: {
    type: 'object',
    properties: {
      approved: { type: 'boolean', description: 'Approve hard delete of the Entra ID user' },
      notes: { type: 'string', description: 'Optional reviewer notes' },
    },
    required: ['approved'],
  },
});

const approved = Boolean(decision?.approved) && offerDelete;
let deletion: { attempted: boolean; deleted: boolean; status: number | null } = {
  attempted: false,
  deleted: false,
  status: null,
};

if (approved) {
  const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
  const res = await fetch(`https://graph.microsoft.com/v1.0/users/${user.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok && res.status !== 204) {
    throw new Error(`Delete user failed: ${res.status} ${await res.text()}`);
  }

  deletion = {
    attempted: true,
    deleted: res.status === 204 || res.ok,
    status: res.status,
  };
}

const result = {
  evidence_pack: {
    ...evidence_pack,
    deletion,
    approval_notes: decision?.notes ?? '',
  },
  approval: {
    approved,
    offered_delete: offerDelete,
    notes: decision?.notes ?? '',
    deletion,
  },
};
