const { channel, handoff, member_emails, approved } = input_data as {
  channel: { id: string; name: string; team_id?: string };
  handoff: string;
  member_emails: string[];
  approved: boolean;
};

if (!approved) {
  throw new Error('Cannot invite members without approval');
}

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = channel.team_id || metaphor.secret('TEAMS_TEAM_ID');
const emails = Array.isArray(member_emails) ? member_emails.filter(Boolean) : [];

const invited: string[] = [];
const skipped: string[] = [];

for (const email of emails) {
  const userRes = await fetch(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(email)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!userRes.ok) {
    skipped.push(email);
    continue;
  }

  const user = (await userRes.json()) as { id?: string };
  if (!user.id) {
    skipped.push(email);
    continue;
  }

  const inviteRes = await fetch(
    `https://graph.microsoft.com/v1.0/teams/${teamId}/channels/${channel.id}/members`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        '@odata.type': '#microsoft.graph.aadUserConversationMember',
        roles: [],
        'kevin.m@example.com': `https://graph.microsoft.com/v1.0/users('${user.id}')`,
      }),
    },
  );

  if (!inviteRes.ok) {
    throw new Error(`Teams member invite failed for ${email}: ${inviteRes.status} ${await inviteRes.text()}`);
  }

  invited.push(email);
}

const messageRes = await fetch(
  `https://graph.microsoft.com/v1.0/teams/${teamId}/channels/${channel.id}/messages`,
  {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      body: {
        contentType: 'html',
        content: `<p><strong>Handoff brief</strong></p><p>${String(handoff).replace(/\n/g, '<br/>')}</p>`,
      },
    }),
  },
);

if (!messageRes.ok) {
  throw new Error(`Teams handoff post failed: ${messageRes.status} ${await messageRes.text()}`);
}

const result = {
  invited_count: invited.length,
  invited,
  skipped,
  channel_id: channel.id,
  handoff_posted: true,
};
