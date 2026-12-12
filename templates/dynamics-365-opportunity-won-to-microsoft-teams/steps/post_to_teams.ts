const { opportunity, is_won, filter } = input_data as {
  opportunity: Record<string, unknown>;
  is_won: boolean;
  filter: Record<string, unknown>;
};

if (!is_won) {
  const result = {
    posted: false,
    skipped: true,
    reason: filter.reason || 'Opportunity is not won',
    filter,
    opportunity_id: opportunity.id,
  };
  return;
}

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = metaphor.secret('TEAMS_CHANNEL_ID');

const value = opportunity.actual_value ?? opportunity.estimated_value;
const amount = value != null ? `$${Number(value).toLocaleString()}` : 'Amount not specified';

const card = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.4',
  body: [
    {
      type: 'TextBlock',
      text: 'Dynamics 365 opportunity won',
      weight: 'Bolder',
      size: 'Medium',
    },
    {
      type: 'TextBlock',
      text: String(opportunity.account_name || opportunity.name || 'Opportunity'),
      wrap: true,
    },
    {
      type: 'FactSet',
      facts: [
        { title: 'Deal', value: String(opportunity.name ?? '') },
        { title: 'Amount', value: amount },
        { title: 'Owner', value: String(opportunity.owner_name ?? '') },
        { title: 'Close date', value: String(opportunity.close_date ?? '') },
        { title: 'Status code', value: String(opportunity.statuscode ?? '') },
        { title: 'Run log', value: String(filter.reason ?? 'won filter passed') },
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
        content: '<attachment id="dynamicsWinCard"></attachment>',
      },
      attachments: [
        {
          id: 'dynamicsWinCard',
          contentType: 'application/vnd.microsoft.card.adaptive',
          content: card,
        },
      ],
    }),
  },
);

if (!res.ok) {
  throw new Error(`Teams post failed: ${res.status} ${await res.text()}`);
}

const posted = (await res.json()) as { id?: string };

const result = {
  posted: true,
  skipped: false,
  status: res.status,
  message_id: posted.id ?? null,
  filter,
  opportunity_id: opportunity.id,
};
