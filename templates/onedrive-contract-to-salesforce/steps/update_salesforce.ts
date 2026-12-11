const { opportunity, terms, approved } = input_data as { 
  opportunity: Record<string, unknown> | null;
  terms: Record<string, unknown>;
  approved: boolean;
};

if (!approved || !opportunity) {
  const result = { updated: false };
  return;
}

const sf = await metaphor.integration('salesforce', 'update');

await sf.update('Opportunity', {
  Id: opportunity.id,
  StageName: 'Closed Won',
  Contract_Start_Date__c: terms.start_date,
  Contract_End_Date__c: terms.end_date,
  Contract_Value__c: terms.contract_value,
  Renewal_Terms__c: terms.renewal_terms,
});

const result = { updated: true, opportunity_id: opportunity.id };
