const { request } = input_data as {
  request: {
    tool_name: string;
    vendor_url: string;
    data_classes: string[];
  };
};

const APPROVED_TOOLS = [
  { name: 'chatgpt enterprise', aliases: ['chatgpt', 'openai chatgpt'] },
  { name: 'github copilot', aliases: ['copilot'] },
  { name: 'microsoft 365 copilot', aliases: ['m365 copilot'] },
  { name: 'google gemini for workspace', aliases: ['gemini workspace'] },
];

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ');
const tool = normalize(request.tool_name);
const approved = APPROVED_TOOLS.some((entry) => {
  const names = [entry.name, ...entry.aliases].map(normalize);
  return names.some((name) => tool === name || tool.includes(name));
});

const piiClasses = new Set([
  'customer_pii',
  'pii',
  'customer_data',
  'personal_data',
  'phi',
  'customer',
]);
const holds_customer_pii = (request.data_classes || []).some((item) => piiClasses.has(item));
const high_risk = !approved || holds_customer_pii;

const review = {
  approved_tool: approved,
  holds_customer_pii,
  high_risk,
  matched_allowlist: approved,
  reasons: [
    approved ? 'Tool matches APPROVED_TOOLS' : 'Tool is not on APPROVED_TOOLS',
    holds_customer_pii ? 'Request includes customer PII data classes' : 'No customer PII data class flagged',
  ],
  allowlist: APPROVED_TOOLS.map((entry) => entry.name),
};

const result: Record<string, unknown> = { review };

if (!high_risk) {
  result.__next = 'send_decision';
}
