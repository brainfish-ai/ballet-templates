const { case_id } = input_data as { case_id: string };

const query = `
  SELECT Id, CaseNumber, Subject, Description, Status, Priority, Type, Origin,
         Account.Name, Contact.Name, Contact.Email, Owner.Name
  FROM Case
  WHERE Id = '${case_id}'
`;

const res = await metaphor.integration('salesforce', 'query', { soql: query });
if (!res.ok) {
  throw new Error(`Salesforce case query failed: ${res.error?.message ?? 'unknown error'}`);
}

const record = ((res.data as { records?: unknown[] })?.records || [])[0] as
  | Record<string, unknown>
  | undefined;

if (!record) {
  throw new Error(`Salesforce Case ${case_id} not found`);
}

const account = (record.Account as Record<string, unknown> | undefined) || {};
const contact = (record.Contact as Record<string, unknown> | undefined) || {};
const owner = (record.Owner as Record<string, unknown> | undefined) || {};

const result = {
  case: {
    id: record.Id,
    case_number: record.CaseNumber,
    subject: record.Subject,
    description: record.Description,
    status: record.Status,
    priority: record.Priority,
    type: record.Type,
    origin: record.Origin,
    account_name: account.Name ?? null,
    contact_name: contact.Name ?? null,
    contact_email: contact.Email ?? null,
    owner_name: owner.Name ?? null,
  },
};
