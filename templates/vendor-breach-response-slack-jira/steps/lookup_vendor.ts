const { incident } = input_data as {
  incident: { vendor_domain?: string | null; vendor_name: string };
};

let vendor: Record<string, unknown> = {
  found: false,
  source: null,
  company: null,
  error: null,
};
let skipped = true;

const domain = incident.vendor_domain;
if (domain) {
  skipped = false;
  try {
    const searchRes = await metaphor.integration('hubspot', 'companies.searchByDomain', {
      domain,
      properties: ['name', 'domain', 'phone', 'hubspot_owner_id'],
      limit: 1,
    });

    if (!searchRes.ok) {
      vendor = {
        found: false,
        source: 'hubspot',
        company: null,
        error: searchRes.error?.message ?? 'HubSpot search failed',
      };
    } else {
      const company = (searchRes.data as { results?: unknown[] })?.results?.[0] ?? null;
      vendor = {
        found: Boolean(company),
        source: 'hubspot',
        company,
        error: null,
      };
    }
  } catch (err) {
    vendor = {
      found: false,
      source: 'hubspot',
      company: null,
      error: err instanceof Error ? err.message : 'HubSpot lookup failed',
    };
  }
}

const result = { vendor, skipped };