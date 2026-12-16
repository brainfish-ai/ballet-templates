const { metrics, narrative, report_date, excel } = input_data as {
  metrics: {
    total_count: number;
    total_amount: number;
    weighted_pipeline: number;
    stages: Record<string, { count: number; amount: number; weighted: number }>;
  };
  narrative: string;
  report_date: string;
  excel: { workbook_id?: string; worksheet?: string; address?: string };
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = metaphor.secret('TEAMS_CHANNEL_ID');

const stageFacts = Object.entries(metrics.stages)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([stage, data]) => ({
    title: stage,
    value: `${data.count} / $${data.amount.toFixed(0)} (w $${data.weighted.toFixed(0)})`,
  }));

const card = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.4',
  body: [
    {
      type: 'TextBlock',
      text: `Salesforce weekly pipeline (${report_date})`,
      weight: 'Bolder',
      size: 'Medium',
    },
    {
      type: 'FactSet',
      facts: [
        { title: 'Open deals', value: String(metrics.total_count) },
        { title: 'Total amount', value: `$${metrics.total_amount.toFixed(2)}` },
        { title: 'Weighted', value: `$${metrics.weighted_pipeline.toFixed(2)}` },
        { title: 'Excel range', value: `${excel.worksheet || 'sheet'} ${excel.address || 'A1'}` },
        ...stageFacts,
      ],
    },
    {
      type: 'TextBlock',
      text: narrative,
      wrap: true,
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
        content: '<attachment id="pipelineCard"></attachment>',
      },
      attachments: [
        {
          id: 'pipelineCard',
          contentType: 'application/vnd.microsoft.card.adaptive',
          content: card,
        },
      ],
    }),
  },
);

if (!res.ok) {
  throw new Error(`Teams pipeline post failed: ${res.status} ${await res.text()}`);
}

const posted = (await res.json()) as { id?: string };

const result = {
  posted: true,
  message_id: posted.id ?? null,
  report_date,
  workbook_id: excel.workbook_id ?? null,
};
