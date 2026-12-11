const { accounts, contacts } = input_data as { 
  accounts: Array<Record<string, unknown>>;
  contacts: Array<Record<string, unknown>>;
};

const hubspot = await metaphor.integration('hubspot', 'search');

const mapped = [];
const conflicts = [];

for (const account of accounts) {
  const domain = account.Website ? String(account.Website).replace(/^https?:\/\//, '').split('/')[0] : null;
  
  let existingCompany = null;
  if (domain) {
    const searchResult = await hubspot.searchCompanies({ filters: [{ propertyName: 'domain', operator: 'EQ', value: domain }] });
    existingCompany = searchResult.results?.[0] || null;
  }
  
  const mappedCompany = {
    type: 'company',
    sf_id: account.Id,
    hs_id: existingCompany?.id || null,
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
    const searchResult = await hubspot.searchContacts({ filters: [{ propertyName: 'email', operator: 'EQ', value: email }] });
    existingContact = searchResult.results?.[0] || null;
  }
  
  const mappedContact = {
    type: 'contact',
    sf_id: contact.Id,
    hs_id: existingContact?.id || null,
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
