const { evidence } = input_data as {
  evidence: {
    week_label?: string;
    repos?: Array<{
      repo?: string;
      dependabot_alerts?: Array<Record<string, unknown>>;
      code_scanning_alerts?: Array<Record<string, unknown>>;
      dependabot_open?: number;
      code_scanning_open?: number;
    }>;
    totals?: { repos?: number; dependabot_open?: number; code_scanning_open?: number };
  };
};

const emptyCounts = () => ({
  critical: 0,
  high: 0,
  medium: 0,
  low: 0,
  warning: 0,
  note: 0,
  error: 0,
  unknown: 0,
});

function bump(counts: Record<string, number>, severity: unknown) {
  const key = String(severity || 'unknown').toLowerCase();
  if (key in counts) counts[key] += 1;
  else counts.unknown += 1;
}

const dependabotCounts = emptyCounts();
const codeScanningCounts = emptyCounts();
const byRepo: Array<Record<string, unknown>> = [];

for (const row of evidence.repos || []) {
  const repoDependabot = emptyCounts();
  const repoCodeScanning = emptyCounts();

  for (const alert of row.dependabot_alerts || []) {
    const severity = alert.severity
      ?? (alert.security_advisory as { severity?: unknown } | undefined)?.severity
      ?? (alert.securityVulnerability as { severity?: unknown } | undefined)?.severity;
    bump(dependabotCounts, severity);
    bump(repoDependabot, severity);
  }

  for (const alert of row.code_scanning_alerts || []) {
    const severity = alert.securitySeverityLevel
      ?? alert.severity
      ?? (alert.rule as { security_severity_level?: unknown; severity?: unknown } | undefined)?.security_severity_level
      ?? (alert.rule as { severity?: unknown } | undefined)?.severity;
    bump(codeScanningCounts, severity);
    bump(repoCodeScanning, severity);
  }

  byRepo.push({
    repo: row.repo,
    dependabot_open: row.dependabot_open ?? 0,
    code_scanning_open: row.code_scanning_open ?? 0,
    dependabot_severity: repoDependabot,
    code_scanning_severity: repoCodeScanning,
  });
}

const criticalOrHigh = dependabotCounts.critical + dependabotCounts.high
  + codeScanningCounts.critical + codeScanningCounts.high;

const summary = {
  week_label: evidence.week_label ?? null,
  totals: evidence.totals ?? { repos: 0, dependabot_open: 0, code_scanning_open: 0 },
  dependabot_severity: dependabotCounts,
  code_scanning_severity: codeScanningCounts,
  critical_or_high: criticalOrHigh,
  by_repo: byRepo,
};

const result = { summary };
