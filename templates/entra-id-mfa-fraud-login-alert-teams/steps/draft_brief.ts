const { events, summary } = input_data as {
  events: Record<string, unknown>;
  summary: Record<string, unknown>;
};

const prompt = `Write a security brief from this Entra ID MFA fraud and risky sign-in summary only.

Summary JSON:
${JSON.stringify(summary).slice(0, 8000)}

Event count: ${(summary as { event_count?: number }).event_count ?? 0}
Do not invent users or IPs.`;

const response = await metaphor.agent('mfa-fraud-brief-writer', { prompt });

const brief = {
  headline: String(response?.headline ?? ''),
  brief: String(response?.brief ?? '').slice(0, 3000),
  follow_ups: Array.isArray(response?.follow_ups)
    ? response.follow_ups.map((item: unknown) => String(item)).slice(0, 6)
    : [],
  drafted_at: new Date().toISOString(),
  source_event_count: (summary as { event_count?: number }).event_count ?? 0,
};

void events;

const result = { brief };