const { scored_accounts } = input_data as { scored_accounts: Array<Record<string, unknown>> };

const at_risk_accounts = scored_accounts.filter((a: Record<string, unknown>) => a.health_status !== 'Healthy');

for (const account of at_risk_accounts) {
  const context = `Explain the risk drivers for this customer account in 2-3 sentences:

Account: ${account.name}
Health Score: ${account.health_score}/100 (${account.health_status})
Last Login: ${account.last_login_days} days ago
Usage Score: ${account.usage_score}/100
NPS: ${account.nps !== null ? account.nps : 'Not available'}
Open Tickets: ${account.open_tickets}
Subscription Active: ${account.subscription_active}
Payment Failed: ${account.payment_failed}

Provide a brief explanation of the main risk drivers in plain language.`;

  const agent = await metaphor.agent('risk-explainer');
  const response = await agent.run({ prompt: context });
  
  account.risk_explanation = response.explanation;
}

const result = { scored_accounts };
