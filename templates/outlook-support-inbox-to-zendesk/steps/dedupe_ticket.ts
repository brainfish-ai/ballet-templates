const { email } = input_data as { email: Record<string, unknown> };

const zendesk = await metaphor.integration('zendesk', 'search');

const query = `type:ticket "${email.subject}"`;
const searchResult = await zendesk.search({ query });

let existing_ticket = null;

if (searchResult.results && searchResult.results.length > 0) {
  for (const ticket of searchResult.results) {
    if (ticket.subject === email.subject && ticket.requester_email === email.from) {
      existing_ticket = { id: ticket.id, status: ticket.status };
      break;
    }
  }
}

const result = { existing_ticket };
