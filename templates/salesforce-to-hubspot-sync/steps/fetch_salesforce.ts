const { sync_since } = input_data as { sync_since: string };

const sf = await metaphor.integration('salesforce', 'query');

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

const accountResult = await sf.query(accountQuery);
const contactResult = await sf.query(contactQuery);

const result = {
  accounts: accountResult.records || [],
  contacts: contactResult.records || [],
};
