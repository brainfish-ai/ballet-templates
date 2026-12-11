const { approved } = input_data as { approved: Array<Record<string, unknown>> };

const syncedCompanies = [];
const syncedContacts = [];

for (const record of approved) {
  if (record.type === 'company') {
    const payload = {
      name: record.name,
      domain: record.domain,
      industry: record.industry,
      annualrevenue: record.annualrevenue,
      numberofemployees: record.numberofemployees,
      address: record.address,
      country: record.country,
    };
    
    if (record.hs_id) {
      const res = await metaphor.integration('hubspot', 'companies.update', { 
        companyId: String(record.hs_id), 
        properties: payload,
      });
      if (!res.ok) {
        throw new Error(`HubSpot company update failed for ${record.sf_id}: ${res.error?.message ?? 'unknown error'}`);
      }
      syncedCompanies.push({ sf_id: record.sf_id, hs_id: record.hs_id, action: 'updated' });
    } else {
      const res = await metaphor.integration('hubspot', 'companies.create', { properties: payload });
      if (!res.ok) {
        throw new Error(`HubSpot company create failed for ${record.sf_id}: ${res.error?.message ?? 'unknown error'}`);
      }
      const created = res.data as { id: string };
      syncedCompanies.push({ sf_id: record.sf_id, hs_id: created.id, action: 'created' });
    }
  } else if (record.type === 'contact') {
    const payload = {
      firstname: record.firstname,
      lastname: record.lastname,
      email: record.email,
      jobtitle: record.jobtitle,
      phone: record.phone,
      company: record.company,
      address: record.address,
      country: record.country,
    };
    
    if (record.hs_id) {
      const res = await metaphor.integration('hubspot', 'contacts.update', { 
        contactId: String(record.hs_id), 
        properties: payload,
      });
      if (!res.ok) {
        throw new Error(`HubSpot contact update failed for ${record.sf_id}: ${res.error?.message ?? 'unknown error'}`);
      }
      syncedContacts.push({ sf_id: record.sf_id, hs_id: record.hs_id, action: 'updated' });
    } else {
      const res = await metaphor.integration('hubspot', 'contacts.create', { properties: payload });
      if (!res.ok) {
        throw new Error(`HubSpot contact create failed for ${record.sf_id}: ${res.error?.message ?? 'unknown error'}`);
      }
      const created = res.data as { id: string };
      syncedContacts.push({ sf_id: record.sf_id, hs_id: created.id, action: 'created' });
    }
  }
}

const result = {
  companies: syncedCompanies,
  contacts: syncedContacts,
  total: syncedCompanies.length + syncedContacts.length,
};
