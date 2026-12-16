const { matrix } = input_data as {
  matrix: {
    quarter_label: string;
    counts: Record<string, number>;
    rows: Array<{
      email: string;
      display_name: string | null;
      systems: string[];
    }>;
  };
};

const preview = matrix.rows
  .slice(0, 40)
  .map((row, i) => `${i + 1}. ${row.display_name ?? row.email} <${row.email}> systems: ${row.systems.join(', ')}`)
  .join('\n');

const decision = await metaphor.waitForInput({
  prompt: `Manager attestation for ${matrix.quarter_label}`,
  details: `Review ${matrix.rows.length} identities.\nCounts: ${JSON.stringify(matrix.counts)}\n\nSample:\n${preview}\n\nReturn revoke_emails for identities that should lose access, and attest=true to confirm the review.`,
  schema: {
    type: 'object',
    properties: {
      attest: { type: 'boolean', description: 'Confirm managers completed the access review' },
      revoke_emails: {
        type: 'array',
        items: { type: 'string' },
        description: 'Emails proposed for deprovisioning',
      },
      notes: { type: 'string', description: 'Optional attestation notes' },
    },
    required: ['attest', 'revoke_emails'],
  },
});

if (!decision?.attest) {
  throw new Error('Manager attestation was not confirmed');
}

const revokeEmails = (Array.isArray(decision.revoke_emails) ? decision.revoke_emails : [])
  .map((email: string) => String(email).toLowerCase())
  .filter(Boolean);

const result = {
  attestation: {
    attested: true,
    revoke_emails: revokeEmails,
    notes: decision.notes ?? '',
    at: new Date().toISOString(),
  },
};
