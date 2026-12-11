const { scored_accounts } = input_data as { scored_accounts: Array<Record<string, unknown>> };

const explained = [];

for (const account of scored_accounts) {
  const context = `Explain the churn risk for this customer in 1-2 sentences for a CS team member:

Account: ${account.account_name}
Risk Score: ${account.risk_score}/100 (${account.risk_level})
Reasoning: ${account.reasoning}

Write a brief, actionable explanation.`;

  const response = await metaphor.agent('churn-explainer', { prompt: context });

  explained.push({
    ...account,
    explanation: response.explanation,
  });
}

const result = { scored_accounts: explained };
