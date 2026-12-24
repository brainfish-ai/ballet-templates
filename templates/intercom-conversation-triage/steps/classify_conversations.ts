const { conversations } = input_data as {
  conversations: Array<{
    id: string;
    title: string;
    text: string;
    contact_name: string;
    contact_email: string;
    state: string;
  }>;
};

const classified = [];
for (const conversation of conversations ?? []) {
  const out = await metaphor.agent('intercom-triage-classifier', {
    prompt: [
      `Conversation ${conversation.id}`,
      `Title: ${conversation.title || '(none)'}`,
      `State: ${conversation.state}`,
      `Contact: ${conversation.contact_name || 'unknown'}`,
      '',
      conversation.text || '(no conversation text)',
    ].join('\n'),
  });

  const urgency = ['low', 'medium', 'high'].includes(out?.urgency) ? out.urgency : 'medium';
  const churn = ['low', 'medium', 'high'].includes(out?.churn_risk) ? out.churn_risk : 'low';
  const category = ['bug', 'billing', 'how-to'].includes(out?.category) ? out.category : 'how-to';

  classified.push({
    ...conversation,
    triage: {
      urgency,
      churn_risk: churn,
      category,
      summary: String(out?.summary ?? ''),
      suggested_action: String(out?.suggested_action ?? ''),
    },
  });
}

const result = { classified, count: classified.length };
