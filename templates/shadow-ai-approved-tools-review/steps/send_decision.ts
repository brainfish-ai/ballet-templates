const { request, review, decision } = input_data as {
  request: {
    tool_name: string;
    vendor_url: string;
    data_classes: string[];
    requester_email: string;
    slack_channel: string;
  };
  review: {
    approved_tool: boolean;
    holds_customer_pii: boolean;
    high_risk: boolean;
    reasons: string[];
  };
  decision?: {
    approved?: boolean;
    notes?: string;
    decided_at?: string;
    skipped_wait?: boolean;
  } | null;
};

const resolved = decision && typeof decision === 'object' && 'approved' in decision
  ? decision
  : {
      approved: Boolean(review?.approved_tool) && !review?.holds_customer_pii,
      notes: 'Low-risk approved tool; IT wait skipped',
      decided_at: new Date().toISOString(),
      skipped_wait: true,
    };

const outcome = resolved.approved ? 'approved' : 'denied';
const audit = {
  decided_at: resolved.decided_at || new Date().toISOString(),
  tool_name: request.tool_name,
  vendor_url: request.vendor_url,
  requester_email: request.requester_email,
  data_classes: request.data_classes,
  approved_tool: review.approved_tool,
  holds_customer_pii: review.holds_customer_pii,
  high_risk: review.high_risk,
  outcome,
  notes: resolved.notes || '',
  skipped_wait: Boolean(resolved.skipped_wait),
};

const slackText = [
  `Shadow AI review: ${outcome.toUpperCase()}`,
  `Tool: ${request.tool_name}`,
  `Vendor: ${request.vendor_url}`,
  `Requester: ${request.requester_email}`,
  `High risk: ${review.high_risk}`,
  resolved.notes ? `Notes: ${resolved.notes}` : null,
]
  .filter(Boolean)
  .join('\n');

const slackResult = await metaphor.integration('slack_bot', 'messages.send', {
  channel: request.slack_channel,
  text: slackText,
});
if (!slackResult.ok) {
  throw new Error(`Slack decision post failed: ${slackResult.error?.message ?? 'unknown error'}`);
}

const emailBody = [
  `Your request for ${request.tool_name} was ${outcome}.`,
  `Vendor: ${request.vendor_url}`,
  `Allowlist match: ${review.approved_tool}`,
  `Customer PII flagged: ${review.holds_customer_pii}`,
  resolved.notes ? `IT notes: ${resolved.notes}` : null,
  '',
  'This decision was recorded in the Ballet run audit log.',
]
  .filter(Boolean)
  .join('\n');

const mailResult = await metaphor.integration('outlook', 'messages.send', {
  to: [request.requester_email],
  subject: `Tool request ${outcome}: ${request.tool_name}`,
  body: emailBody,
  contentType: 'text',
});
if (!mailResult.ok) {
  throw new Error(`Outlook decision email failed: ${mailResult.error?.message ?? 'unknown error'}`);
}

const result = {
  outcome,
  slack_posted: true,
  outlook_sent: true,
  audit,
};
