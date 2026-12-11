const { drafts } = input_data as { drafts: Array<Record<string, unknown>> };

const summary = `${drafts.length} follow-up email drafts ready for review:\n\n` +
  drafts.map((d: Record<string, unknown>, i: number) => 
    `${i + 1}. ${d.deal_name}\nSubject: ${d.subject}\n${d.body}\n`
  ).join('\n---\n\n');

const approved = await metaphor.waitForInput({
  prompt: 'Review follow-up emails before sending',
  details: summary,
  schema: {
    type: 'object',
    properties: {
      proceed: { type: 'boolean', description: 'Approve and send follow-up emails via Outlook' },
    },
    required: ['proceed'],
  },
});

const result = {
  approved_drafts: approved.proceed ? drafts : [],
};
