const { contact, meeting, draft, approved, outlook } = input_data as {
  contact: { id?: string; email?: string | null };
  meeting: { id?: string; title?: string };
  draft: { subject?: string };
  approved: Record<string, unknown> | null;
  outlook: { saved?: boolean; reason?: string };
};

let result: Record<string, unknown>;

if (!approved || !outlook?.saved) {
  result = {
    logged: false,
    reason: outlook?.reason || 'Follow-up not approved or not saved to Outlook',
  };
} else if (!contact?.id) {
  result = { logged: false, reason: 'Missing HubSpot contact id' };
} else {
  const note = [
    `Meeting follow-up logged ${new Date().toISOString()}`,
    `Meeting: ${meeting.title || meeting.id}`,
    `Subject: ${approved.subject || draft.subject}`,
    `Recipient: ${approved.to_email || contact.email}`,
  ].join('\n');

  const updateRes = await metaphor.integration('hubspot', 'contacts.update', {
    contactId: contact.id,
    properties: {
      ballet_meeting_follow_up: note.slice(0, 65000),
    },
  });

  if (!updateRes.ok) {
    throw new Error(
      `HubSpot activity log failed: ${updateRes.error?.message ?? 'unknown error'}. Create contact property ballet_meeting_follow_up or edit this step.`,
    );
  }

  result = {
    logged: true,
    contact_id: contact.id,
    meeting_id: meeting.id,
  };
}
