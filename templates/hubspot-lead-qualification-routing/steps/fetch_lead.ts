const { contact_id } = input_data as { contact_id: string };

const contactRes = await metaphor.integration('hubspot', 'contacts.get', {
  contactId: contact_id,
  properties: ['firstname', 'lastname', 'email', 'phone', 'jobtitle', 'company', 'industry', 'hs_lead_status', 'notes_last_contacted', 'message'],
});

if (!contactRes.ok) {
  throw new Error(`HubSpot contact fetch failed: ${contactRes.error?.message ?? 'unknown error'}`);
}

const contact = contactRes.data as { id: string; properties: Record<string, string | null> };
const companyId = contact.properties.associatedcompanyid;

let company = null;
if (companyId) {
  const companyRes = await metaphor.integration('hubspot', 'companies.get', {
    companyId,
    properties: ['name', 'domain', 'industry', 'annualrevenue', 'numberofemployees'],
  });
  if (companyRes.ok) {
    company = companyRes.data as { properties: Record<string, string | null> };
  }
}

const lead = {
  id: contact_id,
  firstname: contact.properties.firstname,
  lastname: contact.properties.lastname,
  email: contact.properties.email,
  phone: contact.properties.phone,
  jobtitle: contact.properties.jobtitle,
  message: contact.properties.message || '',
  company_name: company?.properties.name || contact.properties.company,
  company_domain: company?.properties.domain,
  industry: company?.properties.industry || contact.properties.industry,
  revenue: company?.properties.annualrevenue,
  employees: company?.properties.numberofemployees,
};

const result = { lead };
