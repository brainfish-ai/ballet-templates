const { deals } = input_data as { deals: Array<Record<string, unknown>> };

const flaggedDeals = deals.filter((d: Record<string, unknown>) => d.is_flagged === true);

const scoredDeals = [];

for (const deal of flaggedDeals) {
  const prompt = `Analyze this Salesforce opportunity for churn or stall risk:
  
Opportunity: ${deal.name}
Account: ${deal.account_name}
Amount: ${deal.amount}
Close Date: ${deal.close_date}
Days since last touch: ${deal.days_since_last_touch}
Days to close: ${deal.days_to_close}

Score the risk from 1 (low) to 10 (high) and provide a 1-sentence reason.`;

  const agent = await metaphor.agent('deal-risk-scorer');
  const response = await agent.run({ prompt });
  
  scoredDeals.push({
    ...deal,
    risk_score: response.risk_score,
    risk_reason: response.risk_reason,
  });
}

const result = { scored_deals: scoredDeals };
