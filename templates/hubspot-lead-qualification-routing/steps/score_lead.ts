const { lead, signals } = input_data as { 
  lead: Record<string, unknown>;
  signals: Record<string, unknown>;
};

let score = 0;

if (signals.seniority === 'C-Level') score += 30;
else if (signals.seniority === 'VP') score += 25;
else if (signals.seniority === 'Director') score += 20;
else if (signals.seniority === 'Manager') score += 10;

if (signals.intent_level === 'High') score += 25;
else if (signals.intent_level === 'Medium') score += 15;
else if (signals.intent_level === 'Low') score += 5;

const employees = Number(lead.employees) || 0;
if (employees >= 1000) score += 20;
else if (employees >= 250) score += 15;
else if (employees >= 50) score += 10;
else if (employees >= 10) score += 5;

const revenue = Number(lead.revenue) || 0;
if (revenue >= 50000000) score += 15;
else if (revenue >= 10000000) score += 10;
else if (revenue >= 1000000) score += 5;

const painPoints = Array.isArray(signals.pain_points) ? signals.pain_points : [];
score += painPoints.length * 5;

const result = {
  score: Math.min(score, 100),
  breakdown: {
    seniority_score: signals.seniority,
    intent_score: signals.intent_level,
    firmographic_score: employees >= 50 ? 'High' : 'Low',
    pain_points_count: painPoints.length,
  },
};
