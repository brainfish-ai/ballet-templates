const { accounts } = input_data as { accounts: Array<Record<string, unknown>> };

function daysSince(value: unknown): number | null {
  if (!value) return null;
  const ms = Date.parse(String(value));
  if (Number.isNaN(ms)) return null;
  return Math.floor((Date.now() - ms) / (1000 * 60 * 60 * 24));
}

function healthStatus(score: number): string {
  if (score >= 70) return 'Healthy';
  if (score >= 50) return 'Watch';
  if (score >= 30) return 'At Risk';
  return 'Critical';
}

const scored_accounts = [];

for (const account of accounts) {
  let score = 100;
  const deductions: string[] = [];

  const loginDays = daysSince(account.last_login ?? account.last_activity);
  if (loginDays === null) {
    score -= 30;
    deductions.push('-30 inactivity (no login/activity date)');
  } else if (loginDays > 60) {
    score -= 25;
    deductions.push(`-25 inactivity (${loginDays} days since last login/activity)`);
  } else if (loginDays > 30) {
    score -= 15;
    deductions.push(`-15 inactivity (${loginDays} days since last login/activity)`);
  } else if (loginDays > 14) {
    score -= 10;
    deductions.push(`-10 inactivity (${loginDays} days since last login/activity)`);
  }

  const usage = account.product_usage_score == null ? null : Number(account.product_usage_score);
  if (usage !== null && !Number.isNaN(usage)) {
    if (usage < 25) {
      score -= 20;
      deductions.push(`-20 low product usage (${usage}/100)`);
    } else if (usage < 50) {
      score -= 10;
      deductions.push(`-10 moderate product usage (${usage}/100)`);
    }
  }

  const nps = account.nps == null ? null : Number(account.nps);
  if (nps !== null && !Number.isNaN(nps)) {
    if (nps <= 6) {
      score -= 15;
      deductions.push(`-15 low NPS (${nps})`);
    } else if (nps <= 8) {
      score -= 5;
      deductions.push(`-5 passive NPS (${nps})`);
    }
  }

  const openTickets = Number(account.open_tickets ?? 0);
  if (openTickets >= 5) {
    score -= 20;
    deductions.push(`-20 high support volume (${openTickets} open tickets)`);
  } else if (openTickets >= 3) {
    score -= 12;
    deductions.push(`-12 elevated support volume (${openTickets} open tickets)`);
  } else if (openTickets >= 1) {
    score -= 5;
    deductions.push(`-5 open support tickets (${openTickets})`);
  }

  const subStatus = account.subscription_status ? String(account.subscription_status) : null;
  if (!subStatus) {
    score -= 20;
    deductions.push('-20 no active Stripe subscription found');
  } else if (subStatus === 'past_due') {
    score -= 15;
    deductions.push('-15 subscription past_due');
  } else if (subStatus === 'canceled' || subStatus === 'unpaid') {
    score -= 25;
    deductions.push(`-25 subscription ${subStatus}`);
  }

  const failedPayments = Number(account.failed_payments ?? 0);
  if (failedPayments >= 2) {
    score -= 20;
    deductions.push(`-20 payment failures (${failedPayments} open/uncollectible invoices)`);
  } else if (failedPayments >= 1) {
    score -= 10;
    deductions.push(`-10 payment failure (${failedPayments} open/uncollectible invoice)`);
  }

  score = Math.max(0, Math.min(100, score));
  const status = healthStatus(score);

  scored_accounts.push({
    account_id: account.sf_id,
    account_name: account.name,
    owner_name: account.owner_name,
    owner_email: account.owner_email,
    health_score: score,
    health_status: status,
    stripe_mrr: account.stripe_mrr,
    open_tickets: openTickets,
    subscription_status: subStatus,
    failed_payments: failedPayments,
    deductions,
    risk_notes: deductions.length > 0
      ? `Started at 100. ${deductions.join('; ')}. Final health score ${score}/100 (${status}).`
      : `Started at 100. No deductions. Final health score ${score}/100 (${status}).`,
  });
}

const result = { scored_accounts };
