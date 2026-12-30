const { submission, score, explanation, request_hubspot_writeback } = input_data as {
  submission: { email: string; name?: string | null; contact_id?: string | null };
  score: { score: number; high_risk: boolean; signals: string[] };
  explanation: { text: string; recommended_action: string };
  request_hubspot_writeback?: boolean | string;
};

const writebackRequested =
  request_hubspot_writeback === true
  || String(request_hubspot_writeback ?? '').toLowerCase() === 'true';

let result: Record<string, unknown>;

if (!score.high_risk || !writebackRequested) {
  result = {
    approval: {
      approved: false,
      skipped: true,
      notes: !score.high_risk
        ? 'Low risk; HubSpot writeback not requested'
        : 'High risk but request_hubspot_writeback is false',
      decided_at: new Date().toISOString(),
    },
  };
} else {
  const details = [
    `Email: ${submission.email}`,
    submission.name ? `Name: ${submission.name}` : null,
    `Score: ${score.score}`,
    `Signals: ${(score.signals || []).join(', ')}`,
    `AI: ${explanation.text}`,
    `Recommended: ${explanation.recommended_action}`,
    'Approve HubSpot contact property updates for this signup?',
  ]
    .filter(Boolean)
    .join('\n');

  const reply = await metaphor.waitForInput({
    prompt: 'Approve HubSpot writeback for this high-risk signup?',
    details,
    schema: {
      type: 'object',
      properties: {
        approved: {
          type: 'boolean',
          description: 'Approve HubSpot property updates',
        },
        notes: {
          type: 'string',
          description: 'Security reviewer notes',
        },
      },
      required: ['approved'],
    },
  });

  result = {
    approval: {
      approved: Boolean(reply?.approved),
      skipped: false,
      notes: String(reply?.notes ?? ''),
      decided_at: new Date().toISOString(),
    },
  };
}