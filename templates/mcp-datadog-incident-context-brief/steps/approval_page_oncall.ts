const { brief, context, oncall_handle, slack_channel_id } = input_data as {
  brief: string;
  context: Record<string, unknown>;
  oncall_handle?: string;
  slack_channel_id: string;
};

const details = [
  `Slack channel: ${slack_channel_id}`,
  `On-call: ${oncall_handle || 'not set'}`,
  `Monitor: ${context.monitor_name}`,
  `Status: ${context.status}`,
  '',
  'Brief:',
  brief,
  '',
  `Source log: ${JSON.stringify(context.source_log ?? [])}`,
].join('\n');

const reply = await metaphor.waitForInput({
  prompt: 'Approve paging on-call in Slack?',
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Approve posting the incident brief to Slack',
      },
      notes: {
        type: 'string',
        description: 'Optional notes for the page or denial reason',
      },
    },
    required: ['approved'],
  },
});

const approved = Boolean(reply?.approved);

const result = {
  decision: {
    approved,
    notes: String(reply?.notes ?? ''),
    decided_at: new Date().toISOString(),
  },
};
