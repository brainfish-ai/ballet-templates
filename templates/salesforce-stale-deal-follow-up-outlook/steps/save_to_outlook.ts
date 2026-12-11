const { approved_drafts } = input_data as { approved_drafts: Array<Record<string, unknown>> };

if (approved_drafts.length === 0) {
  const result = { saved: 0 };
  return;
}

const outlook = await metaphor.integration('outlook', 'createDraft');

for (const draft of approved_drafts) {
  await outlook.createDraft({
    subject: draft.subject,
    body: { contentType: 'Text', content: String(draft.body) },
    toRecipients: [{ emailAddress: { address: String(draft.to_email) } }],
  });
}

const result = { saved: approved_drafts.length };
