const { slack_channel, incident, brief } = input_data as {
  slack_channel: string;
  incident: { vendor_name: string; breach_summary: string; affected_systems?: string[] };
  brief: { markdown: string; severity?: string; comms_draft?: string };
};

const systems = (incident.affected_systems || []).join(', ') || 'n/a';

const text = `*Vendor breach alert: ${incident.vendor_name}*
Severity (draft): ${brief.severity ?? 'medium'}

${incident.breach_summary}

Affected systems: ${systems}

*Internal comms draft*
${brief.comms_draft ?? ''}

*Response brief excerpt*
${String(brief.markdown ?? '').slice(0, 2500)}

Approve the Jira incident ticket in Studio before it is created.`;

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});

if (!slackResult.ok) {
  throw new Error(`Slack alert failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = {
  posted: true,
  channel: slack_channel,
  ts: slackResult.data?.ts ?? null,
};