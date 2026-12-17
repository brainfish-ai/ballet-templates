const { scored_accounts } = input_data as { scored_accounts: Array<Record<string, unknown>> };

const atRisk = scored_accounts.filter((s) => Number(s.health_score) < 70);

if (atRisk.length === 0) {
  const result = { alerted: false, count: 0 };
  return;
}

const lines: string[] = [];

for (const s of atRisk) {
  let mention = '';
  const ownerEmail = s.owner_email ? String(s.owner_email) : '';
  if (ownerEmail) {
    const lookup = await metaphor.integration('slack_bot', 'users.findByEmail', {
      email: ownerEmail,
    });
    if (lookup.ok && (lookup.data as { user?: { id?: string } })?.user?.id) {
      mention = `<@${(lookup.data as { user: { id: string } }).user.id}> `;
    } else {
      mention = `CSM: ${ownerEmail} `;
    }
  }

  lines.push(
    `• *${s.account_name}*: ${s.health_score}/100 (${s.health_status})\n  ${s.explanation || s.risk_notes}\n  ${mention}`.trimEnd(),
  );
}

const message = `${atRisk.length} at-risk account(s) need attention:\n\n${lines.join('\n\n')}`;

const res = await metaphor.integration('slack_bot', 'messages.send', {
  channel: '#customer-health',
  text: message,
});

if (!res.ok) {
  throw new Error(`Slack post failed: ${res.error?.message ?? 'unknown error'}`);
}

const result = { alerted: true, count: atRisk.length };
