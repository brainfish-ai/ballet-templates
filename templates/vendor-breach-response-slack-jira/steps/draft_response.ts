const { incident, vendor } = input_data as {
  incident: Record<string, unknown>;
  vendor: Record<string, unknown>;
};

const fallbackBrief = [
  `Vendor: ${incident.vendor_name}`,
  `Summary: ${incident.breach_summary}`,
  `Affected systems: ${(incident.affected_systems as string[] | undefined)?.join(', ') || 'n/a'}`,
  '',
  '## Impact',
  'Review affected integrations and data shared with this vendor.',
  '',
  '## Immediate actions',
  '- Confirm scope with the vendor',
  '- Identify credentials or OAuth grants to rotate',
  '- Notify incident commander and legal if customer data may be involved',
].join('\n');

let brief = fallbackBrief;
let severity = 'medium';
let comms_draft = `We are reviewing a reported breach involving ${incident.vendor_name}. Stand by for impact confirmation.`;
let used_agent = false;

try {
  const res = await metaphor.agent('vendor-breach-response-writer', {
    prompt: `Vendor breach incident (JSON):\n${JSON.stringify({ incident, vendor }).slice(0, 30000)}`,
  });
  if (res?.brief) brief = String(res.brief);
  if (res?.severity) severity = String(res.severity);
  if (res?.comms_draft) comms_draft = String(res.comms_draft);
  used_agent = true;
} catch {
  // Optional AI: keep deterministic fallback brief.
}

const result = {
  brief: {
    markdown: brief,
    severity,
    comms_draft,
    used_agent,
    generated_at: new Date().toISOString(),
  },
};