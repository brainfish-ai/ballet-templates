const { alert, metrics, sources } = input_data as {
  alert: Record<string, unknown>;
  metrics: unknown;
  sources: Array<{ tool: string; ok: boolean; detail: string }>;
};

const asString = (value: unknown, fallback = 'unknown') => {
  if (value == null || value === '') return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return fallback;
  }
};

const monitorName = asString(alert.name ?? alert.monitor_name ?? alert.title, `monitor-${asString(alert.id ?? alert.monitor_id)}`);
const status = asString(alert.status ?? alert.alert_transition ?? alert.state, 'alert');
const message = asString(alert.message ?? alert.event_msg ?? alert.text, '');
const hosts = alert.hosts ?? alert.host ?? alert.scope ?? [];
const tags = alert.tags ?? alert.tag_list ?? [];

const metricSummary = (() => {
  const payload = metrics as Record<string, unknown> | null;
  if (!payload) return 'No metric payload returned';
  const data = (payload.data as Record<string, unknown> | undefined) || payload;
  if (data.series || data.times || data.points) {
    return asString(data.series ?? data.points ?? data).slice(0, 2000);
  }
  return asString(data).slice(0, 2000);
})();

const context = {
  gathered_at: new Date().toISOString(),
  monitor_name: monitorName,
  status,
  message,
  hosts: Array.isArray(hosts) ? hosts : [hosts],
  tags: Array.isArray(tags) ? tags.map(asString) : [asString(tags)],
  metric_summary: metricSummary,
  source_log: (sources ?? []).map((s) => ({
    tool: s.tool,
    ok: Boolean(s.ok),
    detail: s.detail,
  })),
  deterministic_rules: [
    'Monitor identity taken from get_monitor_alert fields only',
    'Metric summary taken from query_metrics payload only',
    'No AI used in this step',
  ],
};

const result = { context };
