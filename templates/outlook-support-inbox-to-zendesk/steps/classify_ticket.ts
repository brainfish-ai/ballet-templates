const { email } = input_data as { email: Record<string, unknown> };

const context = `Classify this support email:

From: ${email.from}
Subject: ${email.subject}
Body: ${email.body}

Extract:
- category: One of "Billing", "Technical", "Account", "General"
- priority: One of "Low", "Medium", "High" (High for urgent, blocker, or angry customers)`;

const agent = await metaphor.agent('ticket-classifier');
const response = await agent.run({ prompt: context });

const result = { classification: response };
