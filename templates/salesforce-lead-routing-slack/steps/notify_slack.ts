const { slack_channel, lead, route, update } = input_data as {
  slack_channel: string;
  lead: Record<string, unknown>;
  route: Record<string, unknown>;
  update: Record<string, unknown>;
};

const audit = {
  event: 'salesforce_lead_routed',
  decided_at: new Date().toISOString(),
  lead_id: lead.id,
  company: lead.company ?? null,
  territory: route.territory,
  segment: route.segment,
  icp_match: route.icp_match,
  previous_owner_id: route.previous_owner_id,
  owner_id: route.owner_id,
  previous_status: route.previous_status,
  status: route.status,
  reason: route.reason,
  rules_version: route.rules_version,
  salesforce_updated: Boolean(update.updated),
};

const text = `*Salesforce lead routed*
${lead.name || lead.company || lead.id} (${lead.id})
Company: ${lead.company || 'n/a'}
Territory: ${route.territory} | Segment: ${route.segment} | ICP: ${route.icp_match ? 'match' : 'miss'}
OwnerId: ${route.previous_owner_id || 'n/a'} -> ${route.owner_id}
Status: ${route.previous_status || 'n/a'} -> ${route.status}
Reason: ${route.reason}

Audit:
\`\`\`
${JSON.stringify(audit, null, 2)}
\`\`\``;

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack assignment alert failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  channel: slack_channel,
  ts: slackResult.data?.ts ?? null,
  audit,
};
