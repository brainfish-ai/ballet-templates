const { proposed_fixes, decision, slack_channel } = input_data as {
  proposed_fixes: Array<{ id: string; sobject: string; record_id: string; fields: Record<string, unknown>; reason: string }>;
  decision: { approved: boolean; approved_action_ids: string[]; notes: string; report_only: boolean };
  slack_channel: string;
};

const allowed = new Set(decision.approved_action_ids ?? []);
const toApply = decision.approved ? (proposed_fixes ?? []).filter((f) => allowed.has(f.id)) : [];

const applied: Array<{ id: string; ok: boolean; error?: string }> = [];

if (toApply.length === 0) {
  const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
    channel: slack_channel,
    text: `Salesforce hygiene stayed report-only. ${decision.notes || 'No field updates were applied.'}`,
  });
  if (!slackResult.ok) {
    throw new Error(`Slack report-only post failed: ${slackResult.error?.message ?? 'unknown error'}`);
  }
} else {
  for (const fix of toApply) {
    const res = await metaphor.integration('salesforce', 'records.update', {
      sobject: fix.sobject,
      id: fix.record_id,
      fields: fix.fields,
    });
    applied.push({
      id: fix.id,
      ok: Boolean(res.ok),
      error: res.ok ? undefined : res.error?.message ?? 'update failed',
    });
  }

  const failed = applied.filter((a) => !a.ok);
  const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
    channel: slack_channel,
    text: `Salesforce hygiene applied ${applied.filter((a) => a.ok).length} approved update(s).${failed.length ? ` Failed: ${failed.map((f) => f.id).join(', ')}` : ''}`,
  });
  if (!slackResult.ok) {
    throw new Error(`Slack apply audit failed: ${slackResult.error?.message ?? 'unknown error'}`);
  }
  if (failed.length > 0) {
    throw new Error(`Salesforce updates failed for ${failed.map((f) => f.id).join(', ')}`);
  }
}

const result = {
  report_only: toApply.length === 0,
  applied_count: applied.filter((a) => a.ok).length,
  applied,
  skipped_ids: (proposed_fixes ?? []).filter((f) => !allowed.has(f.id)).map((f) => f.id),
};
