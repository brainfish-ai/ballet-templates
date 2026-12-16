const { draft, approved } = input_data as {
  draft: Record<string, unknown>;
  approved: Record<string, unknown> | null;
};

let result: Record<string, unknown>;

if (!approved) {
  result = { saved: false, reason: 'Follow-up not approved' };
} else {
  const res = await metaphor.integration('outlook', 'messages.send', {
    to: [String(approved.to_email)],
    subject: String(approved.subject),
    body: String(approved.body),
    contentType: 'Text',
  });

  if (!res.ok) {
    throw new Error(`Outlook follow-up save failed: ${res.error?.message ?? 'unknown error'}`);
  }

  result = {
    saved: true,
    to_email: approved.to_email,
    subject: approved.subject,
    meeting_id: approved.meeting_id ?? draft.meeting_id,
  };
}
