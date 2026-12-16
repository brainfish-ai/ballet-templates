const { deal, is_stuck, days_in_stage, next_step } = input_data as {
  deal: Record<string, unknown>;
  is_stuck: boolean;
  days_in_stage?: number;
  next_step: string | null;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = metaphor.secret('TEAMS_CHANNEL_ID');

const amount = deal.amount ? `$${Number(deal.amount).toLocaleString()}` : 'Amount not specified';
const hubspotUrl = String(deal.hubspot_url ?? `https://app.hubspot.com/contacts/deal/${deal.id}`);

const facts = [
  { title: 'Stage', value: String(deal.stage ?? '') },
  { title: 'Amount', value: amount },
  { title: 'Owner', value: String(deal.owner_name ?? deal.owner_email ?? '') },
  { title: 'Company', value: String(deal.company_name ?? '') },
];

if (is_stuck) {
  facts.push({ title: 'Days in stage', value: String(days_in_stage ?? '') });
  if (next_step) {
    facts.push({ title: 'Next step', value: String(next_step) });
  }
}

const card = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.4',
  body: [
    {
      type: 'TextBlock',
      text: is_stuck ? 'Stuck HubSpot deal stage change' : 'HubSpot deal stage change',
      weight: 'Bolder',
      size: 'Medium',
    },
    {
      type: 'TextBlock',
      text: String(deal.name ?? 'Deal'),
      wrap: true,
    },
    {
      type: 'FactSet',
      facts,
    },
  ],
  actions: [
    {
      type: 'Action.OpenUrl',
      title: 'Open in HubSpot',
      url: hubspotUrl,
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
        content: '<attachment id="dealStageCard"></attachment>',
      },
      attachments: [
        {
          id: 'dealStageCard',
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
  was_stuck: is_stuck,
  hubspot_url: hubspotUrl,
};
