const { draft, meeting, contact } = input_data as {
  draft: Record<string, unknown>;
  meeting: Record<string, unknown>;
  contact: Record<string, unknown>;
};

const details = `HubSpot meeting follow-up ready for review

Meeting: ${meeting.title}
Contact: ${contact.name || contact.email} <${draft.to_email}>

Subject: ${draft.subject}

${draft.body}`;

const reply = await metaphor.waitForInput({
  prompt: 'Approve Outlook follow-up before save',
  details,
  schema: {
    type: 'object',
    properties: {
      proceed: { type: 'boolean', description: 'Approve and save the follow-up through Outlook' },
      edited_subject: { type: 'string', description: 'Optional subject override' },
      edited_body: { type: 'string', description: 'Optional body override' },
    },
    required: ['proceed'],
  },
});

const result = {
  approved: Boolean(reply.proceed)
    ? {
        ...draft,
        subject: typeof reply.edited_subject === 'string' && reply.edited_subject.trim()
          ? reply.edited_subject
          : draft.subject,
        body: typeof reply.edited_body === 'string' && reply.edited_body.trim()
          ? reply.edited_body
          : draft.body,
      }
    : null,
};
