const { digest, report_date } = input_data as {
  digest: {
    total_count: number;
    total_amount: number;
    weighted_pipeline: number;
    slipped_count: number;
    slipped_amount: number;
    renewal_count: number;
    renewal_amount: number;
    stages: Record<string, { count: number; amount: number; weighted: number }>;
    slipped: Array<{ name: string; amount: number; close_date: string | null }>;
    renewals: Array<{ name: string; amount: number; close_date: string | null }>;
  };
  report_date: string;
};

const stageLines = Object.entries(digest.stages)
  .map(([stage, data]) => `${stage}: ${data.count} deals / $${data.amount.toFixed(2)}`)
  .join('\n');

const slippedLines = (digest.slipped || [])
  .slice(0, 8)
  .map((deal) => `${deal.name} / $${Number(deal.amount).toFixed(2)} / close ${deal.close_date}`)
  .join('\n');

const renewalLines = (digest.renewals || [])
  .slice(0, 8)
  .map((deal) => `${deal.name} / $${Number(deal.amount).toFixed(2)} / close ${deal.close_date}`)
  .join('\n');

const prompt = `Weekly Salesforce pipeline digest for ${report_date}:
Open deals: ${digest.total_count}
Total amount: $${digest.total_amount.toFixed(2)}
Weighted pipeline: $${digest.weighted_pipeline.toFixed(2)}
Slipped deals: ${digest.slipped_count} totaling $${digest.slipped_amount.toFixed(2)}
Upcoming renewals: ${digest.renewal_count} totaling $${digest.renewal_amount.toFixed(2)}

By stage:
${stageLines || 'No open opportunities'}

Slipped:
${slippedLines || 'None'}

Renewals:
${renewalLines || 'None'}

Write a 2 to 3 sentence narrative using only these numbers.`;

const response = await metaphor.agent('outlook-pipeline-digest-writer', { prompt });

const result = {
  narrative: String(
    response?.narrative ??
      `Open pipeline is ${digest.total_count} deals totaling $${digest.total_amount.toFixed(2)}, with ${digest.slipped_count} slipped and ${digest.renewal_count} upcoming renewals.`,
  ),
};
