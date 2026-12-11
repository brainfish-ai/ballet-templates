const { file } = input_data as { file: Record<string, unknown> };

const fileName = String(file.name).toLowerCase();
const opportunityName = fileName.replace(/\.pdf|\.docx|\.doc/gi, '').replace(/_|-/g, ' ');

const query = `
  SELECT Id, Name, StageName, CloseDate, Amount
  FROM Opportunity
  WHERE Name LIKE '%${opportunityName}%'
  AND StageName IN ('Proposal/Price Quote', 'Negotiation/Review', 'Closed Won')
  ORDER BY LastModifiedDate DESC
  LIMIT 5
`;

const res = await metaphor.integration('salesforce', 'query', { soql: query });
if (!res.ok) {
  throw new Error(`Salesforce query failed: ${res.error?.message ?? 'unknown error'}`);
}

const opportunities = (res.data as { records?: unknown[] })?.records || [];

const result = { opportunities };
