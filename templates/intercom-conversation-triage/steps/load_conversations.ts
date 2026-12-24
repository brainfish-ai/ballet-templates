const { conversation_id, max_conversations } = input_data as {
  conversation_id?: string;
  max_conversations?: number | string;
};

const unresolved = (value: unknown) =>
  value === null || value === undefined || String(value).trim() === '' || String(value).includes('{{');

const limit = Math.min(Math.max(Number(max_conversations) || 5, 1), 15);

function conversationText(raw: Record<string, unknown>): string {
  const source = (raw.source as Record<string, unknown> | undefined) || {};
  const partsWrap = (raw.conversation_parts as Record<string, unknown> | undefined) || {};
  const parts = Array.isArray(partsWrap.conversation_parts)
    ? (partsWrap.conversation_parts as Array<Record<string, unknown>>)
    : Array.isArray(raw.conversation_parts)
      ? (raw.conversation_parts as Array<Record<string, unknown>>)
      : [];
  const chunks = [
    String(source.subject ?? raw.title ?? ''),
    String(source.body ?? ''),
    ...parts.map((p) => String(p.body ?? '')),
  ].filter((s) => s.trim());
  return chunks.join('\n\n').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000);
}

function normalize(raw: Record<string, unknown>, fallbackId?: string) {
  const source = (raw.source as Record<string, unknown> | undefined) || {};
  const author = (source.author as Record<string, unknown> | undefined) || {};
  return {
    id: String(raw.id ?? fallbackId ?? ''),
    state: String(raw.state ?? (raw.open === false ? 'closed' : 'open')),
    title: String(raw.title ?? source.subject ?? ''),
    contact_name: String(author.name ?? ''),
    contact_email: String(author.email ?? ''),
    updated_at: raw.updated_at ?? null,
    text: conversationText(raw),
  };
}

async function getConversation(id: string) {
  const res = await metaphor.integration('intercom', 'conversations.get', { id });
  if (!res.ok) {
    throw new Error(`Intercom conversations.get failed for ${id}: ${res.error?.message ?? 'unknown error'}`);
  }
  return normalize((res.data || {}) as Record<string, unknown>, id);
}

let conversations: Array<ReturnType<typeof normalize>> = [];

if (!unresolved(conversation_id)) {
  conversations = [await getConversation(String(conversation_id))];
} else {
  const search = await metaphor.integration('intercom', 'conversations.search', {
    query: { field: 'open', operator: '=', value: true },
    pagination: { per_page: Math.min(limit * 2, 50) },
  });
  if (!search.ok) {
    throw new Error(`Intercom conversations.search failed: ${search.error?.message ?? 'unknown error'}`);
  }
  const found = ((search.data as { conversations?: unknown[] })?.conversations || []) as Array<Record<string, unknown>>;
  const ids = found.map((c) => String(c.id ?? '')).filter(Boolean).slice(0, limit);
  for (const id of ids) {
    conversations.push(await getConversation(id));
  }
}

const result = {
  mode: !unresolved(conversation_id) ? 'single' : 'search',
  count: conversations.length,
  conversations,
};
