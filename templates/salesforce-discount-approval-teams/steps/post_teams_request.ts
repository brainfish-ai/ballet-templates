const { opportunity, tier, requested_discount_percent, approver_email } = input_data as {
  opportunity: Record<string, unknown>;
  tier: Record<string, unknown>;
  requested_discount_percent: number | string;
  approver_email: string;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = metaphor.secret('TEAMS_CHANNEL_ID');

const amount = opportunity.amount
  ? `$${Number(opportunity.amount).toLocaleString()}`
  : 'Amount not specified';
const discounted =
  tier.discounted_amount != null
    ? `$${Number(tier.discounted_amount).toLocaleString()}`
    : 'n/a';

const card = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.4',
  body: [
    {
      type: 'TextBlock',
      text: 'Salesforce discount approval',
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
      facts: [
        { title: 'Deal', value: String(opportunity.name ?? '') },
        { title: 'Amount', value: amount },
        { title: 'Discount', value: `${Number(requested_discount_percent)}%` },
        { title: 'After discount', value: discounted },
        { title: 'Tier', value: String(tier.name ?? '') },
        { title: 'Named approver', value: approver_email },
        { title: 'Owner', value: String(opportunity.owner_name ?? '') },
      ],
    },
    {
      type: 'TextBlock',
      text: `Reply in Ballet Studio as ${approver_email} to approve or deny.`,
      wrap: true,
      isSubtle: true,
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
        content: '<attachment id="discountCard"></attachment>',
      },
      attachments: [
        {
          id: 'discountCard',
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
  message_id: posted.id ?? null,
  channel_id: channelId,
  named_approver: approver_email,
  opportunity_id: opportunity.id,
};
