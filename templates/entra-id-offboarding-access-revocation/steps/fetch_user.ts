const { user_principal_name, user_id, manager_email } = input_data as {
  user_principal_name?: string;
  user_id?: string;
  manager_email?: string;
};

if (!user_principal_name && !user_id) {
  throw new Error('Provide user_principal_name or user_id');
}

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const lookup = user_id
  ? user_id
  : encodeURIComponent(String(user_principal_name));

const res = await fetch(
  `https://graph.microsoft.com/v1.0/users/${lookup}?$select=id,displayName,userPrincipalName,mail,accountEnabled,jobTitle,department`,
  { headers: { Authorization: `Bearer ${token}` } },
);

if (!res.ok) {
  throw new Error(`Entra ID user fetch failed: ${res.status} ${await res.text()}`);
}

const data = (await res.json()) as {
  id?: string;
  displayName?: string;
  userPrincipalName?: string;
  mail?: string;
  accountEnabled?: boolean;
  jobTitle?: string;
  department?: string;
};

let resolvedManagerEmail = manager_email || null;
if (!resolvedManagerEmail) {
  const managerRes = await fetch(`https://graph.microsoft.com/v1.0/users/${data.id}/manager`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (managerRes.ok) {
    const manager = (await managerRes.json()) as { mail?: string; userPrincipalName?: string };
    resolvedManagerEmail = manager.mail || manager.userPrincipalName || null;
  }
}

const result = {
  user: {
    id: data.id,
    display_name: data.displayName,
    user_principal_name: data.userPrincipalName,
    mail: data.mail || data.userPrincipalName,
    account_enabled: data.accountEnabled,
    job_title: data.jobTitle ?? null,
    department: data.department ?? null,
    manager_email: resolvedManagerEmail,
  },
};
