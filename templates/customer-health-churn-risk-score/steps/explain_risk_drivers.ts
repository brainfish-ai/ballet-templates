const { scored_accounts } = input_data as { scored_accounts: Array<Record<string, unknown>> };

const explained = [];

for (const account of scored_accounts) {
  // AI explains drivers only. The numeric health score stays deterministic.
  if (Number(account.health_score) >= 70) {
    explained.push({
      ...account,
      explanation: 'Health score is in the Healthy range; no urgent churn drivers flagged by the formula.',
    });
    continue;
  }

  const context = `Explain the churn risk for this customer in 1-2 sentences for a CS team member:

Account: ${account.account_name}
Health Score: ${account.health_score}/100 (${account.health_status})
Formula notes: ${account.risk_notes}
Open tickets: ${account.open_tickets}
Subscription: ${account.subscription_status || 'unknown'}
Failed payments: ${account.failed_payments}
MRR: ${account.stripe_mrr != null ? `$${account.stripe_mrr}` : 'Unknown'}

Write a brief, actionable explanation of the risk drivers. Do not invent metrics that were not provided.`;

  const response = await metaphor.agent('churn-explainer', { prompt: context });

  explained.push({
    ...account,
    explanation: response.explanation,
  });
}

const result = { scored_accounts: explained };
