const { lead } = input_data as { lead: Record<string, unknown> };

const context = `Extract buying signals from this inbound lead:

Name: ${lead.firstname} ${lead.lastname}
Job Title: ${lead.jobtitle || 'Not provided'}
Company: ${lead.company_name}
Industry: ${lead.industry || 'Not provided'}
Message: ${lead.message || 'No message provided'}

Extract:
- seniority: One of "C-Level", "VP", "Director", "Manager", "IC", "Unknown"
- intent_level: One of "High" (mentions budget, timeline, urgent), "Medium" (evaluating, exploring), "Low" (just browsing)
- pain_points: Array of pain points mentioned (e.g. ["slow manual work", "data quality"])`;

const agent = await metaphor.agent('signal-extractor');
const response = await agent.run({ prompt: context });

const result = { signals: response };
