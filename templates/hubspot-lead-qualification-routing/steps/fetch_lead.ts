const { contact_id } = input_data as { contact_id: string };

const hubspot = await metaphor.integration('hubspot', 'get');

const contact = await hubspot.getContact(contact_id, ['firstname', 'lastname', 'email', 'phone', 'jobtitle', 'company', 'industry', 'hs_lead_status', 'notes_last_contacted', 'message']);
const companyId = contact.properties.associatedcompanyid;

let company = null;
if (companyId) {
  company = await hubspot.getCompany(companyId, ['name', 'domain', 'industry', 'annualrevenue', 'numberofemployees']);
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
