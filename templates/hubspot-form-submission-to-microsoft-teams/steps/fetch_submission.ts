const { submission_id, form_id, contact_id } = input_data as {
  submission_id: string;
  form_id: string;
  contact_id?: string;
};

let fields: Record<string, string> = {};
let email: string | null = null;
let name: string | null = null;
let company: string | null = null;
let submittedAt: string | null = null;

const submissionRes = await metaphor.integration('hubspot', 'api.get', {
  path: `/marketing/v3/forms/${form_id}/submissions/${submission_id}`,
});

if (submissionRes.ok) {
  const data = submissionRes.data as {
    submittedAt?: string;
    values?: Array<{ name?: string; value?: string }>;
  };
  submittedAt = data.submittedAt ?? null;
  for (const value of data.values || []) {
    if (!value.name) continue;
    fields[value.name] = String(value.value ?? '');
  }
} else if (contact_id) {
  const contactRes = await metaphor.integration('hubspot', 'contacts.get', {
    contactId: contact_id,
    properties: ['email', 'firstname', 'lastname', 'company', 'message', 'jobtitle'],
  });
  if (!contactRes.ok) {
    throw new Error(`HubSpot submission fetch failed: ${submissionRes.error?.message ?? 'unknown error'}`);
  }
  const props = (contactRes.data as { properties?: Record<string, string | null> })?.properties || {};
  fields = Object.fromEntries(
    Object.entries(props).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]),
  );
} else {
  throw new Error(`HubSpot submission fetch failed: ${submissionRes.error?.message ?? 'unknown error'}`);
}

email = fields.email || fields.Email || null;
name = [fields.firstname, fields.lastname].filter(Boolean).join(' ') || fields.name || null;
company = fields.company || fields.company_name || null;

if (contact_id && !email) {
  const contactRes = await metaphor.integration('hubspot', 'contacts.get', {
    contactId: contact_id,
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
  throw new Error('Form submission is missing an email address');
}

const result = {
  submission: {
    submission_id,
    form_id,
    contact_id: contact_id || null,
    email: email.toLowerCase(),
    name,
    company,
    fields,
    submitted_at: submittedAt,
    contact_url: contact_id ? `https://app.hubspot.com/contacts/contact/${contact_id}` : null,
  },
};
