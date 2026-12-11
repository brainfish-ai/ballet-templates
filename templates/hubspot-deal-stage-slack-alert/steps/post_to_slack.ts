const { deal, is_stuck, next_step } = input_data as { 
  deal: Record<string, unknown>;
  is_stuck: boolean;
  next_step: Record<string, unknown> | null;
};

const slack = await metaphor.integration('slack_bot', 'postMessage');

let message = `📊 Deal stage change: *${deal.name}*\nStage: ${deal.stage}\nAmount: ${deal.amount}\nOwner: ${deal.owner_name}`;

if (is_stuck && next_step) {
  message += `\n\n⚠️ This deal is stuck. Next step: ${next_step.next_step}`;
}

await slack.postMessage({
  channel: '#sales-pipeline',
  text: message,
});

const result = { posted: true, was_stuck: is_stuck };
