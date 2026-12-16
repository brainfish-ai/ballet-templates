const { matrix, attestation } = input_data as {
  matrix: {
    quarter_label: string;
    rows: Array<{
      email: string;
      display_name: string | null;
      systems: string[];
      entra?: { id?: string } | null;
      salesforce?: { id?: string } | null;
      hubspot?: { id?: string } | null;
    }>;
  };
  attestation: { revoke_emails: string[]; notes?: string };
};

const proposed = matrix.rows.filter((row) =>
  attestation.revoke_emails.map((e) => e.toLowerCase()).includes(row.email.toLowerCase()),
);

const details = proposed
  .map(
    (row) =>
      `${row.display_name ?? row.email} <${row.email}> systems=${row.systems.join('/')} entra=${row.entra?.id ?? '-'} salesforce=${row.salesforce?.id ?? '-'} hubspot=${row.hubspot?.id ?? '-'}`,
  )
  .join('\n');

const decision = await metaphor.waitForInput({
  prompt: `Sign off deprovisioning for ${matrix.quarter_label}`,
  details: `Proposed deprovisioning list (${proposed.length}):\n${details || 'None'}\n\nAttestation notes: ${attestation.notes || 'None'}`,
  schema: {
    type: 'object',
    properties: {
      signed_off: { type: 'boolean', description: 'Approve applying the deprovisioning list' },
      confirmed_emails: {
        type: 'array',
        items: { type: 'string' },
        description: 'Emails confirmed for revocation (defaults to proposed list)',
      },
      notes: { type: 'string', description: 'Optional sign-off notes' },
    },
    required: ['signed_off'],
  },
});

if (!decision?.signed_off) {
  throw new Error('Deprovisioning sign-off was not granted');
}

const confirmed = (
  Array.isArray(decision.confirmed_emails) && decision.confirmed_emails.length > 0
    ? decision.confirmed_emails
    : attestation.revoke_emails
).map((email: string) => String(email).toLowerCase());

const result = {
  signoff: {
    signed_off: true,
    emails: confirmed,
    targets: proposed.filter((row) => confirmed.includes(row.email.toLowerCase())),
    notes: decision.notes ?? '',
    at: new Date().toISOString(),
  },
};
