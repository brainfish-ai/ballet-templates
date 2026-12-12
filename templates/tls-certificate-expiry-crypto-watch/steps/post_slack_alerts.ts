const { inventory, alerts, slack_channel, expiry_days_threshold } = input_data as {
  inventory: Array<Record<string, unknown>>;
  alerts: Array<{
    host: string;
    days_remaining: number | null;
    protocol: string | null;
    public_key_type: string | null;
    expired: boolean;
    valid_to: string | null;
  }>;
  slack_channel: string;
  expiry_days_threshold?: number | string;
};

const thresholdRaw = Number(expiry_days_threshold);
const threshold = Number.isFinite(thresholdRaw) && thresholdRaw >= 0 ? thresholdRaw : 30;

let result: Record<string, unknown>;

if (!slack_channel || !String(slack_channel).trim()) {
  result = {
    sent: false,
    reason: 'No Slack channel set; inventory remains in run output',
    alert_count: (alerts ?? []).length,
  };
} else if (!alerts || alerts.length === 0) {
  const text = [
    `*TLS certificate watch*`,
    `Scanned ${inventory?.length ?? 0} hosts. None expire within ${threshold} days.`,
  ].join('\n');

  const res = await metaphor.integration('slack_bot', 'messages.send', {
    channel: slack_channel,
    text,
  });
  if (!res.ok) throw new Error(`Slack post failed: ${res.error?.message ?? JSON.stringify(res.error)}`);

  result = {
    sent: true,
    kind: 'all_clear',
    channel: slack_channel,
    ts: res.data?.ts,
    alert_count: 0,
  };
} else {
  const lines = alerts.slice(0, 20).map((a) => {
    const days = a.days_remaining == null ? 'unknown' : String(a.days_remaining);
    const proto = a.protocol || 'TLS';
    const key = a.public_key_type || 'key unknown';
    const state = a.expired ? 'EXPIRED' : `expires in ${days} days`;
    return `• ${a.host}: ${state} (${proto}, ${key}${a.valid_to ? `, until ${a.valid_to}` : ''})`;
  });

  const more = alerts.length > 20 ? `\n_and ${alerts.length - 20} more_` : '';
  const text = [
    `*TLS certificate expiry alerts* (${alerts.length} within ${threshold} days)`,
    ...lines,
    more,
  ]
    .filter(Boolean)
    .join('\n');

  const res = await metaphor.integration('slack_bot', 'messages.send', {
    channel: slack_channel,
    text,
  });
  if (!res.ok) throw new Error(`Slack post failed: ${res.error?.message ?? JSON.stringify(res.error)}`);

  result = {
    sent: true,
    kind: 'alerts',
    channel: slack_channel,
    ts: res.data?.ts,
    alert_count: alerts.length,
  };
}
