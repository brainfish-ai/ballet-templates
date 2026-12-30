const { packet, decisions, removals } = input_data as {
  packet: { summary: string; admin_count: number };
  decisions: Array<{ decision: string }>;
  removals: Array<{ removed: boolean }>;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = metaphor.secret('TEAMS_CHANNEL_ID');

const approved = decisions.filter((d) => d.decision === 'approved_remove_role').length;
const kept = decisions.length - approved;
const removed = removals.filter((r) => r.removed).length;

const card = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.4',
  body: [
    {
      type: 'TextBlock',
      text: 'Dormant admin review audit',
      weight: 'Bolder',
      size: 'Medium',
    },
    {
      type: 'TextBlock',
      text: packet.summary,
      wrap: true,
    },
    {
      type: 'FactSet',
      facts: [
        { title: 'Reviewed', value: String(packet.admin_count) },
        { title: 'Approved for role removal', value: String(approved) },
        { title: 'Kept', value: String(kept) },
        { title: 'Role assignments removed', value: String(removed) },
        { title: 'Audited at', value: new Date().toISOString() },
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
        content: '<attachment id="auditCard"></attachment>',
      },
      attachments: [
        {
          id: 'auditCard',
          contentType: 'application/vnd.microsoft.card.adaptive',
          content: card,
        },
      ],
    }),
  },
);

if (!res.ok) {
  throw new Error(`Teams audit post failed: ${res.status} ${await res.text()}`);
}

const posted = (await res.json()) as { id?: string };

const result = {
  posted: true,
  message_id: posted.id ?? null,
  channel_id: channelId,
  team_id: teamId,
};