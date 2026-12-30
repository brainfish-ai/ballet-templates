const { max_admins } = input_data as { max_admins?: number };

const limit = typeof max_admins === 'number' && max_admins > 0 ? Math.min(max_admins, 200) : 50;
const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');

async function graphGet(path: string): Promise<unknown> {
  const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      ConsistencyLevel: 'eventual',
    },
  });
  if (!res.ok) {
    throw new Error(`Graph GET ${path} failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

const definitionsBody = (await graphGet(
  '/roleManagement/directory/roleDefinitions?$select=id,displayName,description,isBuiltIn',
)) as {
  value?: Array<{ id?: string; displayName?: string; description?: string; isBuiltIn?: boolean }>;
};

const roleMap = new Map<string, { display_name: string | null; is_built_in: boolean | null }>();
for (const role of definitionsBody.value || []) {
  if (role.id) {
    roleMap.set(role.id, {
      display_name: role.displayName ?? null,
      is_built_in: role.isBuiltIn ?? null,
    });
  }
}

const assignments: Array<Record<string, unknown>> = [];
let nextLink: string | null =
  '/roleManagement/directory/roleAssignments?$select=id,principalId,roleDefinitionId,directoryScopeId&$top=999';

while (nextLink && assignments.length < limit * 3) {
  const fetchPath = nextLink.startsWith('https://graph.microsoft.com/v1.0')
    ? nextLink.replace('https://graph.microsoft.com/v1.0', '')
    : nextLink;
  const body = (await graphGet(fetchPath)) as {
    value?: Array<{
      id?: string;
      principalId?: string;
      roleDefinitionId?: string;
      directoryScopeId?: string;
    }>;
    '@odata.nextLink'?: string;
  };

  for (const row of body.value || []) {
    if (!row.id || !row.principalId || !row.roleDefinitionId) continue;
    const role = roleMap.get(row.roleDefinitionId);
    assignments.push({
      assignment_id: row.id,
      principal_id: row.principalId,
      role_definition_id: row.roleDefinitionId,
      role_name: role?.display_name ?? row.roleDefinitionId,
      role_is_built_in: role?.is_built_in ?? null,
      directory_scope_id: row.directoryScopeId ?? null,
    });
  }

  nextLink = body['@odata.nextLink'] ?? null;
}

const roles = (definitionsBody.value || []).map((role) => ({
  id: role.id,
  display_name: role.displayName ?? null,
  description: role.description ?? null,
  is_built_in: role.isBuiltIn ?? null,
}));

const result = {
  roles,
  assignments,
  assignment_count: assignments.length,
  max_enriched: limit,
};