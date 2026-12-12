const { github, cloud, quarter_label } = input_data as {
  github: Record<string, unknown>;
  cloud: Record<string, unknown>;
  quarter_label?: string;
};

const prompt = `Draft SOC 2 control summaries from this evidence pack.

Quarter: ${quarter_label || github.quarter_label || cloud.quarter_label || 'current'}

GitHub evidence JSON:
${JSON.stringify(github).slice(0, 12000)}

Cloud evidence JSON:
${JSON.stringify(cloud).slice(0, 12000)}

Remember: summarize only what the evidence shows. Do not invent proof.`;

const response = await metaphor.agent('control-summary-writer', { prompt });

const summaries = Array.isArray(response?.summaries) ? response.summaries : [];

const result = {
  summaries,
  drafted_at: new Date().toISOString(),
  count: summaries.length,
};
