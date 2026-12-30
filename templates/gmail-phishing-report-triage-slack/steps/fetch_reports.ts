const { search_query, max_reports } = input_data as {
  search_query?: string;
  max_reports?: number;
};

const limit = typeof max_reports === 'number' && max_reports > 0 ? Math.min(max_reports, 25) : 10;
const query =
  String(search_query || '').trim() ||
  'subject:phishing OR subject:report OR phishing';

const findRes = await metaphor.integration('gmail', 'messages.find', {
  query,
  maxResults: limit,
});

if (!findRes.ok) {
  throw new Error(`Gmail messages.find failed: ${findRes.error?.message ?? 'unknown error'}`);
}

const raw = findRes.data as { messages?: unknown[]; value?: unknown[] } | unknown[];
const listed = Array.isArray(raw)
  ? raw
  : Array.isArray((raw as { messages?: unknown[] }).messages)
    ? (raw as { messages: unknown[] }).messages
    : Array.isArray((raw as { value?: unknown[] }).value)
      ? (raw as { value: unknown[] }).value
      : [];

const reports: Array<Record<string, unknown>> = [];

for (const entry of listed.slice(0, limit)) {
  const row = entry as { id?: string; messageId?: string };
  const messageId = row.id || row.messageId;
  if (!messageId) continue;

  const getRes = await metaphor.integration('gmail', 'messages.get', {
    messageId,
    format: 'full',
  });

  if (!getRes.ok) {
    throw new Error(`Gmail messages.get failed for ${messageId}: ${getRes.error?.message ?? 'unknown error'}`);
  }

  const message = getRes.data as {
    id?: string;
    from?: string;
    subject?: string;
    snippet?: string;
    body?: string;
    receivedAt?: string;
    headers?: Array<{ name?: string; value?: string }>;
    to?: string;
  };

  const headers = (message.headers || [])
    .filter((h) => h?.name)
    .map((h) => ({ name: String(h.name), value: String(h.value ?? '').slice(0, 500) }));

  reports.push({
    message_id: message.id || messageId,
    subject: message.subject ?? '',
    from: message.from ?? null,
    reporter_email: message.from ?? null,
    received: message.receivedAt ?? null,
    body_preview: String(message.snippet || message.body || '').slice(0, 2000),
    headers,
  });
}

const result = {
  reports,
  fetch: {
    query,
    requested: limit,
    matched: reports.length,
    fetched_at: new Date().toISOString(),
  },
};