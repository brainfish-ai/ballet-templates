const {
  tool_name,
  vendor_url,
  data_classes,
  requester_email,
  slack_channel,
  business_justification,
} = input_data as {
  tool_name: string;
  vendor_url: string;
  data_classes: string | string[];
  requester_email: string;
  slack_channel: string;
  business_justification?: string;
};

const email = String(requester_email || '').trim().toLowerCase();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  throw new Error('requester_email must be a bare email address');
}

const classes = (Array.isArray(data_classes) ? data_classes : String(data_classes || '').split(/[,\n]/))
  .map((item) => String(item).trim().toLowerCase().replace(/\s+/g, '_'))
  .filter(Boolean);

const request = {
  tool_name: String(tool_name || '').trim(),
  vendor_url: String(vendor_url || '').trim(),
  data_classes: classes,
  requester_email: email,
  slack_channel: String(slack_channel || '').trim(),
  business_justification: String(business_justification || '').trim(),
  received_at: new Date().toISOString(),
};

if (!request.tool_name) {
  throw new Error('tool_name is required');
}

const result = { request };
