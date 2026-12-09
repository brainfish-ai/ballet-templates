const { incident, config, severity } = input_data as {
  incident: { id: string; service: string; title: string; link: string; channel_name: string };
  config: { alerts_channel: string; oncall_slack_user_ids: string[]; status_page_id: string; post_initial_status_update?: boolean };
  severity: { severity: string; summary: string; affected: string[] };
};

const at = new Date().toISOString();
const summaryText = [
  `*${severity.severity}: ${incident.title}*`,
  `Incident: ${incident.id}`,
  `Service: ${incident.service}`,
  severity.affected.length ? `Affected: ${severity.affected.join(', ')}` : '',
  `Summary: ${severity.summary}`,
  incident.link ? `Alert: ${incident.link}` : '',
]
  .filter(Boolean)
  .join('\n');

let result: Record<string, unknown>;

if (severity.severity === 'SEV3') {
  // SEV3: post to the shared alerts channel and stop. No new channel and no customer comms.
  const posted = await metaphor.integration('slack_bot', 'messages.send', { channel: config.alerts_channel, text: summaryText });
  if (!posted.ok) {
    throw new Error(`Failed to post to Slack: ${posted.error?.message ?? JSON.stringify(posted.error)}`);
  }
  result = { at, channel_id: config.alerts_channel, created: false, sev3: true, __next: 'record_timeline' };
} else {
  const created = await metaphor.integration('slack_bot', 'channels.create', { name: incident.channel_name, isPrivate: false });

  if (!created.ok) {
    if (!/name_taken/i.test(JSON.stringify(created.error ?? ''))) {
      throw new Error(`Failed to create incident channel: ${created.error?.message ?? JSON.stringify(created.error)}`);
    }
    // A channel for this service already exists today. Tell the alerts channel and stop,
    // so one outage does not start a second round of comms.
    const dup = await metaphor.integration('slack_bot', 'messages.send', {
      channel: config.alerts_channel,
      text: `Another alert for ${incident.service} arrived (${incident.id}). #${incident.channel_name} is already open, so no new comms were started.`,
    });
    if (!dup.ok) {
      throw new Error(`Failed to post to Slack: ${dup.error?.message ?? JSON.stringify(dup.error)}`);
    }
    result = { at, channel_id: config.alerts_channel, created: false, duplicate: true, __next: 'record_timeline' };
  } else {
    const channel_id = created.data?.channel?.id || created.data?.id;

    await metaphor.integration('slack_bot', 'channels.setTopic', {
      channel: channel_id,
      topic: `${severity.severity} | ${incident.service} | ${incident.id} | investigating`,
    });

    if (config.oncall_slack_user_ids.length > 0) {
      await metaphor.integration('slack_bot', 'channels.invite', { channel: channel_id, users: config.oncall_slack_user_ids });
    }

    const posted = await metaphor.integration('slack_bot', 'messages.send', { channel: channel_id, text: summaryText });
    if (!posted.ok) {
      throw new Error(`Failed to post to the incident channel: ${posted.error?.message ?? JSON.stringify(posted.error)}`);
    }

    const useStatusPage = Boolean(config.status_page_id);
    result = {
      at,
      channel_id,
      channel_name: incident.channel_name,
      created: true,
      __next: useStatusPage ? 'post_status_page' : 'deflect_tickets',
    };
  }
}
