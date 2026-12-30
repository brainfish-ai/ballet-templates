const { submission, score, approval, request_hubspot_writeback } = input_data as {
  submission: { contact_id?: string | null; email: string };
  score: { score: number; high_risk: boolean };
  approval: { approved: boolean; skipped?: boolean; notes?: string };
  request_hubspot_writeback?: boolean | string;
};

const writebackRequested =
  request_hubspot_writeback === true
  || String(request_hubspot_writeback ?? '').toLowerCase() === 'true';

let result: Record<string, unknown>;

if (
  !score.high_risk
  || !writebackRequested
  || approval?.skipped
  || !approval?.approved
  || !submission.contact_id
) {
  result = {
    updated: false,
    reason: !submission.contact_id
      ? 'missing contact_id for HubSpot update'
      : !approval?.approved
        ? 'writeback not approved'
        : 'writeback not required',
    audit: {
      email: submission.email,
      score: score.score,
      approved: Boolean(approval?.approved),
      at: new Date().toISOString(),
    },
  };
} else {
  const updateRes = await metaphor.integration('hubspot', 'contacts.update', {
    contactId: submission.contact_id,
    properties: {
      ballet_signup_abuse_score: String(score.score),
      ballet_signup_abuse_reviewed: new Date().toISOString(),
      lifecyclestage: 'subscriber',
    },
  });

  if (!updateRes.ok) {
    throw new Error(
      `HubSpot abuse writeback failed: ${updateRes.error?.message ?? 'unknown error'}. Create properties ballet_signup_abuse_score and ballet_signup_abuse_reviewed or edit this step.`,
    );
  }

  result = {
    updated: true,
    contact_id: submission.contact_id,
    audit: {
      email: submission.email,
      score: score.score,
      approved: true,
      notes: approval.notes || '',
      at: new Date().toISOString(),
    },
  };
}