const { page_id, search_query } = input_data as {
  page_id?: string;
  search_query?: string;
};

const asText = (value: unknown) => {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

let resolvedId = String(page_id || '').trim();
let searchHits: unknown = null;

if (!resolvedId) {
  const query = String(search_query || '').trim();
  if (!query) {
    throw new Error('Provide page_id or search_query');
  }
  searchHits = await metaphor.mcp('notion', 'search', { query });
  const payload = searchHits && typeof searchHits === 'object' ? (searchHits as Record<string, unknown>) : {};
  const results = Array.isArray(payload.results)
    ? (payload.results as Array<Record<string, unknown>>)
    : Array.isArray(searchHits)
      ? (searchHits as Array<Record<string, unknown>>)
      : [];
  const first = results[0] || {};
  resolvedId = String(first.id ?? first.url ?? first.page_id ?? '').trim();
  if (!resolvedId) {
    throw new Error(`Notion search returned no page id for query: ${query}`);
  }
}

const fetched = await metaphor.mcp('notion', 'fetch', { id: resolvedId });
const page = fetched && typeof fetched === 'object' ? (fetched as Record<string, unknown>) : {};
const markdown = asText(page.markdown ?? page.text ?? page.content ?? page.body ?? fetched).slice(0, 20000);

const notes = {
  page_id: resolvedId,
  title: String(page.title ?? page.name ?? resolvedId),
  markdown,
  search_used: !String(page_id || '').trim(),
};

const result = { notes, search_hits: searchHits };
