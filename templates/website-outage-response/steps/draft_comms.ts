const { incident, config, severity, channel_id } = input_data as {
  incident: { id: string; service: string; title: string; message: string };
  config: { company_name: string; status_page_url: string };
  severity: { severity: string; summary: string; affected: string[] };
  channel_id: string;
};

// The agent only sees confirmed facts from this run. It must not guess a cause or a restore time.
const facts = [
  `Company: ${config.company_name}`,
  `What we know: ${severity.summary}`,
  `Affected: ${severity.affected.length ? severity.affected.join(', ') : 'not yet confirmed'}`,
  `Severity: ${severity.severity}`,
  `Status page: ${config.status_page_url || 'none'}`,
].join('\n');

const res = await metaphor.agent('outage-comms-writer', { prompt: facts });

const drafts = {
  email_subject: String(res?.email_subject ?? `An update on our ${incident.service}`).slice(0, 150),
  email_body: String(
    res?.email_body ??
      `We are sorry. We are having a problem with our ${incident.service}. We are working on it and will share more as soon as we can.`,
  ),
  status_update: String(res?.status_update ?? 'We are continuing to investigate. We will share another update soon.'),
  social_post: String(res?.social_post ?? ''),
};

// Post the drafts for the team to read. Nothing here reaches customers.
const posted = await metaphor.integration('slack_bot', 'messages.send', {
  channel: channel_id,
  text: [
    `*Draft customer comms for ${incident.id} (not sent)*`,
    `*Email subject:* ${drafts.email_subject}`,
    `*Email:*\n${drafts.email_body}`,
    `*Status page update:*\n${drafts.status_update}`,
    drafts.social_post ? `*Social post (a person publishes this):*\n${drafts.social_post}` : '',
    'Approve, edit or reject in the run in Ballet. Nothing goes out until someone approves.',
  ]
    .filter(Boolean)
    .join('\n\n'),
});
if (!posted.ok) {
  throw new Error(`Failed to post the drafts to Slack: ${posted.error?.message ?? JSON.stringify(posted.error)}`);
}

const result = { at: new Date().toISOString(), drafts };
