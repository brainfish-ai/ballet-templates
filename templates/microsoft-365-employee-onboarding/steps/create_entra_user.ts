const {
  given_name,
  surname,
  display_name,
  user_principal_name,
  mail_nickname,
  job_title,
  department,
} = input_data as {
  given_name: string;
  surname: string;
  display_name: string;
  user_principal_name: string;
  mail_nickname: string;
  job_title?: string;
  department?: string;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const tempPassword = `Tmp-${Math.random().toString(36).slice(2, 10)}!A1`;

const createRes = await fetch('https://graph.microsoft.com/v1.0/users', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    accountEnabled: true,
    displayName: display_name,
    givenName: given_name,
    surname,
    mailNickname: mail_nickname,
    userPrincipalName: user_principal_name,
    jobTitle: job_title || undefined,
    department: department || undefined,
    passwordProfile: {
      forceChangePasswordNextSignIn: true,
      password: tempPassword,
    },
  }),
});

if (!createRes.ok) {
  throw new Error(`Entra ID user create failed: ${createRes.status} ${await createRes.text()}`);
}

const created = (await createRes.json()) as {
  id?: string;
  userPrincipalName?: string;
  displayName?: string;
  mail?: string;
};

const verifyRes = await fetch(`https://graph.microsoft.com/v1.0/users/${created.id}`, {
  headers: { Authorization: `Bearer ${token}` },
});

if (!verifyRes.ok) {
  throw new Error(`Entra ID user verify failed: ${verifyRes.status} ${await verifyRes.text()}`);
}

const verified = (await verifyRes.json()) as {
  id?: string;
  userPrincipalName?: string;
  displayName?: string;
  mail?: string;
  jobTitle?: string;
  department?: string;
};

const result = {
  user: {
    id: verified.id ?? created.id,
    user_principal_name: verified.userPrincipalName ?? created.userPrincipalName,
    display_name: verified.displayName ?? created.displayName,
    mail: verified.mail ?? user_principal_name,
    job_title: verified.jobTitle ?? job_title ?? null,
    department: verified.department ?? department ?? null,
    temporary_password_set: true,
  },
  verified: true,
};
