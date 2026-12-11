const { email } = input_data as { email: Record<string, unknown> };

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

const contactRes = await metaphor.integration('salesforce', 'query', { soql: contactQuery });
if (!contactRes.ok) {
  throw new Error(`Salesforce Contact query failed: ${contactRes.error?.message ?? 'unknown error'}`);
}

const leadRes = await metaphor.integration('salesforce', 'query', { soql: leadQuery });
if (!leadRes.ok) {
  throw new Error(`Salesforce Lead query failed: ${leadRes.error?.message ?? 'unknown error'}`);
}

let match = null;

const contactRecords = (contactRes.data as { records?: unknown[] })?.records || [];
if (contactRecords.length > 0) {
  const contact = contactRecords[0] as Record<string, unknown>;
  match = {
    type: 'Contact',
    id: contact.Id,
    name: contact.Name,
    account_id: contact.AccountId,
  };
} else {
  const leadRecords = (leadRes.data as { records?: unknown[] })?.records || [];
  if (leadRecords.length > 0) {
    const lead = leadRecords[0] as Record<string, unknown>;
    match = {
      type: 'Lead',
      id: lead.Id,
      name: lead.Name,
    };
  }
}

const result = { match };
