const { lead, score } = input_data as { 
  lead: Record<string, unknown>;
  score: Record<string, unknown>;
};

const scoreValue = Number(score.score) || 0;

let route = 'nurture';
let owner = null;

if (scoreValue >= 70) {
  route = 'sales_queue';
  owner = 'sales-team@example.com';
} else if (scoreValue >= 40) {
  route = 'nurture';
  owner = 'marketing-ops@example.com';
} else {
  route = 'dead_letter';
  owner = 'revops@example.com';
}

const updateRes = await metaphor.integration('hubspot', 'contacts.update', {
  contactId: String(lead.id),
  properties: {
    hs_lead_status: route === 'sales_queue' ? 'SQL' : 'MQL',
    lead_score: scoreValue,
  },
});

if (!updateRes.ok) {
  throw new Error(`HubSpot contact update failed: ${updateRes.error?.message ?? 'unknown error'}`);
}

const result = { route, owner, score: scoreValue };
