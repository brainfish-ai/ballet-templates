const { filtered, jira_project_key, group_by_repo } = input_data as {
  filtered: {
    critical: Array<{
      key: string;
      repo: string;
      package?: string | null;
      summary?: string | null;
      severity: string;
    }>;
    high: Array<{ key: string; repo: string; severity: string }>;
  };
  jira_project_key: string;
  group_by_repo?: boolean;
};

const criticalLines = (filtered.critical || [])
  .map(
    (a, i) =>
      `${i + 1}. [critical] ${a.repo} ${a.package ?? ''} ${a.summary ?? ''} (${a.key})`.trim(),
  )
  .join('\n');

const highLines = (filtered.high || [])
  .slice(0, 15)
  .map((a, i) => `${i + 1}. [high] ${a.repo} (${a.key})`)
  .join('\n');

const mode = group_by_repo ? 'grouped by repo' : 'one issue per approved critical alert';

const reply = await metaphor.waitForInput({
  prompt: `Approve Jira tickets in ${jira_project_key}?`,
  details: [
    `Ticket mode: ${mode}`,
    '',
    'Critical alerts:',
    criticalLines || 'None',
    '',
    'High alerts (informational, not ticketed by default):',
    highLines || 'None',
    '',
    'Return approved_alert_keys for critical alerts that should become Jira issues.',
  ].join('\n'),
  schema: {
    type: 'object',
    properties: {
      approved_alert_keys: {
        type: 'array',
        items: { type: 'string' },
        description: 'Alert keys approved for Jira ticket creation',
      },
      notes: { type: 'string', description: 'Optional security reviewer notes' },
    },
    required: ['approved_alert_keys'],
  },
});

const approvedKeys = new Set(
  (Array.isArray(reply?.approved_alert_keys) ? reply.approved_alert_keys : []).map(String),
);

const result = {
  approval: {
    approved_alert_keys: [...approvedKeys],
    notes: String(reply?.notes ?? ''),
    jira_project_key,
    group_by_repo: Boolean(group_by_repo),
    approved_at: new Date().toISOString(),
  },
};