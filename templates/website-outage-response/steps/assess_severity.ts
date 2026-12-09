const { incident } = input_data as {
  incident: { service: string; title: string; message: string; source: string };
};

const res = await metaphor.agent('outage-severity-assessor', {
  prompt: `Service: ${incident.service}\nAlert title: ${incident.title}\nAlert source: ${incident.source}\nAlert details: ${incident.message || 'none'}`,
});

const levels = ['SEV1', 'SEV2', 'SEV3'];
let severity = levels.includes(res?.severity) ? String(res.severity) : 'SEV2';
const affected: string[] = Array.isArray(res?.affected) ? res.affected.map((a: unknown) => String(a)) : [];

// Hard rules beat the agent. Checkout, payments and login problems are never below SEV1,
// and the agent can never lower a rule's floor.
const text = `${incident.title} ${incident.message} ${affected.join(' ')}`.toLowerCase();
const floorReasons: string[] = [];
if (/\b(checkout|payments?|log ?in|sign ?in|orders?)\b/.test(text)) {
  floorReasons.push('Checkout, payments, login or orders mentioned');
  severity = 'SEV1';
}

const result = {
  at: new Date().toISOString(),
  severity,
  affected,
  status_impact: severity === 'SEV1' ? 'major' : 'minor',
  summary: String(res?.summary ?? incident.title).slice(0, 400),
  agent_reasoning: String(res?.reasoning ?? '').slice(0, 400),
  rule_floor_applied: floorReasons,
};
