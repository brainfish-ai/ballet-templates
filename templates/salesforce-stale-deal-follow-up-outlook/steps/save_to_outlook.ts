const { approved_drafts } = input_data as { approved_drafts: Array<Record<string, unknown>> };

if (approved_drafts.length === 0) {
  const result = { sent: 0 };
  return;
}

for (const draft of approved_drafts) {
  const res = await metaphor.integration('outlook', 'messages.send', {
    to: [String(draft.to_email)],
    subject: String(draft.subject),
    body: String(draft.body),
    contentType: 'Text',
  });
  if (!res.ok) {
    throw new Error(`Outlook send failed for ${draft.deal_name}: ${res.error?.message ?? 'unknown error'}`);
  }
}

const result = { sent: approved_drafts.length };
