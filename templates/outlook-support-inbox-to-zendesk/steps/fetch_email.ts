const { email_id } = input_data as { email_id: string };

const outlook = await metaphor.integration('outlook', 'getMessage');

const message = await outlook.getMessage(email_id);

const email = {
  id: email_id,
  message_id: message.internetMessageId,
  from: message.from?.emailAddress?.address,
  from_name: message.from?.emailAddress?.name,
  to: message.toRecipients?.map((r: { emailAddress: { address: string } }) => r.emailAddress.address),
  subject: message.subject,
  body: message.body?.content || message.bodyPreview,
  received: message.receivedDateTime,
};

const result = { email };
