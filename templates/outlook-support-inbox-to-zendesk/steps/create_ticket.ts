const { email, existing_ticket, classification } = input_data as { 
  email: Record<string, unknown>;
  existing_ticket: Record<string, unknown> | null;
  classification: Record<string, unknown>;
};

if (existing_ticket) {
  const commentRes = await metaphor.integration('zendesk', 'tickets.addComment', {
    ticketId: Number((existing_ticket as Record<string, unknown>).id),
    body: String(email.body),
    public: true,
  });

  if (!commentRes.ok) {
    throw new Error(`Zendesk comment add failed: ${commentRes.error?.message ?? 'unknown error'}`);
  }

  const result = { 
    action: 'updated',
    ticket_id: (existing_ticket as Record<string, unknown>).id,
  };
  return;
}

const ticketRes = await metaphor.integration('zendesk', 'tickets.create', {
  subject: String(email.subject),
  description: String(email.body),
  requester: { 
    email: String(email.from), 
    name: String(email.from_name || email.from),
  },
  priority: String(classification.priority),
  type: String(classification.type),
  tags: [String(classification.category).toLowerCase()],
  external_id: email.message_id || null,
});

if (!ticketRes.ok) {
  throw new Error(`Zendesk ticket create failed: ${ticketRes.error?.message ?? 'unknown error'}`);
}

const ticket = ticketRes.data as { id: number };

const result = { 
  action: 'created',
  ticket_id: ticket.id,
  category: classification.category,
  priority: classification.priority,
};
