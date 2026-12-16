const { user } = input_data as {
  user: { id: string; display_name: string; user_principal_name: string };
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const at = new Date().toISOString();

const res = await fetch(`https://graph.microsoft.com/v1.0/users/${user.id}`, {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ accountEnabled: false }),
});

if (!res.ok) {
  throw new Error(`Disable sign-in failed: ${res.status} ${await res.text()}`);
}

const result = {
  evidence: {
    step: 'disable_sign_in',
    at,
    user_id: user.id,
    user_principal_name: user.user_principal_name,
    account_enabled: false,
    status: res.status,
  },
};
