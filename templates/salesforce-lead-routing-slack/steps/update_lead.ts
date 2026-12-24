const { lead, route } = input_data as {
  lead: Record<string, unknown>;
  route: Record<string, unknown>;
};

const updateRes = await metaphor.integration('salesforce', 'records.update', {
  sobject: 'Lead',
  id: String(lead.id),
  fields: {
    OwnerId: String(route.owner_id),
    Status: String(route.status),
  },
});

if (!updateRes.ok) {
  throw new Error(`Salesforce Lead update failed: ${updateRes.error?.message ?? 'unknown error'}`);
}

const update = {
  updated: true,
  lead_id: lead.id,
  owner_id: route.owner_id,
  status: route.status,
  salesforce_id: (updateRes.data as { id?: string } | undefined)?.id ?? lead.id,
};

const result = { update };
