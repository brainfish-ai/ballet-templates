const { packet } = input_data as {
  packet: {
    summary: string;
    guests: Array<{
      id?: string;
      display_name?: string | null;
      user_principal_name?: string | null;
      last_sign_in?: string | null;
      days_since_sign_in?: number | null;
    }>;
  };
};

const lines = packet.guests
  .map(
    (guest, i) =>
      `${i + 1}. ${guest.display_name ?? 'Unknown'} <${guest.user_principal_name ?? guest.id}> last sign-in: ${guest.last_sign_in ?? 'never'} (${guest.days_since_sign_in ?? 'n/a'} days)`,
  )
  .join('\n');

const decision = await metaphor.waitForInput({
  prompt: 'Approve stale guest removals',
  details: `${packet.summary}\n\n${lines}\n\nReturn approved_ids for guests to remove. Omit or leave empty to keep guests.`,
  schema: {
    type: 'object',
    properties: {
      approved_ids: {
        type: 'array',
        items: { type: 'string' },
        description: 'Microsoft Entra ID object IDs approved for removal',
      },
      rejected_ids: {
        type: 'array',
        items: { type: 'string' },
        description: 'Object IDs explicitly kept',
      },
      notes: { type: 'string', description: 'Optional sponsor notes' },
    },
    required: ['approved_ids'],
  },
});

const approvedIds = new Set(
  (Array.isArray(decision?.approved_ids) ? decision.approved_ids : []).map(String),
);
const rejectedIds = new Set(
  (Array.isArray(decision?.rejected_ids) ? decision.rejected_ids : []).map(String),
);

const decisions = packet.guests.map((guest) => {
  const id = String(guest.id ?? '');
  let decision_label = 'kept';
  if (approvedIds.has(id)) decision_label = 'approved_remove';
  else if (rejectedIds.has(id)) decision_label = 'rejected';

  return {
    id,
    display_name: guest.display_name ?? null,
    user_principal_name: guest.user_principal_name ?? null,
    last_sign_in: guest.last_sign_in ?? null,
    decision: decision_label,
  };
});

const result = {
  decisions,
  approval: {
    approved_count: decisions.filter((d) => d.decision === 'approved_remove').length,
    kept_count: decisions.filter((d) => d.decision !== 'approved_remove').length,
    notes: decision?.notes ?? '',
  },
};
