const { monitor_id, alert_event, metric_query, window_minutes } = input_data as {
  monitor_id: string;
  alert_event?: Record<string, unknown>;
  metric_query?: string;
  window_minutes?: number | string;
};

const window = Number(window_minutes);
const lookback = Number.isFinite(window) && window > 0 ? window : 30;

const sources: Array<{ tool: string; ok: boolean; detail: string }> = [];

const alert = await metaphor.mcp('datadog', 'get_monitor_alert', {
  monitor_id,
  alert_event: alert_event ?? null,
});
sources.push({
  tool: 'get_monitor_alert',
  ok: true,
  detail: `monitor_id=${monitor_id}`,
});

const alertRecord = (alert && typeof alert === 'object' ? alert : {}) as Record<string, unknown>;
const data = (alertRecord.data as Record<string, unknown> | undefined) || alertRecord;
const queryFromMonitor =
  metric_query ||
  String(data.query ?? data.metric_query ?? data.monitor_query ?? '').trim() ||
  `avg:system.cpu.user{monitor:${monitor_id}}`;

const metrics = await metaphor.mcp('datadog', 'query_metrics', {
  query: queryFromMonitor,
  from_minutes_ago: lookback,
  to_minutes_ago: 0,
});
sources.push({
  tool: 'query_metrics',
  ok: true,
  detail: `query=${queryFromMonitor}; window_minutes=${lookback}`,
});

const result = {
  alert: data,
  metrics,
  sources,
  lookback_minutes: lookback,
  metric_query: queryFromMonitor,
};
