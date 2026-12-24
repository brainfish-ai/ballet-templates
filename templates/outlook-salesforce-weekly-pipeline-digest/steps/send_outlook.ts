const { digest, narrative, report_date, digest_to } = input_data as {
  digest: {
    total_count: number;
    total_amount: number;
    weighted_pipeline: number;
    slipped_count: number;
    slipped_amount: number;
    renewal_count: number;
    renewal_amount: number;
    stages: Record<string, { count: number; amount: number }>;
    slipped: Array<{ name: string; amount: number; close_date: string | null; owner_name: string | null }>;
    renewals: Array<{ name: string; amount: number; close_date: string | null; owner_name: string | null }>;
  };
  narrative: string;
  report_date: string;
  digest_to: string;
};

const to = String(digest_to || '').trim();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) {
  throw new Error('digest_to must be a bare email address');
}

const stageLines = Object.entries(digest.stages)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([stage, data]) => `- ${stage}: ${data.count} deals, $${data.amount.toFixed(2)}`)
  .join('\n');

const slippedLines = (digest.slipped || [])
  .slice(0, 10)
  .map((deal) => `- ${deal.name} (${deal.owner_name || 'unassigned'}): $${Number(deal.amount).toFixed(2)} close ${deal.close_date}`)
  .join('\n');

const renewalLines = (digest.renewals || [])
  .slice(0, 10)
  .map((deal) => `- ${deal.name} (${deal.owner_name || 'unassigned'}): $${Number(deal.amount).toFixed(2)} close ${deal.close_date}`)
  .join('\n');

const body = [
  `Weekly Salesforce pipeline digest for ${report_date}`,
  '',
  narrative,
  '',
  `Open deals: ${digest.total_count}`,
  `Total amount: $${digest.total_amount.toFixed(2)}`,
  `Weighted pipeline: $${digest.weighted_pipeline.toFixed(2)}`,
  `Slipped deals: ${digest.slipped_count} totaling $${digest.slipped_amount.toFixed(2)}`,
  `Upcoming renewals: ${digest.renewal_count} totaling $${digest.renewal_amount.toFixed(2)}`,
  '',
  'By stage:',
  stageLines || '- none',
  '',
  'Slipped:',
  slippedLines || '- none',
  '',
  'Upcoming renewals:',
  renewalLines || '- none',
].join('\n');

const sendRes = await metaphor.integration('outlook', 'messages.send', {
  to: [to],
  subject: `Salesforce weekly pipeline digest ${report_date}`,
  body,
  contentType: 'text',
});

if (!sendRes.ok) {
  throw new Error(`Outlook digest send failed: ${sendRes.error?.message ?? 'unknown error'}`);
}

const result = {
  sent: true,
  to,
  report_date,
  slipped_count: digest.slipped_count,
  renewal_count: digest.renewal_count,
};
