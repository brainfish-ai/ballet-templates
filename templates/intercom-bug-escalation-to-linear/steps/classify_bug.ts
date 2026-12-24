const { conversation } = input_data as {
  conversation: { id: string; title: string; transcript: string };
};

const res = await metaphor.agent('intercom-bug-triage', {
  prompt: `Intercom conversation ${conversation.id}\nTitle: ${conversation.title}\n\n${conversation.transcript}`,
});

const classification = ['bug', 'question', 'other'].includes(String(res?.classification))
  ? String(res.classification)
  : 'other';

const result: Record<string, unknown> = {
  classification: {
    label: classification,
    reason: String(res?.reason ?? ''),
    suggested_summary: String(res?.suggested_summary ?? conversation.title ?? '').slice(0, 120),
    steps_to_reproduce: String(res?.steps_to_reproduce ?? ''),
  },
};

if (classification !== 'bug') {
  result.__next = 'note_intercom';
}
