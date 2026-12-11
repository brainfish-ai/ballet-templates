const { approved } = input_data as { approved: Array<Record<string, unknown>> };

const hubspot = await metaphor.integration('hubspot', 'upsert');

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
      await hubspot.updateCompany(record.hs_id, payload);
      syncedCompanies.push({ sf_id: record.sf_id, hs_id: record.hs_id, action: 'updated' });
    } else {
      const created = await hubspot.createCompany(payload);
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
      await hubspot.updateContact(record.hs_id, payload);
      syncedContacts.push({ sf_id: record.sf_id, hs_id: record.hs_id, action: 'updated' });
    } else {
      const created = await hubspot.createContact(payload);
      syncedContacts.push({ sf_id: record.sf_id, hs_id: created.id, action: 'created' });
    }
  }
}

const result = {
  companies: syncedCompanies,
  contacts: syncedContacts,
  total: syncedCompanies.length + syncedContacts.length,
};
