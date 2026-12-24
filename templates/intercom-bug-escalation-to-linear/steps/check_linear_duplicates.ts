const { conversation, classification, linear_team } = input_data as {
  conversation: { id: string; title: string };
  classification: { label: string; suggested_summary: string };
  linear_team: string;
};

const query = [
  String(classification?.suggested_summary || conversation.title || '').slice(0, 80),
  `Intercom ${conversation.id}`,
]
  .filter(Boolean)
  .join(' ');

const listed = await metaphor.mcp('linear', 'list_issues', {
  team: linear_team,
  query,
  limit: 10,
});

const payload = listed && typeof listed === 'object' ? (listed as Record<string, unknown>) : {};
const issues = Array.isArray(payload.issues)
  ? (payload.issues as Array<Record<string, unknown>>)
  : Array.isArray(listed)
    ? (listed as Array<Record<string, unknown>>)
    : [];

const conversationNeedle = `intercom ${conversation.id}`.toLowerCase();
const duplicates = issues.map((issue) => ({
  id: String(issue.id ?? issue.uuid ?? ''),
  identifier: String(issue.identifier ?? issue.id ?? ''),
  title: String(issue.title ?? ''),
  url: String(issue.url ?? ''),
  matches_conversation: String(issue.description ?? issue.title ?? '')
    .toLowerCase()
    .includes(conversationNeedle),
}));

const exact = duplicates.find((d) => d.matches_conversation) ?? null;

const result = {
  query,
  duplicates,
  exact_match: exact,
  skip_create: Boolean(exact),
};
