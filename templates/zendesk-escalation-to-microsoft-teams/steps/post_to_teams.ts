const { tickets } = input_data as {
  tickets: Array<{
    id: number;
    subject: string;
    description: string;
    status: string;
    priority: string;
    url: string | null;
    sla: { due_at: string; minutes_remaining: number; overdue: boolean; source: string };
  }>;
};

let result: Record<string, unknown>;

if (!tickets || tickets.length === 0) {
  result = { posted: false, skipped: true, reason: 'No tickets to escalate', message_ids: [] };
} else {
  const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
  const teamId = metaphor.secret('TEAMS_TEAM_ID');
  const channelId = metaphor.secret('TEAMS_CHANNEL_ID');
  const messageIds: Array<string | null> = [];

  for (const ticket of tickets) {
    const slaLabel = ticket.sla.overdue
      ? `${Math.abs(ticket.sla.minutes_remaining)} minutes overdue`
      : `${ticket.sla.minutes_remaining} minutes remaining`;

    const card = {
      type: 'AdaptiveCard',
      $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
      version: '1.4',
      body: [
        {
          type: 'TextBlock',
          text: `Zendesk escalation #${ticket.id}`,
          weight: 'Bolder',
          size: 'Medium',
        },
        {
          type: 'FactSet',
          facts: [
            { title: 'Priority', value: String(ticket.priority || '') },
            { title: 'Status', value: String(ticket.status || '') },
            { title: 'SLA', value: slaLabel },
            { title: 'Due', value: ticket.sla.due_at },
            { title: 'SLA source', value: ticket.sla.source },
          ],
        },
        {
          type: 'TextBlock',
          text: ticket.subject,
          weight: 'Bolder',
          wrap: true,
        },
        {
          type: 'TextBlock',
          text: ticket.description,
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
            content: '<attachment id="zendeskCard"></attachment>',
          },
          attachments: [
            {
              id: 'zendeskCard',
              contentType: 'application/vnd.microsoft.card.adaptive',
              content: card,
            },
          ],
        }),
      },
    );

    if (!res.ok) {
      throw new Error(`Teams Zendesk escalation post failed: ${res.status} ${await res.text()}`);
    }

    const posted = (await res.json()) as { id?: string };
    messageIds.push(posted.id ?? null);
  }

  result = {
    posted: true,
    skipped: false,
    count: tickets.length,
    message_ids: messageIds,
  };
}
