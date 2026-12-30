const { inventory, audit_label } = input_data as {
  inventory: unknown;
  audit_label?: string;
};

type InventoryItem = {
  name: string;
  type: string;
  vendor?: string;
  tools?: string[];
  data_access?: string;
  approval_gate?: string;
  notes?: string;
};

function parseInventory(raw: unknown): InventoryItem[] {
  let data = raw;
  if (typeof raw === 'string') {
    data = JSON.parse(raw);
  }
  if (!Array.isArray(data)) {
    throw new Error('inventory must be a JSON array of agent and MCP connection objects');
  }

  return data.map((row, index) => {
    const item = row as Record<string, unknown>;
    const name = String(item.name ?? item.id ?? `item-${index + 1}`).trim();
    const type = String(item.type ?? 'mcp').trim().toLowerCase();
    if (!name) {
      throw new Error(`inventory row ${index} is missing name`);
    }
    return {
      name,
      type,
      vendor: item.vendor ? String(item.vendor) : undefined,
      tools: Array.isArray(item.tools) ? item.tools.map((t) => String(t)) : [],
      data_access: item.data_access ? String(item.data_access) : undefined,
      approval_gate: item.approval_gate ? String(item.approval_gate) : undefined,
      notes: item.notes ? String(item.notes) : undefined,
    };
  });
}

const items = parseInventory(inventory);

const result = {
  inventory: {
    label: audit_label || new Date().toISOString().slice(0, 10),
    item_count: items.length,
    items,
    normalized_at: new Date().toISOString(),
  },
};