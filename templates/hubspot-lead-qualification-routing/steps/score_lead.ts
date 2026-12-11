const { lead, signals } = input_data as { 
  lead: Record<string, unknown>;
  signals: Record<string, unknown>;
};

const context = `Score this inbound lead on a 0-100 scale using this transparent rubric:

**Scoring Rubric:**
- Seniority: C-Level (+30), VP (+25), Director (+20), Manager (+15), IC (+5), Unknown (+0)
- Intent Level: High (+30), Medium (+20), Low (+10)
- Company Size: 500+ employees (+20), 100-499 (+15), 50-99 (+10), <50 (+5)
- Industry Fit: Enterprise SaaS/Tech (+15), Other (+0)
- Pain Points: 2+ clear pain points (+15), 1 pain point (+10), None (+0)

**Lead Data:**
- Name: ${lead.firstname} ${lead.lastname}
- Job Title: ${lead.jobtitle || 'Not provided'}
- Company: ${lead.company_name}
- Industry: ${lead.industry || 'Not provided'}
- Employees: ${lead.employees || 'Not provided'}
- Message: ${lead.message || 'No message'}

**Extracted Signals:**
- Seniority: ${signals.seniority}
- Intent Level: ${signals.intent_level}
- Pain Points: ${Array.isArray(signals.pain_points) ? (signals.pain_points as string[]).join(', ') : 'None'}

Calculate the total score and return:
- score: 0-100 total
- breakdown: Object with score for each rubric dimension
- recommendation: One of "sales_queue" (≥70), "nurture" (40-69), "dead_letter" (<40)`;

const response = await metaphor.agent('lead-scorer', { prompt: context });

const result = { score: response };
