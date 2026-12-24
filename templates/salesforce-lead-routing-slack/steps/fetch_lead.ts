const { lead_id } = input_data as { lead_id: string };

const id = String(lead_id || '').trim();
if (!/^[a-zA-Z0-9]{15,18}$/.test(id)) {
  throw new Error('lead_id must be a 15- or 18-character Salesforce Id');
}

const soql = `
  SELECT Id, FirstName, LastName, Name, Company, Email, Title, Status,
         LeadSource, Industry, Country, State, NumberOfEmployees, AnnualRevenue,
         OwnerId, Owner.Name, Owner.Email
  FROM Lead
  WHERE Id = '${id}'
  LIMIT 1
`;

const res = await metaphor.integration('salesforce', 'query', { soql });
if (!res.ok) {
  throw new Error(`Salesforce Lead query failed: ${res.error?.message ?? 'unknown error'}`);
}

const record = ((res.data as { records?: Array<Record<string, unknown>> })?.records || [])[0];
if (!record) {
  throw new Error(`Lead ${id} not found`);
}

const owner = (record.Owner as Record<string, unknown> | null) || {};
const lead = {
  id: record.Id,
  first_name: record.FirstName ?? null,
  last_name: record.LastName ?? null,
  name: record.Name ?? null,
  company: record.Company ?? null,
  email: record.Email ?? null,
  title: record.Title ?? null,
  status: record.Status ?? null,
  lead_source: record.LeadSource ?? null,
  industry: record.Industry ?? null,
  country: record.Country ?? null,
  state: record.State ?? null,
  employees: record.NumberOfEmployees ?? null,
  revenue: record.AnnualRevenue ?? null,
  owner_id: record.OwnerId ?? null,
  owner_name: owner.Name ?? null,
  owner_email: owner.Email ?? null,
};

const result = { lead };
