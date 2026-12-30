const { roles, assignments, stale_days, max_admins } = input_data as {
  roles?: unknown[];
  assignments: Array<{
    assignment_id: string;
    principal_id: string;
    role_definition_id: string;
    role_name: string | null;
    role_is_built_in?: boolean | null;
    directory_scope_id?: string | null;
  }>;
  stale_days?: number;
  max_admins?: number;
};

const days = typeof stale_days === 'number' && stale_days > 0 ? stale_days : 90;
const limit = typeof max_admins === 'number' && max_admins > 0 ? Math.min(max_admins, 200) : 50;
const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');

const userCache = new Map<
  string,
  {
    id: string;
    display_name: string | null;
    user_principal_name: string | null;
    account_enabled: boolean;
    last_sign_in: string | null;
    days_since_sign_in: number | null;
  }
>();

async function loadUser(userId: string) {
  if (userCache.has(userId)) return userCache.get(userId)!;

  const res = await fetch(
    `https://graph.microsoft.com/v1.0/users/${userId}?$select=id,displayName,userPrincipalName,accountEnabled,signInActivity`,
    { headers: { Authorization: `Bearer ${token}` } },
  );

  if (res.status === 404) {
    const fallback = {
      id: userId,
      display_name: null,
      user_principal_name: null,
      account_enabled: false,
      last_sign_in: null,
      days_since_sign_in: null,
    };
    userCache.set(userId, fallback);
    return fallback;
  }

  if (!res.ok) {
    throw new Error(`Load user ${userId} failed: ${res.status} ${await res.text()}`);
  }

  const body = (await res.json()) as {
    id?: string;
    displayName?: string;
    userPrincipalName?: string;
    accountEnabled?: boolean;
    signInActivity?: { lastSignInDateTime?: string | null };
  };

  const lastSignIn = body.signInActivity?.lastSignInDateTime || null;
  const last = lastSignIn ? new Date(lastSignIn) : null;

  const row = {
    id: body.id || userId,
    display_name: body.displayName ?? null,
    user_principal_name: body.userPrincipalName ?? null,
    account_enabled: body.accountEnabled !== false,
    last_sign_in: lastSignIn,
    days_since_sign_in: last
      ? Math.floor((Date.now() - last.getTime()) / (24 * 60 * 60 * 1000))
      : null,
  };
  userCache.set(userId, row);
  return row;
}

const flagged: Array<Record<string, unknown>> = [];

for (const assignment of assignments) {
  const user = await loadUser(assignment.principal_id);
  const last = user.last_sign_in ? new Date(user.last_sign_in) : null;
  const dormant = !user.account_enabled || !last || last < cutoff;
  if (!dormant) continue;

  const reasons: string[] = [];
  if (!user.account_enabled) reasons.push('account_disabled');
  if (!last) reasons.push('no_sign_in_recorded');
  else if (last < cutoff) reasons.push(`last_sign_in_older_than_${days}_days`);

  flagged.push({
    assignment_id: assignment.assignment_id,
    principal_id: assignment.principal_id,
    role_definition_id: assignment.role_definition_id,
    role_name: assignment.role_name,
    directory_scope_id: assignment.directory_scope_id ?? null,
    display_name: user.display_name,
    user_principal_name: user.user_principal_name,
    account_enabled: user.account_enabled,
    last_sign_in: user.last_sign_in,
    days_since_sign_in: user.days_since_sign_in,
    dormant: true,
    dormant_reasons: reasons,
  });

  if (flagged.length >= limit) break;
}

const result = {
  admins: flagged,
  threshold: {
    stale_days: days,
    cutoff: cutoff.toISOString(),
    matched: flagged.length,
    role_definition_count: Array.isArray(roles) ? roles.length : 0,
  },
};