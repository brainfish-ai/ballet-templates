const { tickets } = input_data as {
  tickets: Array<{
    id: number;
    subject: string;
    description: string;
    status: string;
    priority: string;
    created_at: string | null;
    due_at: string | null;
    url: string | null;
  }>;
};

const redact = (value: string) =>
  String(value || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/\+?\d[\d\s().-]{7,}\d/g, '[redacted-phone]')
    .replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, '[redacted-card]');

const slaMinutesByPriority: Record<string, number> = {
  urgent: 60,
  high: 240,
  normal: 480,
  low: 1440,
};

const now = Date.now();

const enriched = (tickets || []).map((ticket) => {
  const createdMs = ticket.created_at ? Date.parse(ticket.created_at) : now;
  const defaultMinutes = slaMinutesByPriority[String(ticket.priority || 'normal').toLowerCase()] ?? 480;
  const dueMs = ticket.due_at ? Date.parse(ticket.due_at) : createdMs + defaultMinutes * 60 * 1000;
  const remaining = Math.round((dueMs - now) / 60000);
  return {
    id: ticket.id,
    subject: redact(ticket.subject).slice(0, 300),
    description: redact(ticket.description).slice(0, 1500),
    status: ticket.status,
    priority: ticket.priority,
    url: ticket.url,
    sla: {
      due_at: new Date(dueMs).toISOString(),
      minutes_remaining: remaining,
      overdue: remaining < 0,
      source: ticket.due_at ? 'zendesk_due_at' : 'priority_default',
      default_minutes: defaultMinutes,
    },
  };
});

const result = {
  tickets: enriched,
  count: enriched.length,
};
