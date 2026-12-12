const { decision, brief, slack_channel_id, oncall_handle } = input_data as {
  decision: { approved: boolean; notes: string; decided_at: string };
  brief: string;
  slack_channel_id: string;
  oncall_handle?: string;
};

let result: Record<string, unknown>;

if (!decision?.approved) {
  result = {
    posted: false,
    reason: 'Paging was not approved',
    notes: decision?.notes ?? '',
  };
} else {
  const mention = oncall_handle ? `${oncall_handle} ` : '';
  const text = [
    `${mention}*Datadog incident page*`,
    brief,
    decision.notes ? `_Approver notes:_ ${decision.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n\n');

  const posted = await metaphor.mcp('slack', 'slack_send_message', {
    channel_id: slack_channel_id,
    text,
  });

  result = {
    posted: true,
    slack_channel_id,
    response: posted,
  };
}
