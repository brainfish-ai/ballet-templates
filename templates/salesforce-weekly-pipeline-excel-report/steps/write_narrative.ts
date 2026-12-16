const { metrics, report_date } = input_data as {
  metrics: {
    total_count: number;
    total_amount: number;
    weighted_pipeline: number;
    stages: Record<string, { count: number; amount: number; weighted: number }>;
  };
  report_date: string;
};

const stageLines = Object.entries(metrics.stages)
  .map(
    ([stage, data]) =>
      `${stage}: ${data.count} deals / $${data.amount.toFixed(2)} / weighted $${data.weighted.toFixed(2)}`,
  )
  .join('\n');

const prompt = `Weekly Salesforce pipeline metrics for ${report_date}:
Total open deals: ${metrics.total_count}
Total amount: $${metrics.total_amount.toFixed(2)}
Weighted pipeline: $${metrics.weighted_pipeline.toFixed(2)}

By stage:
${stageLines || 'No open opportunities'}

Write a 2 to 3 sentence executive narrative using only these numbers.`;

const response = await metaphor.agent('pipeline-narrative-writer', { prompt });

const result = {
  narrative: String(
    response?.narrative ??
      `Open pipeline is ${metrics.total_count} deals totaling $${metrics.total_amount.toFixed(2)} with $${metrics.weighted_pipeline.toFixed(2)} weighted.`,
  ),
};
