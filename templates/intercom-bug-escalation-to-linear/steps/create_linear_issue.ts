const { conversation, classification, duplicates, linear_team } = input_data as {
  conversation: { id: string; title: string; transcript: string; url: string };
  classification: {
    label: string;
    reason: string;
    suggested_summary: string;
    steps_to_reproduce: string;
  };
  duplicates: {
    skip_create?: boolean;
    exact_match?: { identifier?: string; url?: string; title?: string } | null;
  };
  linear_team: string;
};

let result: Record<string, unknown>;

if (duplicates?.skip_create && duplicates.exact_match) {
  result = {
    created: false,
    skipped: true,
    reason: 'Linear already has an issue for this Intercom conversation',
    identifier: duplicates.exact_match.identifier ?? null,
    url: duplicates.exact_match.url || null,
    title: duplicates.exact_match.title ?? null,
  };
} else {
  const title =
    classification.suggested_summary ||
    String(conversation.title || `Intercom conversation ${conversation.id}`).slice(0, 120);

  const description = [
    `Escalated from Intercom conversation ${conversation.id}`,
    conversation.url ? `Intercom URL: ${conversation.url}` : null,
    `Classifier reason: ${classification.reason}`,
    classification.steps_to_reproduce
      ? `Steps to reproduce:\n${classification.steps_to_reproduce}`
      : null,
    '',
    String(conversation.transcript ?? ''),
  ]
    .filter(Boolean)
    .join('\n');

  const issue = await metaphor.mcp('linear', 'save_issue', {
    team: linear_team,
    title,
    description,
  });

  const payload = issue && typeof issue === 'object' ? (issue as Record<string, unknown>) : {};
  const identifier = String(payload.identifier ?? payload.id ?? '');
  const url = String(payload.url ?? (identifier ? `https://linear.app/issue/${identifier}` : ''));

  result = {
    created: true,
    skipped: false,
    identifier: identifier || null,
    url: url || null,
    title,
    issue,
  };
}
