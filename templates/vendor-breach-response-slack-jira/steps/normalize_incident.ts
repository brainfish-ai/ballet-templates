const { vendor_name, breach_summary, affected_systems, vendor_domain } = input_data as {
  vendor_name: string;
  breach_summary: string;
  affected_systems: string;
  vendor_domain?: string;
};

const systems = String(affected_systems || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const domain = String(vendor_domain || '')
  .trim()
  .replace(/^https?:\/\//, '')
  .split('/')[0]
  .toLowerCase();

const incident = {
  id: `vendor-breach-${Date.now()}`,
  reported_at: new Date().toISOString(),
  vendor_name: String(vendor_name || '').trim(),
  breach_summary: String(breach_summary || '').trim(),
  affected_systems: systems,
  vendor_domain: domain || null,
};

const result = { incident };