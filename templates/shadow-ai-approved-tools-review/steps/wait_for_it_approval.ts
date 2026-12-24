const { request, review } = input_data as {
  request: {
    tool_name: string;
    vendor_url: string;
    data_classes: string[];
    requester_email: string;
    business_justification: string;
  };
  review: {
    approved_tool: boolean;
    holds_customer_pii: boolean;
    high_risk: boolean;
    reasons: string[];
  };
};

const details = [
  `Tool: ${request.tool_name}`,
  `Vendor: ${request.vendor_url}`,
  `Requester: ${request.requester_email}`,
  `Data classes: ${(request.data_classes || []).join(', ') || 'none'}`,
  `Allowlist match: ${review.approved_tool}`,
  `Customer PII: ${review.holds_customer_pii}`,
  `High risk: ${review.high_risk}`,
  `Reasons: ${(review.reasons || []).join('; ')}`,
  request.business_justification ? `Justification: ${request.business_justification}` : null,
]
  .filter(Boolean)
  .join('\n');

const reply = await metaphor.waitForInput({
  prompt: `Approve or deny the ${request.tool_name} request?`,
  details,
  schema: {
    type: 'object',
    properties: {
      approved: {
        type: 'boolean',
        description: 'Approve the tool request',
      },
      notes: {
        type: 'string',
        description: 'IT or Security notes for the requester',
      },
    },
    required: ['approved'],
  },
});

const result = {
  decision: {
    approved: Boolean(reply?.approved),
    notes: String(reply?.notes ?? ''),
    decided_at: new Date().toISOString(),
    skipped_wait: false,
  },
};
