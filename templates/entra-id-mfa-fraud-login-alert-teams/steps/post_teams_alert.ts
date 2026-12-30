const { events, summary, brief } = input_data as {
  events: { counts?: { total?: number } };
  summary: {
    event_count?: number;
    directory_audit_count?: number;
    risky_sign_in_count?: number;
    empty_report?: boolean;
    window?: { hours?: number };
    query_errors?: string[];
  };
  brief: { headline?: string; brief?: string; follow_ups?: string[] };
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = metaphor.secret('TEAMS_CHANNEL_ID');

const followUps = (brief.follow_ups || []).map((f) => `• ${f}`).join('\n');
const errors = (summary.query_errors || []).join('\n');

const card = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.4',
  body: [
    {
      type: 'TextBlock',
      text: 'Entra ID MFA fraud and risky sign-in alert',
      weight: 'Bolder',
      size: 'Medium',
    },
    {
      type: 'TextBlock',
      text: brief.headline || 'Security review packet',
      wrap: true,
    },
    {
      type: 'FactSet',
      facts: [
        { title: 'Total events', value: String(summary.event_count ?? events.counts?.total ?? 0) },
        { title: 'Directory audits', value: String(summary.directory_audit_count ?? 0) },
        { title: 'Risky sign-ins', value: String(summary.risky_sign_in_count ?? 0) },
        { title: 'Lookback hours', value: String(summary.window?.hours ?? '') },
        { title: 'Empty report', value: String(Boolean(summary.empty_report)) },
        { title: 'Alerted at', value: new Date().toISOString() },
      ],
    },
    {
      type: 'TextBlock',
      text: brief.brief || 'No narrative brief.',
      wrap: true,
    },
    {
      type: 'TextBlock',
      text: followUps || 'No follow-ups.',
      wrap: true,
    },
    errors
      ? {
          type: 'TextBlock',
          text: `Query notes: ${errors}`,
          wrap: true,
          color: 'Warning',
        }
      : null,
  ].filter(Boolean),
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
        content: '<attachment id="mfaFraudCard"></attachment>',
      },
      attachments: [
        {
          id: 'mfaFraudCard',
          contentType: 'application/vnd.microsoft.card.adaptive',
          content: card,
        },
      ],
    }),
  },
);

if (!res.ok) {
  throw new Error(`Teams MFA fraud post failed: ${res.status} ${await res.text()}`);
}

const posted = (await res.json()) as { id?: string };

const result = {
  posted: true,
  message_id: posted.id ?? null,
  channel_id: channelId,
  team_id: teamId,
};