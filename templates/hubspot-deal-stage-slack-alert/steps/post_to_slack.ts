const { deal, is_stuck, next_step } = input_data as { 
  deal: Record<string, unknown>;
  is_stuck: boolean;
  next_step: Record<string, unknown> | null;
};

let message = `📊 Deal stage change: *${deal.name}*\nStage: ${deal.stage}\nAmount: ${deal.amount}\nOwner: ${deal.owner_name}`;

if (is_stuck && next_step) {
  message += `\n\n⚠️ This deal is stuck. Next step: ${next_step.next_step}`;
}

const res = await metaphor.integration('slack_bot', 'messages.send', {
  channel: '#sales-pipeline',
  text: message,
});

if (!res.ok) {
  throw new Error(`Slack post failed: ${res.error?.message ?? 'unknown error'}`);
}

const result = { posted: true, was_stuck: is_stuck };
