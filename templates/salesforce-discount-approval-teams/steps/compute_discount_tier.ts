const { opportunity, requested_discount_percent, approver_email } = input_data as {
  opportunity: Record<string, unknown>;
  requested_discount_percent: number | string;
  approver_email: string;
};

const percent = Number(requested_discount_percent);
if (!Number.isFinite(percent) || percent < 0) {
  throw new Error(`Invalid requested_discount_percent: ${requested_discount_percent}`);
}

// Deterministic policy thresholds. Edit these numbers to match your sales policy.
let tier_name: 'manager' | 'director' | 'vp';
let threshold_label: string;
if (percent < 10) {
  tier_name = 'manager';
  threshold_label = 'under 10%';
} else if (percent < 20) {
  tier_name = 'director';
  threshold_label = '10% to under 20%';
} else {
  tier_name = 'vp';
  threshold_label = '20% or more';
}

const discounted_amount =
  opportunity.amount != null ? Number(opportunity.amount) * (1 - percent / 100) : null;

const result = {
  tier: {
    name: tier_name,
    threshold_label,
    requested_discount_percent: percent,
    discounted_amount,
    named_approver: approver_email,
    policy: [
      { max_exclusive: 10, tier: 'manager' },
      { max_exclusive: 20, tier: 'director' },
      { max_exclusive: null, tier: 'vp' },
    ],
  },
};
