const { email_id } = input_data as { email_id: string };

const res = await metaphor.integration('outlook', 'messages.get', {
  messageId: email_id,
  format: 'full',
});

if (!res.ok) {
  throw new Error(`Outlook message fetch failed: ${res.error?.message ?? 'unknown error'}`);
}

const message = res.data as {
  id?: string;
  from?: { emailAddress?: { address?: string; name?: string } };
  toRecipients?: Array<{ emailAddress?: { address?: string } }>;
  subject?: string;
  body?: { content?: string };
  bodyPreview?: string;
  receivedDateTime?: string;
  internetMessageId?: string;
};

const result = {
  email: {
    id: message.id,
    from: message.from?.emailAddress?.address,
    from_name: message.from?.emailAddress?.name,
    to: message.toRecipients?.map((r) => r.emailAddress?.address).join(', '),
    subject: message.subject,
    body: message.body?.content || message.bodyPreview,
    received: message.receivedDateTime,
    message_id: message.internetMessageId,
  },
};
