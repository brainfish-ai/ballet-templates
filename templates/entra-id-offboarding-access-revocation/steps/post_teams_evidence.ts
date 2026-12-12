const { user, evidence_pack, approval, notify } = input_data as {
  user: { display_name: string; user_principal_name: string; id: string };
  evidence_pack: {
    disable?: Record<string, unknown>;
    sessions?: Record<string, unknown>;
    groups?: { removed_count?: number };
    deletion?: { deleted?: boolean; status?: number | null };
    collected_at?: string;
  };
  approval: { approved: boolean; notes?: string };
  notify: { sent?: boolean; to?: string; skipped?: boolean };
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = metaphor.secret('TEAMS_CHANNEL_ID');

const card = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.4',
  body: [
    {
      type: 'TextBlock',
      text: 'Entra ID offboarding evidence',
      weight: 'Bolder',
      size: 'Medium',
    },
    {
      type: 'FactSet',
      facts: [
        { title: 'User', value: `${user.display_name} <${user.user_principal_name}>` },
        { title: 'Object ID', value: user.id },
        { title: 'Sign-in disabled', value: 'yes' },
        { title: 'Sessions revoked', value: JSON.stringify(evidence_pack.sessions ?? {}) },
        { title: 'Groups removed', value: String(evidence_pack.groups?.removed_count ?? 0) },
        { title: 'Delete approved', value: String(approval.approved) },
        { title: 'Deleted', value: String(Boolean(evidence_pack.deletion?.deleted)) },
        { title: 'Manager notified', value: notify.sent ? String(notify.to) : 'skipped' },
        { title: 'Collected at', value: String(evidence_pack.collected_at ?? new Date().toISOString()) },
        { title: 'Notes', value: approval.notes || 'None' },
      ],
    },
  ],
};

const res = await fetch(
  `https://graph.microsoft.com/v1.0/teams/${teamId}/channels/${channelId}/messages`,
  {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      body: {
        contentType: 'html',
        content: '<attachment id="evidenceCard"></attachment>',
      },
      attachments: [
        {
          id: 'evidenceCard',
          contentType: 'application/vnd.microsoft.card.adaptive',
          content: card,
        },
      ],
    }),
  },
);

if (!res.ok) {
  throw new Error(`Teams evidence post failed: ${res.status} ${await res.text()}`);
}

const posted = (await res.json()) as { id?: string };

const result = {
  posted: true,
  message_id: posted.id ?? null,
  channel_id: channelId,
  team_id: teamId,
  evidence_logged: true,
};
