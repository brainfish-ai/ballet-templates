const { summary, brief, decision, manager_email } = input_data as {
  summary: Record<string, unknown>;
  brief: { headline?: string; brief?: string; follow_ups?: string[] };
  decision: { approved: boolean; notes?: string; manager_email?: string };
  manager_email?: string;
};

const to = String(decision?.manager_email || manager_email || '').trim();

let result: Record<string, unknown>;

if (!decision?.approved) {
  result = {
    sent: false,
    reason: 'Not approved',
    to: to || null,
  };
} else if (!to) {
  result = {
    sent: false,
    reason: 'No manager email',
    to: null,
  };
} else {
  const followUps = (brief.follow_ups || []).map((f) => `- ${f}`).join('\n');
  const body = [
    brief.headline || 'Entra ID MFA fraud alert',
    '',
    brief.brief || '',
    '',
    `Event count: ${(summary as { event_count?: number }).event_count ?? 0}`,
    followUps ? `Follow-ups:\n${followUps}` : null,
    decision.notes ? `Approver notes: ${decision.notes}` : null,
    '',
    'This message was sent from a Ballet automation after human approval.',
  ]
    .filter(Boolean)
    .join('\n');

  const sendRes = await metaphor.integration('outlook', 'messages.send', {
    to: [to],
    subject: 'Entra ID MFA fraud and risky sign-in summary',
    body,
    contentType: 'text',
  });

  if (!sendRes.ok) {
    throw new Error(`Outlook manager notify failed: ${sendRes.error?.message ?? 'unknown error'}`);
  }

  result = {
    sent: true,
    to,
    outlook_sent: true,
    notified_at: new Date().toISOString(),
  };
}