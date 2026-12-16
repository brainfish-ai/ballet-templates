const { signoff, matrix } = input_data as {
  signoff: {
    signed_off: boolean;
    emails: string[];
    targets: Array<{
      email: string;
      entra?: { id?: string; active?: boolean } | null;
      salesforce?: { id?: string; active?: boolean } | null;
      hubspot?: { id?: string; active?: boolean } | null;
    }>;
  };
  matrix: { rows: Array<Record<string, unknown>> };
};

if (!signoff.signed_off) {
  throw new Error('Refusing to apply revocations without sign-off');
}

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const actions: Array<{ email: string; system: string; action: string; status: number | string }> = [];

for (const target of signoff.targets || []) {
  if (target.entra?.id) {
    const res = await fetch(`https://graph.microsoft.com/v1.0/users/${target.entra.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ accountEnabled: false }),
    });
    if (!res.ok) {
      throw new Error(`Entra ID disable failed for ${target.email}: ${res.status} ${await res.text()}`);
    }
    actions.push({ email: target.email, system: 'entra-id', action: 'disable', status: res.status });
  }

  if (target.salesforce?.id) {
    const res = await metaphor.integration('salesforce', 'records.update', {
      sobject: 'User',
      id: target.salesforce.id,
      fields: { IsActive: false },
    });
    if (!res.ok) {
      throw new Error(`Salesforce deactivate failed for ${target.email}: ${res.error?.message ?? 'unknown error'}`);
    }
    actions.push({ email: target.email, system: 'salesforce', action: 'deactivate', status: 'ok' });
  }

  if (target.hubspot?.id) {
    // HubSpot owners cannot always be archived via CRM write APIs; record the decision for operators.
    actions.push({
      email: target.email,
      system: 'hubspot',
      action: 'manual_owner_review_required',
      status: 'queued',
    });
  }
}

const result = {
  applied: true,
  action_count: actions.length,
  actions,
  matrix_size: matrix.rows.length,
};
