const { ticket_id, max_tickets } = input_data as {
  ticket_id?: string | number;
  max_tickets?: number | string;
};

type Ticket = {
  id: number;
  subject?: string | null;
  description?: string | null;
  status?: string;
  priority?: string | null;
  created_at?: string;
  updated_at?: string;
  due_at?: string | null;
  requester_id?: number | null;
  url?: string | null;
};

const mapTicket = (raw: Ticket) => ({
  id: raw.id,
  subject: String(raw.subject ?? ''),
  description: String(raw.description ?? ''),
  status: String(raw.status ?? ''),
  priority: String(raw.priority ?? 'normal'),
  created_at: raw.created_at ?? null,
  updated_at: raw.updated_at ?? null,
  due_at: raw.due_at ?? null,
  requester_id: raw.requester_id ?? null,
  url: raw.url ?? null,
});

const rawId = ticket_id == null ? '' : String(ticket_id).trim();

let tickets: ReturnType<typeof mapTicket>[] = [];

if (rawId) {
  const id = parseInt(rawId, 10);
  if (!Number.isFinite(id) || id <= 0) {
    throw new Error('ticket_id must be a positive Zendesk ticket id');
  }
  const ticketResult = await metaphor.integration('zendesk', 'tickets.get', { id });
  if (!ticketResult.ok) {
    throw new Error(`Zendesk ticket fetch failed: ${ticketResult.error?.message ?? 'unknown error'}`);
  }
  const raw = ((ticketResult.data as { ticket?: Ticket })?.ticket || ticketResult.data || {}) as Ticket;
  tickets = [mapTicket({ ...raw, id: raw.id ?? id })];
} else {
  const limit = Math.min(Math.max(Number(max_tickets) || 5, 1), 20);
  const listResult = await metaphor.integration('zendesk', 'tickets.list', {
    per_page: 100,
    sort_by: 'updated_at',
    sort_order: 'desc',
  });
  if (!listResult.ok) {
    throw new Error(`Zendesk ticket list failed: ${listResult.error?.message ?? 'unknown error'}`);
  }
  const all = ((listResult.data as { tickets?: Ticket[] })?.tickets || []) as Ticket[];
  tickets = all
    .filter((t) => ['new', 'open', 'pending'].includes(String(t.status || '')) && ['urgent', 'high'].includes(String(t.priority || '')))
    .slice(0, limit)
    .map(mapTicket);
}

const result = {
  tickets,
  count: tickets.length,
  mode: rawId ? 'ticket_id' : 'urgent_list',
};
