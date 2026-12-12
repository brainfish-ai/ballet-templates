const { user, welcome, approval } = input_data as {
  user: { mail?: string; user_principal_name: string; display_name: string };
  welcome: { subject: string; body: string };
  approval: {
    approved: boolean;
    subject?: string;
    body?: string;
  };
};

let result: Record<string, unknown>;

if (!approval.approved) {
  result = {
    sent: false,
    skipped: true,
    reason: 'Licence approval was not granted',
  };
} else {
  const to = user.mail || user.user_principal_name;
  const subject = approval.subject || welcome.subject;
  const body = approval.body || welcome.body;

  const sendRes = await metaphor.integration('outlook', 'messages.send', {
    to: [to],
    subject,
    body,
    contentType: 'text',
  });

  if (!sendRes.ok) {
    throw new Error(`Outlook welcome send failed: ${sendRes.error?.message ?? 'unknown error'}`);
  }

  result = {
    sent: true,
    skipped: false,
    to,
    subject,
  };
}
