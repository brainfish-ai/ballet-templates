const { opportunity } = input_data as {
  opportunity: {
    account_name?: string;
    name?: string;
    id?: string;
    owner_email?: string | null;
  };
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

// Channel member APIs only work on private or shared channels. Private deal rooms
// also need at least one owner at create time — use the Salesforce opportunity owner.
const ownerEmail = String(opportunity.owner_email || '').trim();
if (!ownerEmail) {
  throw new Error('Opportunity owner email is required to create a private Microsoft Teams deal room');
}

const ownerRes = await fetch(
  `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(ownerEmail)}`,
  { headers: { Authorization: `Bearer ${token}` } },
);

if (!ownerRes.ok) {
  throw new Error(
    `Could not resolve opportunity owner ${ownerEmail} in Microsoft Graph: ${ownerRes.status} ${await ownerRes.text()}`,
  );
}

const owner = (await ownerRes.json()) as { id?: string };
if (!owner.id) {
  throw new Error(`Microsoft Graph returned no user id for opportunity owner ${ownerEmail}`);
}

const res = await fetch(`https://graph.microsoft.com/v1.0/teams/${teamId}/channels`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    displayName: channelName,
    description,
    membershipType: 'private',
    members: [
      {
        '@odata.type': '#microsoft.graph.aadUserConversationMember',
        roles: ['owner'],
        'user@odata.bind': `https://graph.microsoft.com/v1.0/users('${owner.id}')`,
      },
    ],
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
    membership_type: 'private',
    owner_email: ownerEmail,
  },
};
