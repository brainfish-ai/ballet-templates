const { events } = input_data as {
  events: {
    counts?: { directory_audits?: number; risky_sign_ins?: number; total?: number };
    directory_audits?: Array<{ activityDisplayName?: string; activityDateTime?: string }>;
    risky_sign_ins?: Array<{ userPrincipalName?: string; riskLevelDuringSignIn?: string; riskDetail?: string }>;
    window?: { since?: string; hours?: number };
    query_errors?: string[];
  };
};

const fraudAudits = events.directory_audits || [];
const signIns = events.risky_sign_ins || [];

const byActivity: Record<string, number> = {};
for (const row of fraudAudits) {
  const name = String(row.activityDisplayName || 'unknown');
  byActivity[name] = (byActivity[name] || 0) + 1;
}

const byRisk: Record<string, number> = {};
for (const row of signIns) {
  const level = String(row.riskLevelDuringSignIn || row.riskDetail || 'unknown');
  byRisk[level] = (byRisk[level] || 0) + 1;
}

const summary = {
  event_count: events.counts?.total ?? fraudAudits.length + signIns.length,
  directory_audit_count: fraudAudits.length,
  risky_sign_in_count: signIns.length,
  by_activity: byActivity,
  by_risk_level: byRisk,
  window: events.window,
  sample_users: signIns
    .map((s) => s.userPrincipalName)
    .filter(Boolean)
    .slice(0, 5),
  query_errors: events.query_errors || [],
  summarized_at: new Date().toISOString(),
  empty_report: (events.counts?.total ?? 0) === 0,
};

const result = { summary };