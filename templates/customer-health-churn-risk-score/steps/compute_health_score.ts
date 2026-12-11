const { accounts } = input_data as { accounts: Array<Record<string, unknown>> };

const scored = [];

for (const account of accounts) {
  const context = `Score this customer's churn risk (0-100, where 100 = highest risk):

Name: ${account.name}
Last Activity: ${account.last_activity || 'Never'}
Support Tickets (last 90d): ${account.support_tickets}
MRR: ${account.stripe_mrr ? `$${account.stripe_mrr}` : 'Unknown'}

Return:
- risk_score: 0-100
- risk_level: One of "Low", "Medium", "High", "Critical"
- reasoning: Brief explanation (1-2 sentences)`;

  const response = await metaphor.agent('churn-scorer', { prompt: context });

  scored.push({
    account_id: account.sf_id,
    account_name: account.name,
    risk_score: response.risk_score,
    risk_level: response.risk_level,
    reasoning: response.reasoning,
  });
}

const result = { scored };
