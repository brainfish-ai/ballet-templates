const { email } = input_data as { email: Record<string, unknown> };

const context = `Classify this support email:

From: ${email.from}
Subject: ${email.subject}
Body: ${email.body}

Extract:
- category: One of "Billing", "Technical", "Account", "General"
- priority: One of "low", "normal", "high", "urgent"
- type: One of "question", "incident", "problem", "task"`;

const response = await metaphor.agent('support-classifier', { prompt: context });

const result = { classification: response };
