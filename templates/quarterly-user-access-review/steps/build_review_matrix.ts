const { entra, salesforce, hubspot, quarter_label } = input_data as {
  entra: Array<Record<string, unknown>>;
  salesforce: Array<Record<string, unknown>>;
  hubspot: Array<Record<string, unknown>>;
  quarter_label?: string;
};

type AccessRow = {
  email: string;
  display_name: string | null;
  entra: Record<string, unknown> | null;
  salesforce: Record<string, unknown> | null;
  hubspot: Record<string, unknown> | null;
  systems: string[];
};

const byEmail = new Map<string, AccessRow>();

function upsert(user: Record<string, unknown>, system: 'entra' | 'salesforce' | 'hubspot') {
  const email = String(user.email ?? '').toLowerCase();
  if (!email) return;
  const existing = byEmail.get(email) || {
    email,
    display_name: (user.display_name as string | null) ?? null,
    entra: null,
    salesforce: null,
    hubspot: null,
    systems: [],
  };
  existing[system] = user;
  if (!existing.display_name && user.display_name) {
    existing.display_name = String(user.display_name);
  }
  if (!existing.systems.includes(system)) existing.systems.push(system);
  byEmail.set(email, existing);
}

for (const user of entra || []) upsert(user, 'entra');
for (const user of salesforce || []) upsert(user, 'salesforce');
for (const user of hubspot || []) upsert(user, 'hubspot');

const rows = Array.from(byEmail.values()).sort((a, b) => a.email.localeCompare(b.email));

const matrix = {
  quarter_label: quarter_label || new Date().toISOString().slice(0, 7),
  generated_at: new Date().toISOString(),
  counts: {
    entra: (entra || []).length,
    salesforce: (salesforce || []).length,
    hubspot: (hubspot || []).length,
    unique_emails: rows.length,
  },
  rows,
};

const result = { matrix };
