const { max_grants } = input_data as { max_grants?: number };

const limit = typeof max_grants === 'number' && max_grants > 0 ? Math.min(max_grants, 300) : 75;
const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');

async function graphGet(path: string): Promise<unknown> {
  const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`Graph GET ${path} failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

const principalsBody = (await graphGet(
  '/servicePrincipals?$select=id,displayName,appId,servicePrincipalType&$top=999',
)) as {
  value?: Array<{
    id?: string;
    displayName?: string;
    appId?: string;
    servicePrincipalType?: string;
  }>;
};

const principalMap = new Map<
  string,
  { display_name: string | null; app_id: string | null; type: string | null }
>();
for (const sp of principalsBody.value || []) {
  if (sp.id) {
    principalMap.set(sp.id, {
      display_name: sp.displayName ?? null,
      app_id: sp.appId ?? null,
      type: sp.servicePrincipalType ?? null,
    });
  }
}

const grants: Array<Record<string, unknown>> = [];
let nextLink: string | null = '/oauth2PermissionGrants?$top=999';

while (nextLink && grants.length < limit) {
  const fetchPath = nextLink.startsWith('https://graph.microsoft.com/v1.0')
    ? nextLink.replace('https://graph.microsoft.com/v1.0', '')
    : nextLink;

  const body = (await graphGet(fetchPath)) as {
    value?: Array<{
      id?: string;
      clientId?: string;
      consentType?: string;
      principalId?: string | null;
      resourceId?: string;
      scope?: string;
      startTime?: string;
      expiryTime?: string;
    }>;
    '@odata.nextLink'?: string;
  };

  for (const row of body.value || []) {
    if (!row.id) continue;
    const client = row.clientId ? principalMap.get(row.clientId) : undefined;
    const resource = row.resourceId ? principalMap.get(row.resourceId) : undefined;
    grants.push({
      grant_id: row.id,
      client_id: row.clientId ?? null,
      client_name: client?.display_name ?? null,
      resource_id: row.resourceId ?? null,
      resource_name: resource?.display_name ?? null,
      consent_type: row.consentType ?? null,
      principal_id: row.principalId ?? null,
      scope: row.scope ?? '',
      start_time: row.startTime ?? null,
      expiry_time: row.expiryTime ?? null,
    });
    if (grants.length >= limit) break;
  }

  nextLink = body['@odata.nextLink'] ?? null;
}

const result = {
  grants,
  principals: (principalsBody.value || []).map((sp) => ({
    id: sp.id,
    display_name: sp.displayName ?? null,
    app_id: sp.appId ?? null,
  })),
  grant_count: grants.length,
};