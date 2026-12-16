const { meeting, contact } = input_data as {
  meeting: Record<string, unknown>;
  contact: Record<string, unknown>;
};

const prompt = `Draft a follow-up email after this HubSpot meeting.

Meeting: ${meeting.title}
When: ${meeting.start_time || 'unknown'}
Outcome: ${meeting.outcome || 'not set'}
Notes: ${meeting.body || 'No notes'}

Contact: ${contact.name || contact.email}
Email: ${contact.email}
Company: ${contact.company || 'unknown'}
Title: ${contact.job_title || 'unknown'}

Write a brief professional follow-up.`;

const response = await metaphor.agent('follow-up-drafter', { prompt });

const result = {
  draft: {
    to_email: String(contact.email),
    contact_id: contact.id,
    subject: String(response?.subject ?? `Follow-up: ${meeting.title}`),
    body: String(
      response?.body ??
        `Hi ${contact.first_name || 'there'},\n\nThanks for meeting about ${meeting.title}. Looking forward to the next step.\n\nBest regards`,
    ),
    meeting_id: meeting.id,
  },
};
