const { evidence, summary, week_label } = input_data as {
  evidence: Record<string, unknown>;
  summary: Record<string, unknown>;
  week_label?: string;
};

const prompt = `Write a short weekly GitHub security digest from these facts only.

Week: ${week_label || evidence.week_label || 'current'}

Severity summary JSON:
${JSON.stringify(summary)}

Collected evidence JSON:
${JSON.stringify({
  totals: evidence.totals,
  repos: Array.isArray(evidence.repos)
    ? (evidence.repos as Array<Record<string, unknown>>).map((row) => ({
        repo: row.repo,
        dependabot_open: row.dependabot_open,
        code_scanning_open: row.code_scanning_open,
        dependabot_sample: row.dependabot_sample,
        code_scanning_sample: row.code_scanning_sample,
      }))
    : [],
}).slice(0, 12000)}

Do not invent alerts, CVEs or counts. Treat the severity counts as authoritative.`;

const response = await metaphor.agent('security-digest-writer', { prompt });

const digest = {
  headline: String(response?.headline ?? ''),
  digest: String(response?.digest ?? '').slice(0, 4000),
  priorities: Array.isArray(response?.priorities)
    ? response.priorities.map((item: unknown) => String(item)).slice(0, 6)
    : [],
};

const result = { digest };
