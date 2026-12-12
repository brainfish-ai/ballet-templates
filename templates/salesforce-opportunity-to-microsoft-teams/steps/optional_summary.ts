const { opportunity, amount_threshold } = input_data as {
  opportunity: Record<string, unknown>;
  amount_threshold?: number;
};

const threshold = typeof amount_threshold === 'number' && !Number.isNaN(amount_threshold)
  ? amount_threshold
  : 25000;
const amount = Number(opportunity.amount ?? 0);

if (!(amount > threshold)) {
  const result = {
    summary: null,
    skipped: true,
    reason: `amount ${amount} is at or below threshold ${threshold}`,
    threshold,
  };
  return;
}

const prompt = `Summarize this Salesforce opportunity for a Microsoft Teams sales alert:

Name: ${opportunity.name}
Amount: ${opportunity.amount}
Stage: ${opportunity.stage}
Account: ${opportunity.account_name}
Region: ${opportunity.region}
Owner: ${opportunity.owner_name}
Industry: ${opportunity.account_industry}`;

const response = await metaphor.agent('opportunity-summarizer', { prompt });

const result = {
  summary: response?.summary ?? null,
  skipped: false,
  reason: null,
  threshold,
};
