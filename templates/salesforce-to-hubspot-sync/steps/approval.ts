const { mapped, conflicts } = input_data as { 
  mapped: Array<Record<string, unknown>>;
  conflicts: Array<Record<string, unknown>>;
};

if (conflicts.length === 0) {
  const result = { approved: mapped };
  return;
}

const summary = `${conflicts.length} records would overwrite existing HubSpot data:\n\n` +
  conflicts.map((c: Record<string, unknown>) => {
    const rec = c.record as Record<string, unknown>;
    return `${rec.type}: ${rec.name || rec.email} (Salesforce ID: ${rec.sf_id}) -> HubSpot ID: ${rec.hs_id}`;
  }).join('\n') +
  `\n\n${mapped.length} new records ready to sync.`;

const approved = await metaphor.waitForInput({
  prompt: 'Review Salesforce to HubSpot sync conflicts',
  details: summary,
  schema: {
    type: 'object',
    properties: {
      proceed: { type: 'boolean', description: 'Approve overwrites and sync all records to HubSpot' },
    },
    required: ['proceed'],
  },
});

const result = {
  approved: approved.proceed ? [...mapped, ...conflicts.map((c: Record<string, unknown>) => c.record)] : mapped,
};
