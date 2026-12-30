const { mailbox_user, search_query, max_reports } = input_data as {
  mailbox_user?: string;
  search_query?: string;
  max_reports?: number;
};

const limit = typeof max_reports === 'number' && max_reports > 0 ? Math.min(max_reports, 25) : 10;
const query =
  String(search_query || '').trim() ||
  'subject:phishing OR subject:report OR body:phishing';

const findParams: Record<string, unknown> = {
  query,
  maxResults: limit,
};
if (mailbox_user) {
  findParams.userId = mailbox_user;
}

const findRes = await metaphor.integration('outlook', 'messages.find', findParams);

if (!findRes.ok) {
  throw new Error(`Outlook messages.find failed: ${findRes.error?.message ?? 'unknown error'}`);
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

  const getRes = await metaphor.integration('outlook', 'messages.get', {
    messageId,
    format: 'full',
  });

  if (!getRes.ok) {
    throw new Error(`Outlook messages.get failed for ${messageId}: ${getRes.error?.message ?? 'unknown error'}`);
  }

  const message = getRes.data as {
    id?: string;
    from?: { emailAddress?: { address?: string; name?: string } };
    subject?: string;
    bodyPreview?: string;
    body?: { content?: string };
    receivedDateTime?: string;
    internetMessageHeaders?: Array<{ name?: string; value?: string }>;
    toRecipients?: Array<{ emailAddress?: { address?: string } }>;
  };

  const headers = (message.internetMessageHeaders || [])
    .filter((h) => h?.name)
    .map((h) => ({ name: String(h.name), value: String(h.value ?? '').slice(0, 500) }));

  const reporter =
    message.from?.emailAddress?.address ||
    message.toRecipients?.[0]?.emailAddress?.address ||
    null;

  reports.push({
    message_id: message.id || messageId,
    subject: message.subject ?? '',
    from: message.from?.emailAddress?.address ?? null,
    from_name: message.from?.emailAddress?.name ?? null,
    reporter_email: reporter,
    received: message.receivedDateTime ?? null,
    body_preview: String(message.bodyPreview || message.body?.content || '').slice(0, 2000),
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