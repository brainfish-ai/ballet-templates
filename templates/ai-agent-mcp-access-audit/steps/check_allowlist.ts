const { inventory } = input_data as {
  inventory: {
    items: Array<{
      name: string;
      type: string;
      tools?: string[];
      data_access?: string;
      approval_gate?: string;
    }>;
  };
};

const APPROVED_AGENTS = [
  { name: 'cursor cloud agent', aliases: ['cursor', 'ballet agent'] },
  { name: 'github copilot', aliases: ['copilot'] },
  { name: 'microsoft 365 copilot', aliases: ['m365 copilot'] },
  { name: 'chatgpt enterprise', aliases: ['openai enterprise'] },
  { name: 'hubspot mcp read only', aliases: ['hubspot-mcp'] },
];

const WRITE_TOOL_HINTS = ['write', 'create', 'update', 'delete', 'post', 'send', 'merge'];

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ');

const findings: Array<Record<string, unknown>> = [];

for (const item of inventory.items || []) {
  const name = normalize(item.name);
  const approved = APPROVED_AGENTS.some((entry) => {
    const names = [entry.name, ...entry.aliases].map(normalize);
    return names.some((candidate) => name === candidate || name.includes(candidate));
  });

  const tools = item.tools || [];
  const writeTools = tools.filter((tool) =>
    WRITE_TOOL_HINTS.some((hint) => tool.toLowerCase().includes(hint)),
  );
  const over_scoped =
    writeTools.length > 0 && !String(item.approval_gate || '').toLowerCase().includes('approval');

  const dataAccess = String(item.data_access || '').toLowerCase();
  const customer_data =
    dataAccess.includes('customer_pii')
    || dataAccess.includes('customer data')
    || dataAccess.includes('pii');

  if (!approved) {
    findings.push({
      item_name: item.name,
      type: item.type,
      severity: customer_data ? 'critical' : 'high',
      code: 'unapproved_agent',
      message: 'Connection is not on APPROVED_AGENTS',
    });
  }

  if (over_scoped) {
    findings.push({
      item_name: item.name,
      type: item.type,
      severity: 'high',
      code: 'over_scoped_write_tools',
      message: `Write-capable tools without approval gate: ${writeTools.join(', ')}`,
      tools: writeTools,
    });
  }

  if (customer_data) {
    findings.push({
      item_name: item.name,
      type: item.type,
      severity: 'critical',
      code: 'customer_data_access',
      message: 'Inventory declares customer or PII data access',
    });
  }
}

const review = {
  finding_count: findings.length,
  unapproved_count: findings.filter((f) => f.code === 'unapproved_agent').length,
  requires_approval: findings.length > 0,
  allowlist: APPROVED_AGENTS.map((entry) => entry.name),
};

const result = { findings, review };