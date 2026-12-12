const soql = `
  SELECT Id, Name, Email, IsActive, Profile.Name, UserRole.Name
  FROM User
  WHERE IsActive = true OR LastLoginDate = LAST_N_DAYS:180
  ORDER BY Email
  LIMIT 500
`;

const res = await metaphor.integration('salesforce', 'query', { soql });

if (!res.ok) {
  throw new Error(`Salesforce user query failed: ${res.error?.message ?? 'unknown error'}`);
}

const records = ((res.data as { records?: Array<Record<string, unknown>> })?.records || []);

const users = records.map((user) => ({
  system: 'salesforce',
  id: String(user.Id ?? ''),
  email: String(user.Email ?? '').toLowerCase(),
  display_name: String(user.Name ?? ''),
  active: Boolean(user.IsActive),
  profile: (user.Profile as { Name?: string } | null)?.Name ?? null,
  role: (user.UserRole as { Name?: string } | null)?.Name ?? null,
}));

const result = { users, count: users.length };
