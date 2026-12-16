const { ticket_id } = input_data as { ticket_id: string | number };

const id = typeof ticket_id === 'string' ? parseInt(ticket_id, 10) : ticket_id;

const ticketResult = await metaphor.integration('zendesk', 'tickets.get', { id });
if (!ticketResult.ok) {
  throw new Error(`Failed to fetch ticket: ${ticketResult.error?.message ?? JSON.stringify(ticketResult.error)}`);
}

const raw = (ticketResult.data?.ticket || ticketResult.data || {}) as Record<string, unknown>;

const result = {
  ticket: {
    id: raw.id ?? id,
    subject: raw.subject ?? '',
    description: raw.description ?? raw.raw_subject ?? '',
    status: raw.status ?? '',
    priority: raw.priority ?? '',
    tags: raw.tags ?? [],
    requester_id: raw.requester_id ?? null,
    url: raw.url ?? null,
  },
};
