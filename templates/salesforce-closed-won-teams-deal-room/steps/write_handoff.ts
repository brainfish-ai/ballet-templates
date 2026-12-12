const { opportunity } = input_data as { opportunity: Record<string, unknown> };

const prompt = `Write a handoff brief for customer-facing staff in a Microsoft Teams deal room.

Opportunity: ${opportunity.name}
Account: ${opportunity.account_name}
Amount: ${opportunity.amount}
Close date: ${opportunity.close_date}
Stage: ${opportunity.stage}
Owner: ${opportunity.owner_name}
Industry: ${opportunity.account_industry}
Employees: ${opportunity.account_employees}
Annual revenue: ${opportunity.account_revenue}`;

const response = await metaphor.agent('handoff-brief-writer', { prompt });

const result = {
  summary: response?.summary ?? 'No handoff brief generated.',
};
