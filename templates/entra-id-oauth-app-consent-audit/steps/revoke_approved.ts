const { decisions } = input_data as {
  decisions: Array<{
    grant_id: string;
    decision: string;
    client_name?: string | null;
  }>;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const approved = decisions.filter((d) => d.decision === 'approved_revoke' && d.grant_id);
const revocations: Array<{
  grant_id: string;
  client_name: string | null;
  status: number;
  revoked: boolean;
}> = [];

for (const grant of approved) {
  const res = await fetch(`https://graph.microsoft.com/v1.0/oauth2PermissionGrants/${grant.grant_id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok && res.status !== 204) {
    throw new Error(`Revoke grant ${grant.grant_id} failed: ${res.status} ${await res.text()}`);
  }

  revocations.push({
    grant_id: grant.grant_id,
    client_name: grant.client_name ?? null,
    status: res.status,
    revoked: res.status === 204 || res.ok,
  });
}

const result = {
  revocations,
  revoked_count: revocations.filter((r) => r.revoked).length,
};