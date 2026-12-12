const { opportunity, routing, summary } = input_data as {
  opportunity: Record<string, unknown>;
  routing: {
    channel_id: string;
    matched_by: string;
    region_key?: string | null;
    owner_email?: string | null;
    used_default: boolean;
  };
  summary: string | null;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = routing.channel_id || metaphor.secret('TEAMS_CHANNEL_ID');

const amount = opportunity.amount
  ? `$${Number(opportunity.amount).toLocaleString()}`
  : 'Amount not specified';

const facts = [
  { title: 'Deal', value: String(opportunity.name ?? '') },
  { title: 'Amount', value: amount },
  { title: 'Stage', value: String(opportunity.stage ?? '') },
  { title: 'Owner', value: String(opportunity.owner_name ?? '') },
  { title: 'Region', value: String(opportunity.region ?? 'Unknown') },
  { title: 'Routed by', value: routing.matched_by },
];

if (summary) {
  facts.push({ title: 'Summary', value: summary });
}

const card = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.4',
  body: [
    {
      type: 'TextBlock',
      text: 'New Salesforce opportunity',
      weight: 'Bolder',
      size: 'Medium',
    },
    {
      type: 'TextBlock',
      text: String(opportunity.account_name ?? opportunity.name ?? 'Opportunity'),
      wrap: true,
    },
    {
      type: 'FactSet',
      facts,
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
        content: '<attachment id="opportunityCard"></attachment>',
      },
      attachments: [
        {
          id: 'opportunityCard',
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
  status: res.status,
  message_id: posted.id ?? null,
  channel_id: channelId,
  routing,
  had_summary: Boolean(summary),
  opportunity_id: opportunity.id,
};
