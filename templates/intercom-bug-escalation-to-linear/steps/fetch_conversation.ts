const { conversation_id } = input_data as { conversation_id: string };

const id = String(conversation_id || '').trim();
if (!id) {
  throw new Error('conversation_id is required');
}

const res = await metaphor.integration('intercom', 'conversations.get', { id });
if (!res.ok) {
  throw new Error(`Intercom conversation fetch failed: ${res.error?.message ?? 'unknown error'}`);
}

const raw = (res.data ?? {}) as Record<string, unknown>;
const source = (raw.source as Record<string, unknown> | undefined) || {};
const partsPayload = (raw.conversation_parts as Record<string, unknown> | undefined) || {};
const parts = Array.isArray(partsPayload.conversation_parts)
  ? (partsPayload.conversation_parts as Array<Record<string, unknown>>)
  : Array.isArray(raw.conversation_parts)
    ? (raw.conversation_parts as Array<Record<string, unknown>>)
    : [];

const partText = parts
  .map((part) => {
    const author = (part.author as Record<string, unknown> | undefined) || {};
    const body = String(part.body ?? '').replace(/<[^>]+>/g, ' ').trim();
    return body ? `${author.type ?? 'unknown'}: ${body}` : '';
  })
  .filter(Boolean)
  .join('\n');

const title = String(raw.title ?? source.subject ?? `Intercom conversation ${id}`);
const body = String(source.body ?? '').replace(/<[^>]+>/g, ' ').trim();

const conversation = {
  id,
  title,
  body,
  parts_text: partText,
  transcript: [title, body, partText].filter(Boolean).join('\n\n').slice(0, 12000),
  state: raw.state ?? null,
  open: raw.open ?? null,
  url: `https://app.intercom.com/a/inbox/_/inbox/conversation/${id}`,
};

const result = { conversation };
