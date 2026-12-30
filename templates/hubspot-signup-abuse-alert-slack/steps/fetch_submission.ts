const { submission_id, form_id, contact_id, list_recent_contacts } = input_data as {
  submission_id?: string;
  form_id?: string;
  contact_id?: string;
  list_recent_contacts?: boolean | string;
};

let fields: Record<string, string> = {};
let email: string | null = null;
let name: string | null = null;
let company: string | null = null;
let submittedAt: string | null = null;
let resolvedContactId = contact_id || null;
let resolvedSubmissionId = submission_id || null;
let resolvedFormId = form_id || null;

const listRecent =
  list_recent_contacts === true || String(list_recent_contacts ?? '').toLowerCase() === 'true';

if (resolvedSubmissionId && resolvedFormId) {
  const submissionRes = await metaphor.integration('hubspot', 'api.get', {
    path: `/marketing/v3/forms/${resolvedFormId}/submissions/${resolvedSubmissionId}`,
  });

  if (!submissionRes.ok) {
    throw new Error(
      `HubSpot submission fetch failed: ${submissionRes.error?.message ?? 'unknown error'}`,
    );
  }

  const data = submissionRes.data as {
    submittedAt?: string;
    values?: Array<{ name?: string; value?: string }>;
  };
  submittedAt = data.submittedAt ?? null;
  for (const value of data.values || []) {
    if (!value.name) continue;
    fields[value.name] = String(value.value ?? '');
  }
} else if (resolvedContactId) {
  const contactRes = await metaphor.integration('hubspot', 'contacts.get', {
    contactId: resolvedContactId,
    properties: ['email', 'firstname', 'lastname', 'company', 'message', 'jobtitle', 'phone'],
  });
  if (!contactRes.ok) {
    throw new Error(`HubSpot contact fetch failed: ${contactRes.error?.message ?? 'unknown error'}`);
  }
  const props = (contactRes.data as { properties?: Record<string, string | null> })?.properties || {};
  fields = Object.fromEntries(
    Object.entries(props).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]),
  );
} else if (listRecent) {
  const listRes = await metaphor.integration('hubspot', 'contacts.list', {
    properties: ['email', 'firstname', 'lastname', 'company', 'lastmodifieddate'],
    limit: 1,
  });
  if (!listRes.ok) {
    throw new Error(`HubSpot contacts list failed: ${listRes.error?.message ?? 'unknown error'}`);
  }
  const rows = (listRes.data as { results?: Array<{ id: string; properties?: Record<string, string | null> }> })
    ?.results
    || [];
  const first = rows[0];
  if (!first?.id) {
    throw new Error('No HubSpot contacts returned for list_recent_contacts');
  }
  resolvedContactId = first.id;
  fields = Object.fromEntries(
    Object.entries(first.properties || {})
      .filter(([, v]) => v != null)
      .map(([k, v]) => [k, String(v)]),
  );
  submittedAt = first.properties?.lastmodifieddate || null;
} else {
  throw new Error('Provide submission_id and form_id, contact_id, or list_recent_contacts true');
}

email = fields.email || fields.Email || null;
name = [fields.firstname, fields.lastname].filter(Boolean).join(' ') || fields.name || null;
company = fields.company || fields.company_name || null;

if (resolvedContactId && !email) {
  const contactRes = await metaphor.integration('hubspot', 'contacts.get', {
    contactId: resolvedContactId,
    properties: ['email', 'firstname', 'lastname', 'company'],
  });
  if (contactRes.ok) {
    const props = (contactRes.data as { properties?: Record<string, string | null> })?.properties || {};
    email = email || props.email || null;
    name = name || [props.firstname, props.lastname].filter(Boolean).join(' ') || null;
    company = company || props.company || null;
  }
}

if (!email) {
  throw new Error('Signup is missing an email address');
}

const result = {
  submission: {
    submission_id: resolvedSubmissionId,
    form_id: resolvedFormId,
    contact_id: resolvedContactId,
    email: email.toLowerCase(),
    name,
    company,
    fields,
    submitted_at: submittedAt,
    contact_url: resolvedContactId
      ? `https://app.hubspot.com/contacts/contact/${resolvedContactId}`
      : null,
  },
};