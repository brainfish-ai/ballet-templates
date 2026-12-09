const { drafts, incident_id } = input_data as {
  drafts: { email_subject: string; email_body: string; status_update: string; social_post: string };
  incident_id: string;
};

// The run parks here until a person replies. Nothing below runs, and nothing is sent, before then.
const approval = await metaphor.waitForInput({
  prompt: `Approve customer comms for ${incident_id}?`,
  details: `Email subject: ${drafts.email_subject}\n\nEmail:\n${drafts.email_body}\n\nStatus page update:\n${drafts.status_update}\n\nSocial post (published by a person):\n${drafts.social_post}`,
  schema: {
    type: 'object',
    properties: {
      approved: { type: 'boolean', description: 'Approve to send the email and post the status page update' },
      edited_email_body: { type: 'string', description: 'Optional: replace the email body' },
      edited_status_update: { type: 'string', description: 'Optional: replace the status page update' },
      notes: { type: 'string', description: 'Optional: why it was rejected or what you changed' },
    },
    required: ['approved'],
  },
});

const approved = Boolean(approval?.approved);
const result: Record<string, unknown> = {
  at: new Date().toISOString(),
  approved,
  email_subject: drafts.email_subject,
  email_body: approval?.edited_email_body || drafts.email_body,
  status_update: approval?.edited_status_update || drafts.status_update,
  social_post: drafts.social_post,
  notes: approval?.notes ?? '',
};
if (!approved) result.__next = 'record_timeline';
