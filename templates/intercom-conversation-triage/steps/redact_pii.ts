const { classified } = input_data as {
  classified: Array<Record<string, unknown> & { text?: string; title?: string; contact_email?: string; triage?: Record<string, unknown> }>;
};

function redact(value: string): string {
  return value
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/\+?\d[\d\s().-]{8,}\d/g, '[redacted-phone]')
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, '[redacted-card]');
}

const redacted = (classified ?? []).map((item) => {
  const text = redact(String(item.text ?? ''));
  const title = redact(String(item.title ?? ''));
  const triage = (item.triage || {}) as Record<string, unknown>;
  return {
    id: item.id,
    state: item.state,
    title,
    contact_name: item.contact_name,
    contact_email_redacted: item.contact_email ? '[redacted-email]' : '',
    text,
    triage: {
      ...triage,
      summary: redact(String(triage.summary ?? '')),
      suggested_action: redact(String(triage.suggested_action ?? '')),
    },
    needs_slack: triage.urgency === 'high' || triage.churn_risk === 'high',
  };
});

const result = {
  redacted,
  slack_candidates: redacted.filter((r) => r.needs_slack).length,
};
