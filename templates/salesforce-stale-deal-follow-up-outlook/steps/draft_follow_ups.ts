const { stale_deals } = input_data as { stale_deals: Array<Record<string, unknown>> };

const drafts = [];

for (const deal of stale_deals) {
  const context = `Draft a follow-up email for this stalled Salesforce opportunity:

Opportunity: ${deal.name}
Account: ${deal.account_name} (${deal.account_industry || 'Industry unknown'})
Stage: ${deal.stage}
Amount: ${deal.amount}
Close Date: ${deal.close_date}
Last Activity: ${deal.last_activity}
Description: ${deal.description || 'No description'}

Write a brief, professional follow-up email (3-4 sentences) that re-engages the prospect without being pushy. Reference the opportunity context and ask an open-ended question.`;

  const agent = await metaphor.agent('follow-up-drafter');
  const response = await agent.run({ prompt: context });
  
  drafts.push({
    deal_id: deal.id,
    deal_name: deal.name,
    to_email: deal.owner_email,
    subject: response.subject,
    body: response.body,
  });
}

const result = { drafts };
