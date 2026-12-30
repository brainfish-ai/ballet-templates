const { grants, stale_days } = input_data as {
  grants: Array<{
    grant_id: string;
    client_name?: string | null;
    resource_name?: string | null;
    consent_type?: string | null;
    principal_id?: string | null;
    scope?: string;
    start_time?: string | null;
  }>;
  stale_days?: number;
};

const days = typeof stale_days === 'number' && stale_days > 0 ? stale_days : 365;
const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const HIGH_RISK_SCOPES = [
  'Mail.Read',
  'Mail.ReadWrite',
  'Files.Read.All',
  'Files.ReadWrite.All',
  'Directory.Read.All',
  'Directory.ReadWrite.All',
  'User.Read.All',
  'User.ReadWrite.All',
  'RoleManagement.ReadWrite.Directory',
  'Application.ReadWrite.All',
  'offline_access',
];

function scopeTokens(scope: string): string[] {
  return scope
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const scored = grants.map((grant) => {
  const tokens = scopeTokens(String(grant.scope ?? ''));
  const riskyScopes = tokens.filter((t) =>
    HIGH_RISK_SCOPES.some((hr) => t.toLowerCase() === hr.toLowerCase()),
  );
  const adminConsent = String(grant.consent_type ?? '').toLowerCase() === 'allprincipals';
  const userConsent = Boolean(grant.principal_id);
  const start = grant.start_time ? new Date(grant.start_time) : null;
  const stale = !start || start < cutoff;

  const risk_flags: string[] = [];
  if (riskyScopes.length > 0) risk_flags.push('high_risk_scope');
  if (adminConsent) risk_flags.push('admin_consent');
  if (userConsent) risk_flags.push('user_consent');
  if (stale) risk_flags.push('stale_grant');

  const risk_score =
    riskyScopes.length * 2 + (adminConsent ? 2 : 0) + (userConsent ? 1 : 0) + (stale ? 1 : 0);

  return {
    ...grant,
    risky_scopes: riskyScopes,
    risk_flags,
    risk_score,
    flagged: risk_flags.length > 0,
  };
});

const flagged = scored.filter((g) => g.flagged);
const summary = {
  total: scored.length,
  flagged: flagged.length,
  high_risk_scope: scored.filter((g) => g.risk_flags.includes('high_risk_scope')).length,
  admin_consent: scored.filter((g) => g.risk_flags.includes('admin_consent')).length,
  stale_grant: scored.filter((g) => g.risk_flags.includes('stale_grant')).length,
  stale_days: days,
  cutoff: cutoff.toISOString(),
};

const result = {
  scored,
  flagged,
  summary,
};