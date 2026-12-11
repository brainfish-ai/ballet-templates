const { email } = input_data as { email: Record<string, unknown> };

const sf = await metaphor.integration('salesforce', 'query');

const fromEmail = String(email.from).toLowerCase();

const contactQuery = `
  SELECT Id, Name, AccountId, Email
  FROM Contact
  WHERE Email = '${fromEmail}'
  LIMIT 1
`;

const leadQuery = `
  SELECT Id, Name, Email
  FROM Lead
  WHERE Email = '${fromEmail}'
  AND IsConverted = false
  LIMIT 1
`;

const contactResult = await sf.query(contactQuery);
const leadResult = await sf.query(leadQuery);

let match = null;

if (contactResult.records && contactResult.records.length > 0) {
  const contact = contactResult.records[0] as Record<string, unknown>;
  match = {
    type: 'Contact',
    id: contact.Id,
    name: contact.Name,
    account_id: contact.AccountId,
  };
} else if (leadResult.records && leadResult.records.length > 0) {
  const lead = leadResult.records[0] as Record<string, unknown>;
  match = {
    type: 'Lead',
    id: lead.Id,
    name: lead.Name,
  };
}

const result = { match };
