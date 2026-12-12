const { document, review_summary, decision } = input_data as {
  document: Record<string, unknown>;
  review_summary: string;
  decision: { approved: boolean; status: string; notes?: string };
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
      text: `SharePoint document ${decision.status}`,
      weight: 'Bolder',
      size: 'Medium',
    },
    {
      type: 'FactSet',
      facts: [
        { title: 'Document', value: String(document.name ?? '') },
        { title: 'Status', value: decision.status },
        { title: 'Uploaded by', value: String(document.uploaded_by ?? 'unknown') },
        { title: 'Summary', value: review_summary },
        { title: 'Approver notes', value: decision.notes || 'None' },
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
        content: '<attachment id="approvalCard"></attachment>',
      },
      attachments: [
        {
          id: 'approvalCard',
          contentType: 'application/vnd.microsoft.card.adaptive',
          content: card,
        },
      ],
    }),
  },
);

if (!res.ok) {
  throw new Error(`Teams decision post failed: ${res.status} ${await res.text()}`);
}

const posted = (await res.json()) as { id?: string };

const result = {
  posted: true,
  message_id: posted.id ?? null,
  status: decision.status,
  document_id: document.id,
};
