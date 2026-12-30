const { packet } = input_data as {
  packet: {
    summary: string;
    admins: Array<{
      assignment_id: string;
      display_name?: string | null;
      user_principal_name?: string | null;
      role_name?: string | null;
      last_sign_in?: string | null;
      days_since_sign_in?: number | null;
      account_enabled?: boolean;
      dormant_reasons?: string[];
    }>;
  };
};

const lines = packet.admins
  .map(
    (admin, i) =>
      `${i + 1}. ${admin.display_name ?? 'Unknown'} <${admin.user_principal_name ?? admin.assignment_id}> role: ${admin.role_name ?? 'n/a'} enabled: ${admin.account_enabled !== false} last sign-in: ${admin.last_sign_in ?? 'never'} (${admin.days_since_sign_in ?? 'n/a'} days) reasons: ${(admin.dormant_reasons || []).join(', ') || 'n/a'}`,
  )
  .join('\n');

const decision = await metaphor.waitForInput({
  prompt: 'Approve dormant admin role removals',
  details: `${packet.summary}\n\n${lines}\n\nReturn approved_assignment_ids for role assignments to remove. Users are never deleted, only directory role assignments.`,
  schema: {
    type: 'object',
    properties: {
      approved_assignment_ids: {
        type: 'array',
        items: { type: 'string' },
        description: 'Directory role assignment IDs approved for removal',
      },
      rejected_assignment_ids: {
        type: 'array',
        items: { type: 'string' },
        description: 'Assignment IDs explicitly kept',
      },
      notes: { type: 'string', description: 'Optional security reviewer notes' },
    },
    required: ['approved_assignment_ids'],
  },
});

const approvedIds = new Set(
  (Array.isArray(decision?.approved_assignment_ids) ? decision.approved_assignment_ids : []).map(
    String,
  ),
);
const rejectedIds = new Set(
  (Array.isArray(decision?.rejected_assignment_ids) ? decision.rejected_assignment_ids : []).map(
    String,
  ),
);

const decisions = packet.admins.map((admin) => {
  const id = String(admin.assignment_id ?? '');
  let decision_label = 'kept';
  if (approvedIds.has(id)) decision_label = 'approved_remove_role';
  else if (rejectedIds.has(id)) decision_label = 'rejected';

  return {
    assignment_id: id,
    display_name: admin.display_name ?? null,
    user_principal_name: admin.user_principal_name ?? null,
    role_name: admin.role_name ?? null,
    last_sign_in: admin.last_sign_in ?? null,
    decision: decision_label,
  };
});

const result = {
  decisions,
  approval: {
    approved_count: decisions.filter((d) => d.decision === 'approved_remove_role').length,
    kept_count: decisions.filter((d) => d.decision !== 'approved_remove_role').length,
    notes: decision?.notes ?? '',
  },
};