const { accounts, contacts } = input_data as { 
  accounts: Array<Record<string, unknown>>;
  contacts: Array<Record<string, unknown>>;
};

const mapped = [];
const conflicts = [];

for (const account of accounts) {
  const domain = account.Website ? String(account.Website).replace(/^https?:\/\//, '').split('/')[0] : null;
  
  let existingCompany = null;
  if (domain) {
    const searchRes = await metaphor.integration('hubspot', 'companies.searchByDomain', { 
      domain,
      properties: ['name', 'domain'],
      limit: 1,
    });
    if (!searchRes.ok) {
      throw new Error(`HubSpot company search failed: ${searchRes.error?.message ?? 'unknown error'}`);
    }
    existingCompany = (searchRes.data as { results?: unknown[] })?.results?.[0] || null;
  }
  
  const mappedCompany = {
    type: 'company',
    sf_id: account.Id,
    hs_id: existingCompany ? (existingCompany as Record<string, unknown>).id : null,
    name: account.Name,
    domain,
    industry: account.Industry,
    annualrevenue: account.AnnualRevenue,
    numberofemployees: account.NumberOfEmployees,
    address: `${account.BillingStreet || ''} ${account.BillingCity || ''} ${account.BillingState || ''} ${account.BillingPostalCode || ''}`,
    country: account.BillingCountry,
  };
  
  if (existingCompany) {
    conflicts.push({ record: mappedCompany, existing: existingCompany });
  } else {
    mapped.push(mappedCompany);
  }
}

for (const contact of contacts) {
  const email = contact.Email ? String(contact.Email) : null;
  
  let existingContact = null;
  if (email) {
    const searchRes = await metaphor.integration('hubspot', 'contacts.search', { 
      filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: email }] }],
      properties: ['email', 'firstname', 'lastname'],
      limit: 1,
    });
    if (!searchRes.ok) {
      throw new Error(`HubSpot contact search failed: ${searchRes.error?.message ?? 'unknown error'}`);
    }
    existingContact = (searchRes.data as { results?: unknown[] })?.results?.[0] || null;
  }
  
  const mappedContact = {
    type: 'contact',
    sf_id: contact.Id,
    hs_id: existingContact ? (existingContact as Record<string, unknown>).id : null,
    firstname: contact.FirstName,
    lastname: contact.LastName,
    email,
    jobtitle: contact.Title,
    phone: contact.Phone,
    company: (contact.Account as Record<string, unknown>)?.Name,
    address: `${contact.MailingStreet || ''} ${contact.MailingCity || ''} ${contact.MailingState || ''} ${contact.MailingPostalCode || ''}`,
    country: contact.MailingCountry,
  };
  
  if (existingContact) {
    conflicts.push({ record: mappedContact, existing: existingContact });
  } else {
    mapped.push(mappedContact);
  }
}

const result = { mapped, conflicts };
