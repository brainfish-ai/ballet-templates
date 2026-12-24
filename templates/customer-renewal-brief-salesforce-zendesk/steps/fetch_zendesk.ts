const { account, zendesk_organization_id } = input_data as {
  account: { id?: string; name?: string };
  zendesk_organization_id?: number | string;
};

type Ticket = {
  id: number;
  subject?: string | null;
  description?: string | null;
  status?: string;
  priority?: string | null;
  organization_id?: number | null;
  tags?: string[];
  created_at?: string;
  updated_at?: string;
};

const accountName = String(account?.name ?? '').trim();
const orgIdRaw = zendesk_organization_id === undefined || zendesk_organization_id === null || zendesk_organization_id === ''
  ? null
  : Number(zendesk_organization_id);
const orgId = orgIdRaw !== null && Number.isInteger(orgIdRaw) && orgIdRaw > 0 ? orgIdRaw : null;

const listed: Ticket[] = [];
for (let page = 1; page <= 3; page += 1) {
  const res = await metaphor.integration('zendesk', 'tickets.list', {
    page,
    per_page: 100,
    sort_by: 'updated_at',
    sort_order: 'desc',
  });
  if (!res.ok) {
    throw new Error(`Zendesk tickets.list failed: ${res.error?.message ?? 'unknown error'}`);
  }
  const batch = ((res.data as { tickets?: Ticket[] })?.tickets || []) as Ticket[];
  listed.push(...batch);
  if (batch.length < 100) break;
}

const nameNeedle = accountName.toLowerCase();
const matched = listed.filter((ticket) => {
  if (orgId !== null) return Number(ticket.organization_id) === orgId;
  if (!nameNeedle) return false;
  const haystack = `${ticket.subject ?? ''} ${ticket.description ?? ''}`.toLowerCase();
  return haystack.includes(nameNeedle);
});

const detailed: Array<Record<string, unknown>> = [];
for (const ticket of matched.slice(0, 15)) {
  const id = Number(ticket.id);
  if (!Number.isInteger(id) || id <= 0) continue;
  const getRes = await metaphor.integration('zendesk', 'tickets.get', { id });
  if (!getRes.ok) {
    throw new Error(`Zendesk tickets.get failed for ${id}: ${getRes.error?.message ?? 'unknown error'}`);
  }
  const raw = ((getRes.data as { ticket?: Ticket })?.ticket || getRes.data || ticket) as Ticket;
  detailed.push({
    id: raw.id ?? id,
    subject: raw.subject ?? '',
    status: raw.status ?? '',
    priority: raw.priority ?? null,
    organization_id: raw.organization_id ?? ticket.organization_id ?? null,
    tags: raw.tags ?? [],
    created_at: raw.created_at ?? null,
    updated_at: raw.updated_at ?? null,
  });
}

const openStatuses = new Set(['new', 'open', 'pending', 'hold']);
const openTickets = detailed.filter((t) => openStatuses.has(String(t.status)));
const urgentTickets = detailed.filter((t) => t.priority === 'urgent' || t.priority === 'high');

const zendesk = {
  organization_id: orgId,
  match_mode: orgId !== null ? 'organization_id' : 'account_name',
  listed_count: listed.length,
  matched_count: matched.length,
  open_count: openTickets.length,
  urgent_or_high_count: urgentTickets.length,
  tickets: detailed,
};

const result = { zendesk };
