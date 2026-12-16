const { opportunity } = input_data as {
  opportunity: {
    statuscode?: number | string;
    statecode?: number | string;
    name?: string;
    id?: string;
  };
};

// Deterministic Dynamics won filter. Default statuscode 3 = Won, statecode 1 = Won.
const wonStatusCodes = new Set([3]);
const wonStateCodes = new Set([1]);

const statuscode = Number(opportunity.statuscode);
const statecode = Number(opportunity.statecode);

const statusMatches = wonStatusCodes.has(statuscode);
const stateMatches = Number.isNaN(statecode) ? true : wonStateCodes.has(statecode);
const is_won = statusMatches && stateMatches;

const result = {
  is_won,
  statuscode,
  statecode,
  reason: is_won
    ? `Opportunity ${opportunity.id} treated as won (statuscode ${statuscode}, statecode ${statecode})`
    : `Opportunity ${opportunity.id} skipped; statuscode ${statuscode} / statecode ${statecode} is not in the won filter`,
};
