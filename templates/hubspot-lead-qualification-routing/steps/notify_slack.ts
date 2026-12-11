const { lead, score, route } = input_data as { 
  lead: Record<string, unknown>;
  score: Record<string, unknown>;
  route: Record<string, unknown>;
};

if (route.route !== 'sales_queue') {
  const result = { posted: false };
  return;
}

const slack = await metaphor.integration('slack_bot', 'postMessage');

const message = `🔥 High-scoring lead (${route.score}/100) needs follow-up:

*${lead.firstname} ${lead.lastname}* at *${lead.company_name}*
Job Title: ${lead.jobtitle || 'Not provided'}
Email: ${lead.email}
Routed to: ${route.owner}

Score breakdown: ${JSON.stringify(score.breakdown)}`;

await slack.postMessage({
  channel: '#inbound-leads',
  text: message,
});

const result = { posted: true };
