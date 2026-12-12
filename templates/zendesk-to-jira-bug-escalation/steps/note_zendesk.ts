const { ticket, classification, decision, jira } = input_data as {
  ticket: { id: number | string };
  classification: { label: string; reason: string };
  decision?: { approved?: boolean; notes?: string; skipped?: boolean } | string;
  jira?: { key?: string | null; browse_url?: string | null } | null | string;
};

const id = typeof ticket.id === 'string' ? parseInt(ticket.id, 10) : Number(ticket.id);

const resolvedDecision =
  decision && typeof decision === 'object' ? decision : null;
const resolvedJira = jira && typeof jira === 'object' ? jira : null;

const lines = [
  `Ballet Zendesk to Jira escalation`,
  `Classification: ${classification?.label ?? 'unknown'} (${classification?.reason ?? ''})`,
];

if (resolvedJira?.key) {
  lines.push(
    `Jira issue: ${resolvedJira.key}${resolvedJira.browse_url ? ` (${resolvedJira.browse_url})` : ''}`,
  );
} else if (resolvedDecision?.skipped || classification?.label !== 'bug') {
  lines.push('Jira not created: ticket was not classified as a bug.');
} else if (resolvedDecision && resolvedDecision.approved === false) {
  lines.push(
    `Jira not created: denied.${resolvedDecision.notes ? ` Notes: ${resolvedDecision.notes}` : ''}`,
  );
} else {
  lines.push('Jira not created.');
}

const replyResult = await metaphor.integration('zendesk', 'tickets.reply', {
  id,
  body: lines.join('\n'),
  public: false,
});

if (!replyResult.ok) {
  throw new Error(`Failed to add Zendesk note: ${replyResult.error?.message ?? JSON.stringify(replyResult.error)}`);
}

const result = {
  noted: true,
  ticket_id: id,
  jira_key: resolvedJira?.key ?? null,
};
