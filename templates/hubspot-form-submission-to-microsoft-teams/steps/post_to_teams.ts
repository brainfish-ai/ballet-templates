const { submission, is_duplicate, duplicate_reason, intent } = input_data as {
  submission: Record<string, unknown>;
  is_duplicate: boolean;
  duplicate_reason?: string | null;
  intent: { intent?: string | null; confidence?: string | null } | string | null;
};

if (is_duplicate) {
  const result = {
    posted: false,
    skipped: true,
    reason: duplicate_reason || 'duplicate suppressed',
  };
  return;
}

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = metaphor.secret('TEAMS_CHANNEL_ID');

const intentLabel = typeof intent === 'string'
  ? intent
  : intent && typeof intent === 'object'
    ? intent.intent
    : null;

const facts = [
  { title: 'Email', value: String(submission.email ?? '') },
  { title: 'Name', value: String(submission.name ?? '') },
  { title: 'Company', value: String(submission.company ?? '') },
  { title: 'Form ID', value: String(submission.form_id ?? '') },
];

if (intentLabel) {
  facts.push({ title: 'Intent', value: String(intentLabel) });
}

const fields = (submission.fields as Record<string, string> | undefined) || {};
const preview = Object.entries(fields)
  .filter(([key]) => !['email', 'firstname', 'lastname', 'company'].includes(key))
  .slice(0, 5)
  .map(([key, value]) => `${key}: ${value}`)
  .join('\n');

const bodyBlocks: Array<Record<string, unknown>> = [
  {
    type: 'TextBlock',
    text: 'New HubSpot form submission',
    weight: 'Bolder',
    size: 'Medium',
  },
  {
    type: 'FactSet',
    facts,
  },
];

if (preview) {
  bodyBlocks.push({
    type: 'TextBlock',
    text: preview,
    wrap: true,
  });
}

const card: Record<string, unknown> = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.4',
  body: bodyBlocks,
};

if (submission.contact_url) {
  card.actions = [
    {
      type: 'Action.OpenUrl',
      title: 'Open in HubSpot',
      url: String(submission.contact_url),
    },
  ];
}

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
        content: '<attachment id="formSubmissionCard"></attachment>',
      },
      attachments: [
        {
          id: 'formSubmissionCard',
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
  intent: intentLabel,
  submission_id: submission.submission_id,
};
