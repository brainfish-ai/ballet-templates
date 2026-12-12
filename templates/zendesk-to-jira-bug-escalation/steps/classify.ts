const { ticket } = input_data as {
  ticket: { id: number | string; subject: string; description: string };
};

const res = await metaphor.agent('ticket-bug-classifier', {
  prompt: `Zendesk ticket #${ticket.id}\nSubject: ${ticket.subject}\n\n${ticket.description}`,
});

const classification = ['bug', 'question', 'other'].includes(String(res?.classification))
  ? String(res.classification)
  : 'other';

const result: Record<string, unknown> = {
  classification: {
    label: classification,
    reason: String(res?.reason ?? ''),
    suggested_summary: String(res?.suggested_summary ?? ticket.subject ?? '').slice(0, 120),
  },
};

// Non-bugs skip Jira search/create and go straight to the Zendesk note.
if (classification !== 'bug') {
  result.__next = 'note_zendesk';
}
