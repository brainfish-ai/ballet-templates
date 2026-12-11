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

const hubspot = await metaphor.integration('hubspot', 'update');
await hubspot.updateContact(String(lead.id), {
  hs_lead_status: route === 'sales_queue' ? 'SQL' : 'MQL',
  lead_score: scoreValue,
});

const result = { route, owner, score: scoreValue };
