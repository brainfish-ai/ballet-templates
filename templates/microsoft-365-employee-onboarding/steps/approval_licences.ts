const { user, welcome, licence_skus, groups, provision } = input_data as {
  user: { id: string; user_principal_name: string; display_name: string; mail?: string };
  welcome: { subject: string; body: string; teams_intro: string };
  licence_skus?: string[];
  groups: { group_ids: string[]; added: Array<{ group_id: string; ok: boolean }> };
  provision: Record<string, unknown>;
};

const defaultSkus = ['SPE_E3'];
const proposedSkus = Array.isArray(licence_skus) && licence_skus.length > 0 ? licence_skus : defaultSkus;

const details = `Review new hire provisioning before licences and sends.

User: ${user.display_name} <${user.mail ?? user.user_principal_name}>
Entra ID object ID: ${user.id}
Groups: ${groups.group_ids.join(', ')}
Proposed licence SKUs: ${proposedSkus.join(', ')}

Welcome subject: ${welcome.subject}

Welcome body:
${welcome.body}

Teams intro:
${welcome.teams_intro}

Provision snapshot:
${JSON.stringify(provision, null, 2)}`;

const decision = await metaphor.waitForInput({
  prompt: `Approve licences for ${user.display_name}?`,
  details,
  schema: {
    type: 'object',
    properties: {
      approved: { type: 'boolean', description: 'Approve licence assignment and outbound welcome messages' },
      licence_skus: {
        type: 'array',
        items: { type: 'string' },
        description: 'Licence SKU IDs to assign after approval',
      },
      edited_subject: { type: 'string', description: 'Optional edited Outlook subject' },
      edited_body: { type: 'string', description: 'Optional edited Outlook body' },
      notes: { type: 'string', description: 'Optional IT notes' },
    },
    required: ['approved'],
  },
});

const approved = Boolean(decision?.approved);
const assignedSkus = Array.isArray(decision?.licence_skus) && decision.licence_skus.length > 0
  ? decision.licence_skus
  : proposedSkus;

let licence_assignment: { attempted: boolean; assigned: string[]; statuses: Array<{ sku: string; status: number }> } = {
  attempted: false,
  assigned: [],
  statuses: [],
};

if (approved) {
  const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
  const statuses: Array<{ sku: string; status: number }> = [];

  for (const sku of assignedSkus) {
    const res = await fetch(`https://graph.microsoft.com/v1.0/users/${user.id}/assignLicense`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        addLicenses: [{ skuId: sku, disabledPlans: [] }],
        removeLicenses: [],
      }),
    });

    if (!res.ok) {
      throw new Error(`Licence assign failed for ${sku}: ${res.status} ${await res.text()}`);
    }

    statuses.push({ sku, status: res.status });
  }

  licence_assignment = {
    attempted: true,
    assigned: assignedSkus,
    statuses,
  };
}

const result = {
  approval: {
    approved,
    licence_skus: assignedSkus,
    subject: decision?.edited_subject || welcome.subject,
    body: decision?.edited_body || welcome.body,
    teams_intro: welcome.teams_intro,
    notes: decision?.notes ?? '',
    licence_assignment,
  },
};
