const { email } = input_data as { email: Record<string, unknown> };

const context = `Summarize this email in 1-2 sentences for a Salesforce activity log:

From: ${email.from}
Subject: ${email.subject}
Body: ${email.body}

Write a brief summary suitable for a CRM activity record.`;

const agent = await metaphor.agent('email-summarizer');
const response = await agent.run({ prompt: context });

const result = { summary: response.summary };
