const { incident, config, severity } = input_data as {
  incident: { id: string };
  config: {
    ticket_keywords: string[];
    ticket_lookback_minutes: number;
    max_tickets: number;
    auto_reply_tickets: boolean;
    known_outage_reply: string;
    status_page_url: string;
  };
  severity: { affected: string[] };
};

type Ticket = { id: number; subject?: string | null; description?: string | null; status?: string; tags?: string[]; created_at?: string };

const tag = `incident-${incident.id.toLowerCase()}`;
const keywords = [...config.ticket_keywords, ...severity.affected].map(k => String(k).toLowerCase()).filter(Boolean);
const since = Date.now() - Math.max(Number(config.ticket_lookback_minutes) || 120, 5) * 60 * 1000;
const limit = Math.min(Math.max(Number(config.max_tickets) || 50, 1), 100);

const res = await metaphor.integration('zendesk', 'tickets.list', { per_page: 100, sort_by: 'created_at', sort_order: 'desc' });
if (!res.ok) {
  throw new Error(`Reading tickets from Zendesk failed: ${res.error?.message ?? JSON.stringify(res.error)}. Check the Zendesk connection.`);
}
const all = (res.data as { tickets?: Ticket[] }).tickets ?? [];

// Only recent, still-open tickets that mention the outage and have not already been tagged for this incident.
const matches = all
  .filter(t => (t.status === 'new' || t.status === 'open') && Date.parse(t.created_at ?? '') >= since)
  .filter(t => !(t.tags ?? []).includes(tag))
  .filter(t => {
    const text = `${t.subject ?? ''} ${t.description ?? ''}`.toLowerCase();
    return keywords.some(k => text.includes(k));
  })
  .slice(0, limit);

const reply = `${config.known_outage_reply}${config.status_page_url ? `\n\nStatus page: ${config.status_page_url}` : ''}`;
let tagged = 0;
let replied = 0;
const failed: number[] = [];

for (const t of matches) {
  const upd = await metaphor.integration('zendesk', 'tickets.update', {
    id: t.id,
    tags: [...new Set([...(t.tags ?? []), tag, 'known-outage'])],
  });
  if (!upd.ok) {
    failed.push(t.id);
    continue;
  }
  tagged += 1;
  const note = await metaphor.integration('zendesk', 'tickets.reply', {
    id: t.id,
    body: config.auto_reply_tickets ? reply : `Tagged ${tag}. Matches the known outage. Suggested reply:\n\n${reply}`,
    public: Boolean(config.auto_reply_tickets),
  });
  if (note.ok && config.auto_reply_tickets) replied += 1;
  else if (!note.ok) failed.push(t.id);
}

const result = {
  at: new Date().toISOString(),
  checked: all.length,
  matched: matches.length,
  tagged,
  public_replies: replied,
  failed_ticket_ids: failed,
  tag,
};
