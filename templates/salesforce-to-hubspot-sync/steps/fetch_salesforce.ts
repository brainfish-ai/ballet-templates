const { sync_since } = input_data as { sync_since: string };

const accountQuery = `
  SELECT Id, Name, Website, Industry, AnnualRevenue, NumberOfEmployees, 
         BillingStreet, BillingCity, BillingState, BillingPostalCode, BillingCountry,
         LastModifiedDate
  FROM Account
  WHERE LastModifiedDate >= ${sync_since}T00:00:00Z
  ORDER BY LastModifiedDate DESC
  LIMIT 100
`;

const contactQuery = `
  SELECT Id, FirstName, LastName, Email, Title, Phone, AccountId, Account.Name,
         MailingStreet, MailingCity, MailingState, MailingPostalCode, MailingCountry,
         LastModifiedDate
  FROM Contact
  WHERE LastModifiedDate >= ${sync_since}T00:00:00Z
  ORDER BY LastModifiedDate DESC
  LIMIT 100
`;

const accountRes = await metaphor.integration('salesforce', 'query', { soql: accountQuery });
if (!accountRes.ok) {
  throw new Error(`Salesforce Account query failed: ${accountRes.error?.message ?? 'unknown error'}`);
}

const contactRes = await metaphor.integration('salesforce', 'query', { soql: contactQuery });
if (!contactRes.ok) {
  throw new Error(`Salesforce Contact query failed: ${contactRes.error?.message ?? 'unknown error'}`);
}

const result = {
  accounts: (accountRes.data as { records?: unknown[] })?.records || [],
  contacts: (contactRes.data as { records?: unknown[] })?.records || [],
};
