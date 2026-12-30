const { inventory, findings } = input_data as {
  inventory: Record<string, unknown>;
  findings: Array<Record<string, unknown>>;
};

let result: Record<string, unknown>;

if (!findings.length) {
  result = {
    remediation: [],
    skipped: true,
  };
} else {
  const prompt = `Draft remediation steps for this AI agent and MCP access audit.

Inventory JSON:
${JSON.stringify(inventory).slice(0, 8000)}

Findings JSON (deterministic, do not contradict):
${JSON.stringify(findings).slice(0, 8000)}`;

  const response = await metaphor.agent('mcp-access-remediation-writer', { prompt });
  const remediation = Array.isArray(response?.remediation) ? response.remediation : [];

  result = {
    remediation,
    drafted_at: new Date().toISOString(),
    count: remediation.length,
    skipped: false,
  };
}