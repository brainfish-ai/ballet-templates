const { approved, terms, file } = input_data as { 
  approved: Record<string, unknown> | null;
  terms: Record<string, unknown>;
  file: Record<string, unknown>;
};

if (!approved || !approved.opportunity_id) {
  const result = { updated: false };
  return;
}

const fields: Record<string, unknown> = {
  Contract_Start_Date__c: terms.start_date,
  Contract_End_Date__c: terms.end_date,
  Payment_Terms__c: terms.payment_terms,
  Contract_Document_URL__c: file.url,
};

if (terms.contract_value) {
  fields.Amount = terms.contract_value;
}

const res = await metaphor.integration('salesforce', 'records.update', {
  sobject: 'Opportunity',
  id: String(approved.opportunity_id),
  fields,
});

if (!res.ok) {
  throw new Error(`Salesforce Opportunity update failed: ${res.error?.message ?? 'unknown error'}`);
}

const result = { 
  updated: true,
  opportunity_id: approved.opportunity_id,
  fields_updated: Object.keys(fields),
};
