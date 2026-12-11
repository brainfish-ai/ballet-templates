const { email } = input_data as { email: Record<string, unknown> };

const subject = String(email.subject);
const messageId = email.message_id ? String(email.message_id) : null;

let existing = null;

if (messageId) {
  const res = await metaphor.integration('zendesk', 'tickets.search', {
    query: `external_id:${messageId}`,
  });
  if (res.ok) {
    const tickets = (res.data as { results?: unknown[] })?.results || [];
    if (tickets.length > 0) {
      existing = tickets[0];
    }
  }
}

if (!existing && subject) {
  const cleanSubject = subject.replace(/^(RE:|FW:)\s*/i, '').trim();
  const res = await metaphor.integration('zendesk', 'tickets.search', {
    query: `subject:"${cleanSubject}" status<closed`,
  });
  if (res.ok) {
    const tickets = (res.data as { results?: unknown[] })?.results || [];
    if (tickets.length > 0) {
      existing = tickets[0];
    }
  }
}

const result = { existing_ticket: existing };
