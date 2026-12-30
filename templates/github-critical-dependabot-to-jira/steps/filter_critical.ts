const { evidence } = input_data as {
  evidence: {
    repos: Array<{
      repo: string;
      dependabot_alerts?: Array<Record<string, unknown>>;
    }>;
  };
};

function alertSeverity(alert: Record<string, unknown>): string {
  const security = alert.security_advisory as { severity?: string } | undefined;
  const fromAdvisory = security?.severity;
  const direct = alert.severity;
  const rule = alert.security_vulnerability as { severity?: string } | undefined;
  return String(fromAdvisory || direct || rule?.severity || 'unknown').toLowerCase();
}

function alertKey(repo: string, alert: Record<string, unknown>): string {
  const num = alert.number ?? alert.alert_number ?? alert.id;
  return `${repo}#${num ?? JSON.stringify(alert).slice(0, 40)}`;
}

const critical: Array<Record<string, unknown>> = [];
const high: Array<Record<string, unknown>> = [];

for (const row of evidence.repos || []) {
  for (const alert of row.dependabot_alerts || []) {
    const severity = alertSeverity(alert);
    const normalized = {
      key: alertKey(row.repo, alert),
      repo: row.repo,
      severity,
      number: alert.number ?? alert.alert_number ?? null,
      package: (alert.security_vulnerability as { package?: { name?: string } })?.package?.name
        ?? (alert.dependency as { package?: { name?: string } })?.package?.name
        ?? null,
      summary:
        (alert.security_advisory as { summary?: string })?.summary
        ?? (alert.security_vulnerability as { summary?: string })?.summary
        ?? null,
      raw: alert,
    };

    if (severity === 'critical') critical.push(normalized);
    else if (severity === 'high') high.push(normalized);
  }
}

const filtered = {
  critical,
  high,
  critical_count: critical.length,
  high_count: high.length,
};

const result = { filtered };