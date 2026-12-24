const { account, opportunity, zendesk, stripe, risk } = input_data as {
  account: Record<string, unknown>;
  opportunity: Record<string, unknown> | null;
  zendesk: Record<string, unknown>;
  stripe: Record<string, unknown>;
  risk: Record<string, unknown>;
};

const prompt = `Write an internal renewal brief from these facts only.

Account JSON:
${JSON.stringify(account)}

Opportunity JSON:
${JSON.stringify(opportunity)}

Zendesk JSON:
${JSON.stringify(zendesk).slice(0, 8000)}

Stripe JSON:
${JSON.stringify(stripe).slice(0, 8000)}

Deterministic risk JSON:
${JSON.stringify(risk)}

Do not invent tickets, invoices, amounts or dates. Treat the risk flags as authoritative.`;

const response = await metaphor.agent('renewal-brief-writer', { prompt });

const brief = {
  headline: String(response?.headline ?? ''),
  sentiment: ['positive', 'mixed', 'negative'].includes(String(response?.sentiment))
    ? String(response.sentiment)
    : 'mixed',
  brief: String(response?.brief ?? '').slice(0, 4000),
  talking_points: Array.isArray(response?.talking_points)
    ? response.talking_points.map((item: unknown) => String(item)).slice(0, 6)
    : [],
};

const result = { brief };
