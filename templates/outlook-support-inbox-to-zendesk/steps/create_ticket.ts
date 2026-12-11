const { email, existing_ticket, classification } = input_data as { 
  email: Record<string, unknown>;
  existing_ticket: Record<string, unknown> | null;
  classification: Record<string, unknown>;
};

const zendesk = await metaphor.integration('zendesk', 'createOrUpdate');

if (existing_ticket) {
  await zendesk.updateTicket(existing_ticket.id, {
    comment: { body: `Follow-up email received:\n\n${email.body}`, public: false },
    status: 'open',
  });
  
  const result = { 
    action: 'updated', 
    ticket_id: existing_ticket.id,
  };
  return;
}

const ticket = await zendesk.createTicket({
  subject: email.subject,
  comment: { body: String(email.body) },
  requester: { email: String(email.from), name: String(email.from_name) },
  priority: String(classification.priority).toLowerCase(),
  tags: [String(classification.category).toLowerCase(), 'outlook-import'],
  custom_fields: [
    { id: 123456, value: String(classification.category) },
  ],
});

const result = { 
  action: 'created', 
  ticket_id: ticket.id,
  category: classification.category,
  priority: classification.priority,
};
