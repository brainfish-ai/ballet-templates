const { packet } = input_data as {
  packet: {
    headline: string;
    grants: Array<{
      grant_id: string;
      client_name?: string | null;
      resource_name?: string | null;
      scope?: string;
      risk_flags?: string[];
      risk_score?: number;
    }>;
  };
};

const lines = packet.grants
  .map(
    (g, i) =>
      `${i + 1}. ${g.client_name ?? 'App'} -> ${g.resource_name ?? 'resource'} scopes: ${g.scope ?? ''} flags: ${(g.risk_flags || []).join(', ')} score: ${g.risk_score ?? 0} id: ${g.grant_id}`,
  )
  .join('\n');

const reply = await metaphor.waitForInput({
  prompt: 'Approve OAuth permission grant revocations',
  details: `${packet.headline}\n\n${lines || 'No flagged grants.'}\n\nReturn approved_grant_ids to revoke. Omit or leave empty to keep all grants.`,
  schema: {
    type: 'object',
    properties: {
      approved_grant_ids: {
        type: 'array',
        items: { type: 'string' },
        description: 'OAuth2 permission grant IDs approved for revocation',
      },
      rejected_grant_ids: {
        type: 'array',
        items: { type: 'string' },
        description: 'Grant IDs explicitly kept',
      },
      notes: { type: 'string', description: 'Optional reviewer notes' },
    },
    required: ['approved_grant_ids'],
  },
});

const approvedIds = new Set(
  (Array.isArray(reply?.approved_grant_ids) ? reply.approved_grant_ids : []).map(String),
);
const rejectedIds = new Set(
  (Array.isArray(reply?.rejected_grant_ids) ? reply.rejected_grant_ids : []).map(String),
);

const decisions = packet.grants.map((grant) => {
  const id = String(grant.grant_id ?? '');
  let decision = 'kept';
  if (approvedIds.has(id)) decision = 'approved_revoke';
  else if (rejectedIds.has(id)) decision = 'rejected';

  return {
    grant_id: id,
    client_name: grant.client_name ?? null,
    resource_name: grant.resource_name ?? null,
    scope: grant.scope ?? '',
    decision,
  };
});

const result = {
  decisions,
  approval: {
    approved_count: decisions.filter((d) => d.decision === 'approved_revoke').length,
    kept_count: decisions.filter((d) => d.decision !== 'approved_revoke').length,
    notes: reply?.notes ?? '',
  },
};