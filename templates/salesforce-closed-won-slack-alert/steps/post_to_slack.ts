const { opportunity } = input_data as { opportunity: Record<string, unknown> };

const amount = opportunity.amount ? `$${Number(opportunity.amount).toLocaleString()}` : 'Amount not specified';
const employees = opportunity.account_employees ? `${opportunity.account_employees} employees` : 'Size unknown';

const message = `🎉 New win! *${opportunity.account_name}*

*Deal:* ${opportunity.name}
*Amount:* ${amount}
*Close Date:* ${opportunity.close_date}
*Owner:* ${opportunity.owner_name}

*Account:*
• Industry: ${opportunity.account_industry || 'Not specified'}
• ${employees}
• Annual Revenue: ${opportunity.account_revenue ? `$${Number(opportunity.account_revenue).toLocaleString()}` : 'Not specified'}

Time to celebrate and hand off to Customer Success! 🚀`;

const res = await metaphor.integration('slack_bot', 'messages.send', {
  channel: '#wins',
  text: message,
});

if (!res.ok) {
  throw new Error(`Slack post failed: ${res.error?.message ?? 'unknown error'}`);
}

const result = { posted: true };
