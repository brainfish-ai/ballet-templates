const { accounts } = input_data as { accounts: Array<Record<string, unknown>> };

const scored_accounts = accounts.map((account: Record<string, unknown>) => {
  let score = 100;
  
  if (account.last_login_days > 30) score -= 20;
  else if (account.last_login_days > 14) score -= 10;
  
  if (account.usage_score < 30) score -= 25;
  else if (account.usage_score < 50) score -= 15;
  
  if (account.nps !== null) {
    if (account.nps < 7) score -= 15;
    else if (account.nps >= 9) score += 10;
  }
  
  if (account.open_tickets > 3) score -= 15;
  else if (account.open_tickets > 1) score -= 5;
  
  if (!account.subscription_active) score -= 30;
  if (account.payment_failed) score -= 25;
  
  return {
    ...account,
    health_score: Math.max(score, 0),
    health_status: score >= 70 ? 'Healthy' : score >= 40 ? 'At Risk' : 'Critical',
  };
});

const result = { scored_accounts };
