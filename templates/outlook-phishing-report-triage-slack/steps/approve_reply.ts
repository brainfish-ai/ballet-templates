const { reports, scoring, verdict } = input_data as {
  reports: Array<{ message_id: string; subject?: string; reporter_email?: string | null }>;
  scoring: { summary?: Record<string, unknown> };
  verdict: { summary?: string; items?: Array<{ message_id: string; disposition: string; suggested_reply_to_reporter: string }> };
};

const itemById = new Map((verdict.items || []).map((i) => [i.message_id, i]));

const details = [
  verdict.summary || 'Phishing triage batch',
  `Scoring: ${JSON.stringify(scoring.summary || {})}`,
  '',
  ...(reports || []).map((r) => {
    const v = itemById.get(r.message_id);
    return [
      `Message: ${r.message_id}`,
      `Subject: ${r.subject}`,
      `Reporter: ${r.reporter_email || 'unknown'}`,
      `Disposition: ${v?.disposition || 'pending'}`,
      `Suggested reply: ${(v?.suggested_reply_to_reporter || '').slice(0, 400)}`,
      '',
    ].join('\n');
  }),
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: 'Approve sending Outlook replies to reporters for this batch?',
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Send approved reporter replies through Outlook',
      },
      notes: {
        type: 'string',
        description: 'Security notes for the audit log',
      },
      message_ids_to_reply: {
        type: 'array',
        items: { type: 'string' },
        description: 'Optional subset of message_id values to reply to (default all with reporter email)',
      },
    },
    required: ['approved'],
  },
});

const result = {
  decision: {
    approved: Boolean(reply?.approved),
    notes: String(reply?.notes ?? ''),
    message_ids_to_reply: Array.isArray(reply?.message_ids_to_reply)
      ? reply.message_ids_to_reply.map((id: unknown) => String(id))
      : [],
    decided_at: new Date().toISOString(),
  },
};