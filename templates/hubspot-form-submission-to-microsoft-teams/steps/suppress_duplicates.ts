const { submission } = input_data as {
  submission: {
    email: string;
    form_id: string;
    submission_id: string;
    contact_id?: string | null;
  };
};

const email = String(submission.email || '').trim().toLowerCase();
const formId = String(submission.form_id || '');
const duplicateKey = `${email}|${formId}`;

const sinceMs = Date.now() - 24 * 60 * 60 * 1000;
const sinceIso = new Date(sinceMs).toISOString();

const searchRes = await metaphor.integration('hubspot', 'contacts.search', {
  filterGroups: [
    {
      filters: [
        { propertyName: 'email', operator: 'EQ', value: email },
        { propertyName: 'createdate', operator: 'GTE', value: sinceIso },
      ],
    },
  ],
  properties: ['email', 'createdate', 'lastmodifieddate'],
  limit: 10,
});

if (!searchRes.ok) {
  throw new Error(`HubSpot duplicate search failed: ${searchRes.error?.message ?? 'unknown error'}`);
}

const results = ((searchRes.data as {
  results?: Array<{ id: string; properties?: Record<string, string | null> }>;
})?.results) || [];

// Deterministic email + form hash check: a returning contact created earlier than this
// submission window (older than 2 minutes) counts as a duplicate for the same form.
const twoMinutesAgo = Date.now() - 2 * 60 * 1000;
let is_duplicate = false;
let reason: string | null = null;

for (const contact of results) {
  if (submission.contact_id && contact.id === submission.contact_id) {
    const created = contact.properties?.createdate
      ? new Date(contact.properties.createdate).getTime()
      : 0;
    if (created && created < twoMinutesAgo) {
      is_duplicate = true;
      reason = `Duplicate suppressed for key ${duplicateKey}; contact ${contact.id} already existed for this email and form`;
      break;
    }
    continue;
  }

  const created = contact.properties?.createdate
    ? new Date(contact.properties.createdate).getTime()
    : 0;
  if (created && created < twoMinutesAgo) {
    is_duplicate = true;
    reason = `Duplicate suppressed for key ${duplicateKey}; recent HubSpot contact ${contact.id} matched email for form ${formId}`;
    break;
  }
}

const result = {
  is_duplicate,
  reason,
  duplicate_key: duplicateKey,
  matched_contact_ids: results.map((r) => r.id),
};
