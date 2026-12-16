const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');

const res = await fetch(
  'https://graph.microsoft.com/v1.0/users?$select=id,displayName,mail,userPrincipalName,accountEnabled,jobTitle,department&$top=999',
  { headers: { Authorization: `Bearer ${token}` } },
);

if (!res.ok) {
  throw new Error(`Entra ID user list failed: ${res.status} ${await res.text()}`);
}

const body = (await res.json()) as {
  value?: Array<{
    id?: string;
    displayName?: string;
    mail?: string;
    userPrincipalName?: string;
    accountEnabled?: boolean;
    jobTitle?: string;
    department?: string;
  }>;
};

const users = (body.value || []).map((user) => ({
  system: 'entra-id',
  id: user.id,
  email: (user.mail || user.userPrincipalName || '').toLowerCase(),
  display_name: user.displayName ?? null,
  active: user.accountEnabled !== false,
  job_title: user.jobTitle ?? null,
  department: user.department ?? null,
}));

const result = { users, count: users.length };
