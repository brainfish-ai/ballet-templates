const {
  inventory,
  findings,
  remediation,
  approval,
  slack_channel,
  security_email,
  audit_label,
} = input_data as {
  inventory: { label?: string; item_count?: number };
  findings: Array<Record<string, unknown>>;
  remediation: Array<Record<string, unknown>>;
  approval: { approved: boolean; broadcast?: boolean; notes?: string; skipped?: boolean };
  slack_channel: string;
  security_email: string;
  audit_label?: string;
};

const label = audit_label || inventory.label || new Date().toISOString().slice(0, 10);
const audit = {
  label,
  reviewed_at: new Date().toISOString(),
  item_count: inventory.item_count ?? 0,
  finding_count: findings.length,
  findings,
  remediation,
  approval,
};

let result: Record<string, unknown>;

if (!approval?.approved) {
  result = {
    notified: false,
    reason: 'audit notifications not approved',
    audit,
  };
} else if (approval.broadcast === false) {
  result = {
    notified: false,
    logged_only: true,
    audit,
  };
} else {
  const findingLines = findings.length
    ? findings
        .slice(0, 12)
        .map((f) => `• ${f.item_name}: ${f.code} (${f.severity})`)
        .join('\n')
    : 'No findings. Inventory matches allowlist checks.';

  const slackText = [
    `*AI agent and MCP access audit (${label})*`,
    `Items reviewed: ${inventory.item_count ?? 0}`,
    `Findings: ${findings.length}`,
    findingLines,
    approval.notes ? `Reviewer notes: ${approval.notes}` : null,
    '',
    'Full audit log is stored in Ballet run history.',
  ]
    .filter(Boolean)
    .join('\n');

  const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
    channel: slack_channel,
    text: slackText,
  });
  if (!slackResult.ok) {
    throw new Error(`Slack audit post failed: ${slackResult.error?.message ?? 'unknown error'}`);
  }

  const emailBody = [
    `AI agent and MCP access audit (${label})`,
    `Items reviewed: ${inventory.item_count ?? 0}`,
    `Findings: ${findings.length}`,
    '',
    findingLines,
    '',
    'Remediation drafts and approval metadata are recorded in the Ballet run audit log.',
    approval.notes ? `Reviewer notes: ${approval.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const mailResult = await metaphor.integration('outlook', 'messages.send', {
    to: [security_email],
    subject: `AI agent and MCP access audit: ${label}`,
    body: emailBody,
    contentType: 'text',
  });
  if (!mailResult.ok) {
    throw new Error(`Outlook audit email failed: ${mailResult.error?.message ?? 'unknown error'}`);
  }

  result = {
    notified: true,
    slack_posted: true,
    outlook_sent: true,
    audit,
  };
}