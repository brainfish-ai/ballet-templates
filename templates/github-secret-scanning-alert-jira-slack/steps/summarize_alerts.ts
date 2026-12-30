const { evidence } = input_data as {
  evidence: {
    repos?: Array<{
      repo: string;
      open_count: number;
      alerts: Array<{
        number: unknown;
        secret_type: string;
        state: string | null;
        html_url: string | null;
        location?: { path?: string | null } | null;
      }>;
    }>;
    totals?: { open_alerts?: number };
  };
};

const byType: Record<string, number> = {};
const samples: Array<Record<string, unknown>> = [];

for (const row of evidence.repos || []) {
  for (const alert of row.alerts || []) {
    const type = String(alert.secret_type || 'unknown');
    byType[type] = (byType[type] || 0) + 1;
    if (samples.length < 15) {
      samples.push({
        repo: row.repo,
        alert_number: alert.number,
        secret_type: type,
        state: alert.state,
        path: alert.location?.path ?? null,
        html_url: alert.html_url,
      });
    }
  }
}

const summary = {
  total_open: evidence.totals?.open_alerts ?? 0,
  by_secret_type: byType,
  repos_with_alerts: (evidence.repos || []).filter((r) => r.open_count > 0).length,
  samples,
  summarized_at: new Date().toISOString(),
  note: 'Metadata only. No secret values are included.',
};

const result = { summary };