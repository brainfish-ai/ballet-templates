const { lead, score, route } = input_data as { 
  lead: Record<string, unknown>;
  score: Record<string, unknown>;
  route: Record<string, unknown>;
};

if (route.route !== 'sales_queue') {
  const result = { posted: false };
  return;
}

const message = `🔥 High-scoring lead (${route.score}/100) needs follow-up:

*${lead.firstname} ${lead.lastname}* at *${lead.company_name}*
Job Title: ${lead.jobtitle || 'Not provided'}
Email: ${lead.email}
Routed to: ${route.owner}

Score breakdown: ${JSON.stringify(score.breakdown)}`;

const res = await metaphor.integration('slack_bot', 'messages.send', {
  channel: '#inbound-leads',
  text: message,
});

if (!res.ok) {
  throw new Error(`Slack post failed: ${res.error?.message ?? 'unknown error'}`);
}

const result = { posted: true };
