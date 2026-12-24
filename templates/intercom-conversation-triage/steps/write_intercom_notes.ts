const { redacted, admin_id } = input_data as {
  redacted: Array<{
    id: string;
    triage: { urgency: string; churn_risk: string; category: string; summary: string; suggested_action: string };
  }>;
  admin_id?: string;
};

const unresolved = (value: unknown) =>
  value === null || value === undefined || String(value).trim() === '' || String(value).includes('{{');

let result: Record<string, unknown>;

if (unresolved(admin_id)) {
  result = {
    noted: 0,
    skipped: true,
    reason: 'admin_id was not provided, so no Intercom notes were written',
  };
} else {
  const notes = [];
  for (const item of redacted ?? []) {
    const body = [
      '<p><strong>Ballet triage</strong></p>',
      `<p>Category: ${item.triage.category} · Urgency: ${item.triage.urgency} · Churn risk: ${item.triage.churn_risk}</p>`,
      `<p>${item.triage.summary}</p>`,
      `<p>Suggested action: ${item.triage.suggested_action}</p>`,
    ].join('');

    const reply = await metaphor.integration('intercom', 'conversations.reply', {
      id: String(item.id),
      body,
      admin_id: String(admin_id),
      message_type: 'note',
    });
    notes.push({
      id: item.id,
      ok: Boolean(reply.ok),
      error: reply.ok ? null : reply.error?.message ?? 'note failed',
    });
  }

  const failed = notes.filter((n) => !n.ok);
  if (failed.length > 0) {
    throw new Error(`Intercom notes failed for ${failed.map((f) => f.id).join(', ')}: ${failed[0].error}`);
  }

  result = { noted: notes.length, skipped: false, notes };
}
