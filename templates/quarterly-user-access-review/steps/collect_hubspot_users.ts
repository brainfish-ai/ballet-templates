const res = await metaphor.integration('hubspot', 'api.get', {
  path: '/crm/v3/owners',
  query: { limit: 100, archived: 'false' },
});

if (!res.ok) {
  throw new Error(`HubSpot owners fetch failed: ${res.error?.message ?? 'unknown error'}`);
}

const payload = res.data as {
  results?: Array<Record<string, unknown>>;
  data?: { results?: Array<Record<string, unknown>> };
};

const owners = payload?.results || payload?.data?.results || [];

const users = owners.map((owner) => ({
  system: 'hubspot',
  id: String(owner.id ?? ''),
  email: String(owner.email ?? '').toLowerCase(),
  display_name: [owner.firstName, owner.lastName].filter(Boolean).join(' ') || null,
  active: owner.archived !== true,
}));

const result = { users, count: users.length };
