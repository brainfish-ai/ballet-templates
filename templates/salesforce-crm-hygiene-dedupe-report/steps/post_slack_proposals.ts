const { report, proposed_fixes, slack_channel } = input_data as {
  report: { headline?: string; health_score?: number | null; actions?: Array<Record<string, unknown>>; apply_recommendation?: string };
  proposed_fixes: Array<{ id: string; sobject: string; record_id: string; fields: Record<string, unknown>; reason: string }>;
  slack_channel: string;
};

const actionLines = (report.actions ?? [])
  .slice(0, 6)
  .map((a) => `• [${a.priority}] ${a.issue}: ${a.how_to_fix}`)
  .join('\n');

const fixLines = (proposed_fixes ?? [])
  .slice(0, 15)
  .map((f) => `• ${f.id}: ${f.sobject} ${f.record_id} → ${Object.keys(f.fields).join(', ')} (${f.reason})`)
  .join('\n');

const text = [
  '*Salesforce CRM hygiene report*',
  report.headline || 'Hygiene scan complete.',
  `Health score: ${report.health_score ?? 'n/a'}`,
  report.apply_recommendation || '',
  '',
  'Prioritised actions:',
  actionLines || '• No AI actions returned',
  '',
  `Proposed field updates (${(proposed_fixes ?? []).length}):`,
  fixLines || '• None. This run can stay report-only.',
  '',
  'Continue in Studio to keep this report-only, or approve specific fix ids. Duplicates are never auto-merged.',
].join('\n');

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: slack_channel,
  text,
});
if (!slackResult.ok) {
  throw new Error(`Slack hygiene post failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const result = { posted: true, slack_ts: slackResult.data?.ts ?? null, proposed_fix_count: (proposed_fixes ?? []).length };
