const { notes, extracted, decision, salesforce, linear } = input_data as {
  notes: { page_id: string; title: string };
  extracted: { deal_summary: string; action_items: Array<{ title: string }> };
  decision: { approved: boolean; notes: string };
  salesforce?: { updated?: boolean; skipped?: boolean } | null;
  linear?: { created?: number; skipped?: boolean } | null;
};

const approved = Boolean(decision?.approved);
const summary = [
  `Notion page ${notes.title} (${notes.page_id})`,
  `Approved: ${approved}`,
  approved
    ? `Salesforce updated: ${Boolean(salesforce?.updated)}. Linear tasks created: ${linear?.created ?? 0}.`
    : 'CRM and Linear writes skipped after denial.',
  `Action items extracted: ${(extracted.action_items || []).length}`,
  decision?.notes ? `Approver notes: ${decision.notes}` : null,
]
  .filter(Boolean)
  .join('\n');

const result = {
  summary,
  approved,
  notion_page_id: notes.page_id,
  salesforce_updated: Boolean(salesforce?.updated),
  linear_created: linear?.created ?? 0,
};
