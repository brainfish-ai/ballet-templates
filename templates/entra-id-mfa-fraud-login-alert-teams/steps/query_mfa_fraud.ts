const { lookback_hours, max_events } = input_data as {
  lookback_hours?: number;
  max_events?: number;
};

const hours = typeof lookback_hours === 'number' && lookback_hours > 0 ? Math.min(lookback_hours, 168) : 24;
const limit = typeof max_events === 'number' && max_events > 0 ? Math.min(max_events, 200) : 50;
const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');

const headers = {
  Authorization: `Bearer ${token}`,
  ConsistencyLevel: 'eventual',
};

const auditFilter = encodeURIComponent(
  `activityDateTime ge ${since} and (contains(activityDisplayName,'Fraud reported') or contains(activityDisplayName,'MFA fraud'))`,
);
const auditUrl = `https://graph.microsoft.com/v1.0/auditLogs/directoryAudits?$filter=${auditFilter}&$top=${Math.min(limit, 100)}`;

const signInFilter = encodeURIComponent(
  `createdDateTime ge ${since} and (riskLevelDuringSignIn ne 'none' or riskDetail eq 'userReportedFraud')`,
);
const signInUrl = `https://graph.microsoft.com/v1.0/auditLogs/signIns?$filter=${signInFilter}&$top=${Math.min(limit, 100)}`;

const directory_audits: Array<Record<string, unknown>> = [];
const risky_sign_ins: Array<Record<string, unknown>> = [];
const errors: string[] = [];

const auditRes = await fetch(auditUrl, { headers });
if (auditRes.ok) {
  const body = (await auditRes.json()) as { value?: Array<Record<string, unknown>> };
  for (const row of body.value || []) {
    directory_audits.push({
      id: row.id,
      activityDisplayName: row.activityDisplayName,
      activityDateTime: row.activityDateTime,
      result: row.result,
      initiatedBy: (row.initiatedBy as Record<string, unknown>)?.user ?? null,
      targetResources: Array.isArray(row.targetResources)
        ? row.targetResources.slice(0, 3)
        : [],
    });
    if (directory_audits.length >= limit) break;
  }
} else {
  errors.push(`directoryAudits: ${auditRes.status} ${(await auditRes.text()).slice(0, 300)}`);
}

const signInRes = await fetch(signInUrl, { headers });
if (signInRes.ok) {
  const body = (await signInRes.json()) as { value?: Array<Record<string, unknown>> };
  for (const row of body.value || []) {
    risky_sign_ins.push({
      id: row.id,
      createdDateTime: row.createdDateTime,
      userPrincipalName: row.userPrincipalName,
      userDisplayName: row.userDisplayName,
      ipAddress: row.ipAddress,
      location: row.location,
      riskLevelDuringSignIn: row.riskLevelDuringSignIn,
      riskDetail: row.riskDetail,
      status: row.status,
    });
    if (risky_sign_ins.length >= limit) break;
  }
} else {
  errors.push(`signIns: ${signInRes.status} ${(await signInRes.text()).slice(0, 300)}`);
}

const events = {
  window: { since, hours },
  directory_audits,
  risky_sign_ins,
  counts: {
    directory_audits: directory_audits.length,
    risky_sign_ins: risky_sign_ins.length,
    total: directory_audits.length + risky_sign_ins.length,
  },
  query_errors: errors,
  collected_at: new Date().toISOString(),
};

const result = { events };