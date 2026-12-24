const { ticket_id } = input_data as { ticket_id: string | number };

const id = typeof ticket_id === 'string' ? parseInt(ticket_id, 10) : Number(ticket_id);
if (!Number.isInteger(id) || id <= 0) {
  throw new Error('ticket_id must be a positive Zendesk ticket id');
}

const ticketResult = await metaphor.integration('zendesk', 'tickets.get', { id });
if (!ticketResult.ok) {
  throw new Error(`Failed to fetch Zendesk ticket: ${ticketResult.error?.message ?? JSON.stringify(ticketResult.error)}`);
}

const raw = (ticketResult.data?.ticket || ticketResult.data || {}) as Record<string, unknown>;
const requesterId = Number(raw.requester_id ?? 0);
let requesterEmail = '';
let requesterName = '';

if (requesterId > 0) {
  const userResult = await metaphor.integration('zendesk', 'api.get', {
    path: `/users/${requesterId}.json`,
  });
  if (userResult.ok) {
    const payload = userResult.data as { data?: { user?: Record<string, unknown> }; user?: Record<string, unknown> };
    const user = payload?.data?.user || payload?.user || (payload as Record<string, unknown>);
    requesterEmail = String(user?.email ?? '');
    requesterName = String(user?.name ?? '');
  }
}

const baseUrl = typeof raw.url === 'string' ? raw.url.split('/api/')[0] : '';
const ticketUrl = baseUrl.startsWith('https://')
  ? `${baseUrl}/agent/tickets/${id}`
  : `https://your-domain.zendesk.com/agent/tickets/${id}`;

const result = {
  ticket: {
    id,
    subject: String(raw.subject ?? ''),
    description: String(raw.description ?? '').slice(0, 4000),
    status: String(raw.status ?? ''),
    priority: String(raw.priority ?? 'normal'),
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    requester_id: requesterId || null,
    requester_email: requesterEmail,
    requester_name: requesterName,
    organization_id: raw.organization_id ?? null,
    ticket_url: ticketUrl,
  },
};
