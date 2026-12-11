const { deal, is_stuck } = input_data as { 
  deal: Record<string, unknown>;
  is_stuck: boolean;
};

if (!is_stuck) {
  const result = { next_step: null };
  return;
}

const context = `This HubSpot deal is stuck. Write a brief next-step note (1-2 sentences) for the owner:

Deal: ${deal.name}
Stage: ${deal.stage}
Amount: ${deal.amount}
Close Date: ${deal.close_date}
Company: ${deal.company_name}

Suggest a specific action the owner can take to move the deal forward.`;

const agent = await metaphor.agent('next-step-writer');
const response = await agent.run({ prompt: context });

const result = { next_step: response.next_step };
