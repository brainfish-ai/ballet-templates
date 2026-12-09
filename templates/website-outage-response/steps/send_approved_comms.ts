const { approved, config, channel_id, incident_id } = input_data as {
  approved: { email_subject: string; email_body: string; social_post: string };
  config: { customer_notify_emails: string[]; status_page_id: string };
  channel_id: string;
  incident_id: string;
};

const sentTo: string[] = [];
const failedTo: string[] = [];

// One message per recipient so a bad address never blocks the rest. Only approved wording goes out.
for (const to of config.customer_notify_emails) {
  const sent = await metaphor.integration('gmail', 'messages.send', {
    to: [to],
    subject: approved.email_subject,
    body: approved.email_body,
    contentType: 'text',
  });
  if (sent.ok) sentTo.push(to);
  else failedTo.push(to);
}

// The social post is not published automatically. It goes to the team channel for a person to post.
if (approved.social_post) {
  await metaphor.integration('slack_bot', 'messages.send', {
    channel: channel_id,
    text: `*Approved social post for ${incident_id}. Publish it from your own account:*\n\n${approved.social_post}`,
  });
}

const result: Record<string, unknown> = {
  at: new Date().toISOString(),
  emails_sent: sentTo.length,
  emails_failed: failedTo.length,
  social_post_shared_in_slack: Boolean(approved.social_post),
  __next: config.status_page_id ? 'update_status_page' : 'record_timeline',
};
