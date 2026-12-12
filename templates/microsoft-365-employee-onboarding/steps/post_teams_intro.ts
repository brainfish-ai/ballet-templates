const { user, welcome, approval, manager_email } = input_data as {
  user: {
    id: string;
    display_name: string;
    user_principal_name: string;
    job_title?: string | null;
    department?: string | null;
  };
  welcome: { teams_intro: string };
  approval: { approved: boolean; teams_intro?: string; notes?: string };
  manager_email?: string;
};

let result: Record<string, unknown>;

if (!approval.approved) {
  result = {
    posted: false,
    skipped: true,
    reason: 'Licence approval was not granted',
  };
} else {
  const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
  const teamId = metaphor.secret('TEAMS_TEAM_ID');
  const channelId = metaphor.secret('TEAMS_CHANNEL_ID');
  const intro = approval.teams_intro || welcome.teams_intro;

  const card = {
    type: 'AdaptiveCard',
    $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
    version: '1.4',
    body: [
      {
        type: 'TextBlock',
        text: 'New hire intro',
        weight: 'Bolder',
        size: 'Medium',
      },
      {
        type: 'TextBlock',
        text: intro,
        wrap: true,
      },
      {
        type: 'FactSet',
        facts: [
          { title: 'Name', value: user.display_name },
          { title: 'Email', value: user.user_principal_name },
          { title: 'Title', value: String(user.job_title ?? 'Not provided') },
          { title: 'Department', value: String(user.department ?? 'Not provided') },
          { title: 'Manager', value: manager_email || 'Not provided' },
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
          content: '<attachment id="introCard"></attachment>',
        },
        attachments: [
          {
            id: 'introCard',
            contentType: 'application/vnd.microsoft.card.adaptive',
            content: card,
          },
        ],
      }),
    },
  );

  if (!res.ok) {
    throw new Error(`Teams intro post failed: ${res.status} ${await res.text()}`);
  }

  const posted = (await res.json()) as { id?: string };

  result = {
    posted: true,
    skipped: false,
    message_id: posted.id ?? null,
    channel_id: channelId,
    team_id: teamId,
    notes: approval.notes ?? '',
  };
}
