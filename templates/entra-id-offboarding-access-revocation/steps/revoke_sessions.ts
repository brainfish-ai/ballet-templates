const { user } = input_data as {
  user: { id: string; user_principal_name: string };
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const at = new Date().toISOString();

const revokeRes = await fetch(
  `https://graph.microsoft.com/v1.0/users/${user.id}/revokeSignInSessions`,
  {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  },
);

if (!revokeRes.ok) {
  throw new Error(`Revoke sessions failed: ${revokeRes.status} ${await revokeRes.text()}`);
}

const revokeBody = (await revokeRes.json().catch(() => ({}))) as { value?: boolean };

const result = {
  evidence: {
    step: 'revoke_sessions',
    at,
    user_id: user.id,
    user_principal_name: user.user_principal_name,
    revoked: revokeBody.value !== false,
    status: revokeRes.status,
  },
};
