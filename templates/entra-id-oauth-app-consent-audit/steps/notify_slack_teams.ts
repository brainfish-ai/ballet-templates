const { slack_channel, packet, decisions, revocations } = input_data as {
  slack_channel: string;
  packet: {
    headline: string;
    summary: Record<string, unknown>;
    priorities?: string[];
  };
  decisions: Array<{ decision: string }>;
  revocations: Array<{ revoked: boolean }>;
};

const approved = decisions.filter((d) => d.decision === 'approved_revoke').length;
const kept = decisions.length - approved;
const revoked = revocations.filter((r) => r.revoked).length;
const priorities = (packet.priorities || []).map((p) => `• ${p}`).join('\n');

const text = `*Entra ID OAuth consent audit*
${packet.headline}

Flagged grants: ${(packet.summary as { flagged?: number }).flagged ?? 0}
Approved for revocation: ${approved}
Kept: ${kept}
Revoked: ${revoked}

*Priorities*
${priorities || 'None'}

Revocations run only after approval in Studio.`;

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack audit post failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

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
      text: 'OAuth consent audit',
      weight: 'Bolder',
      size: 'Medium',
    },
    { type: 'TextBlock', text: packet.headline, wrap: true },
    {
      type: 'FactSet',
      facts: [
        { title: 'Approved revoke', value: String(approved) },
        { title: 'Kept', value: String(kept) },
        { title: 'Revoked', value: String(revoked) },
        { title: 'Audited at', value: new Date().toISOString() },
      ],
    },
  ],
};

const teamsRes = await fetch(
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
        content: '<attachment id="oauthAudit"></attachment>',
      },
      attachments: [
        {
          id: 'oauthAudit',
          contentType: 'application/vnd.microsoft.card.adaptive',
          content: card,
        },
      ],
    }),
  },
);

if (!teamsRes.ok) {
  throw new Error(`Teams audit post failed: ${teamsRes.status} ${await teamsRes.text()}`);
}

const teamsBody = (await teamsRes.json()) as { id?: string };

const result = {
  slack: {
    posted: true,
    channel: slack_channel,
    ts: slackResult.data?.ts ?? null,
  },
  teams: {
    posted: true,
    message_id: teamsBody.id ?? null,
  },
};