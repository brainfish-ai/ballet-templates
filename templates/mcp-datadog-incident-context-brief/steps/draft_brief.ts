const { context } = input_data as { context: Record<string, unknown> };

const fallback = [
  `*What fired*: ${context.monitor_name} (${context.status})`,
  `*Message*: ${context.message || 'n/a'}`,
  `*Hosts*: ${Array.isArray(context.hosts) ? context.hosts.join(', ') : 'n/a'}`,
  `*Tags*: ${Array.isArray(context.tags) ? context.tags.join(', ') : 'n/a'}`,
  `*Metrics*: ${String(context.metric_summary ?? '').slice(0, 500)}`,
  `*Sources*: ${Array.isArray(context.source_log) ? (context.source_log as Array<{ tool: string }>).map((s) => s.tool).join(', ') : 'n/a'}`,
].join('\n');

let brief = fallback;
let used_agent = false;

try {
  const res = await metaphor.agent('incident-brief-writer', {
    prompt: `Datadog incident context (JSON):\n${JSON.stringify(context).slice(0, 30000)}`,
  });
  const text = String(res?.brief ?? '').trim();
  if (text) {
    brief = text;
    used_agent = true;
  }
} catch {
  // Optional AI: keep deterministic fallback brief.
}

const result = {
  brief,
  used_agent,
  fallback_brief: fallback,
};
