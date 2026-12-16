const { opportunity } = input_data as {
  opportunity: { account_name?: string; name?: string; id?: string };
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');

const baseName = String(opportunity.account_name || opportunity.name || opportunity.id || 'deal')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 40);

const channelName = `deal-${baseName || 'room'}`;
const description = `Deal room for ${opportunity.account_name || opportunity.name || 'closed won opportunity'}`;

const res = await fetch(`https://graph.microsoft.com/v1.0/teams/${teamId}/channels`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    displayName: channelName,
    description,
    membershipType: 'standard',
  }),
});

if (!res.ok) {
  throw new Error(`Teams channel create failed: ${res.status} ${await res.text()}`);
}

const created = (await res.json()) as { id?: string; displayName?: string };

if (!created.id) {
  throw new Error('Teams channel create succeeded but no channel id was returned');
}

const result = {
  channel: {
    id: created.id,
    name: created.displayName || channelName,
    team_id: teamId,
  },
};
