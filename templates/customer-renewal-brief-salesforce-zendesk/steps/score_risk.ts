const { account, opportunity, zendesk, stripe } = input_data as {
  account: Record<string, unknown>;
  opportunity: Record<string, unknown> | null;
  zendesk: Record<string, unknown>;
  stripe: Record<string, unknown>;
};

const flags: Array<{ code: string; severity: string; detail: string }> = [];

function daysUntil(dateValue: unknown): number | null {
  if (!dateValue) return null;
  const date = new Date(String(dateValue));
  if (Number.isNaN(date.getTime())) return null;
  return Math.floor((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function daysSince(dateValue: unknown): number | null {
  if (!dateValue) return null;
  const date = new Date(String(dateValue));
  if (Number.isNaN(date.getTime())) return null;
  return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
}

const daysToClose = daysUntil(opportunity?.close_date);
if (!opportunity) {
  flags.push({
    code: 'no_open_opportunity',
    severity: 'high',
    detail: 'No open Salesforce Opportunity was found for this account.',
  });
} else if (daysToClose !== null && daysToClose <= 30) {
  flags.push({
    code: 'renewal_close_soon',
    severity: daysToClose <= 14 ? 'high' : 'medium',
    detail: `Opportunity close date is in ${daysToClose} day(s).`,
  });
}

const lastActivityDays = daysSince(opportunity?.last_activity ?? account.last_activity);
if (lastActivityDays !== null && lastActivityDays > 21) {
  flags.push({
    code: 'stale_crm_activity',
    severity: lastActivityDays > 45 ? 'high' : 'medium',
    detail: `Last Salesforce activity was ${lastActivityDays} day(s) ago.`,
  });
}

const openTickets = Number(zendesk.open_count ?? 0);
const urgentTickets = Number(zendesk.urgent_or_high_count ?? 0);
if (openTickets >= 3) {
  flags.push({
    code: 'support_volume',
    severity: openTickets >= 6 ? 'high' : 'medium',
    detail: `${openTickets} open Zendesk ticket(s) matched this account.`,
  });
}
if (urgentTickets > 0) {
  flags.push({
    code: 'urgent_support',
    severity: 'high',
    detail: `${urgentTickets} high or urgent Zendesk ticket(s) matched this account.`,
  });
}

if (!stripe.matched) {
  flags.push({
    code: 'stripe_unmatched',
    severity: 'medium',
    detail: 'No Stripe customer matched this account. Pass stripe_customer_id to tighten billing lookup.',
  });
} else {
  if (Number(stripe.past_due_count ?? 0) > 0) {
    flags.push({
      code: 'subscription_past_due',
      severity: 'high',
      detail: `${stripe.past_due_count} Stripe subscription(s) are past_due or unpaid.`,
    });
  }
  if (Number(stripe.open_or_uncollectible_invoices ?? 0) > 0) {
    flags.push({
      code: 'open_invoices',
      severity: 'medium',
      detail: `${stripe.open_or_uncollectible_invoices} Stripe invoice(s) are open or uncollectible.`,
    });
  }
}

const highCount = flags.filter((f) => f.severity === 'high').length;
const mediumCount = flags.filter((f) => f.severity === 'medium').length;
const level = highCount > 0 ? 'high' : mediumCount > 0 ? 'medium' : 'low';

const risk = {
  level,
  flag_count: flags.length,
  flags,
  days_to_close: daysToClose,
  days_since_activity: lastActivityDays,
};

const result = { risk };
