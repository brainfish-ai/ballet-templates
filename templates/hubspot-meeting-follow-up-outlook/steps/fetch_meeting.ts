const { meeting_id } = input_data as { meeting_id: string };

const meetingRes = await metaphor.integration('hubspot', 'api.get', {
  path: `/crm/v3/objects/meetings/${meeting_id}`,
  query: {
    properties:
      'hs_meeting_title,hs_meeting_body,hs_internal_meeting_notes,hs_meeting_start_time,hs_meeting_end_time,hs_meeting_outcome,hs_timestamp',
  },
});

if (!meetingRes.ok) {
  throw new Error(`HubSpot meeting fetch failed: ${meetingRes.error?.message ?? 'unknown error'}`);
}

const meetingData = (meetingRes.data as { data?: Record<string, unknown> })?.data ||
  (meetingRes.data as Record<string, unknown>);
const properties = (meetingData.properties as Record<string, string | null> | undefined) || {};

const assocRes = await metaphor.integration('hubspot', 'api.get', {
  path: `/crm/v3/objects/meetings/${meeting_id}/associations/contacts`,
});

let contact: Record<string, unknown> | null = null;
const assocPayload = (assocRes.ok
  ? ((assocRes.data as { data?: { results?: Array<{ id?: string }> } })?.data ||
      (assocRes.data as { results?: Array<{ id?: string }> }))
  : null) as { results?: Array<{ id?: string }> } | null;

const contactId = assocPayload?.results?.[0]?.id;
if (contactId) {
  const contactRes = await metaphor.integration('hubspot', 'contacts.get', {
    contactId,
    properties: ['email', 'firstname', 'lastname', 'company', 'jobtitle'],
  });
  if (contactRes.ok) {
    const c = contactRes.data as {
      id: string;
      properties?: Record<string, string | null>;
    };
    contact = {
      id: c.id,
      email: c.properties?.email ?? null,
      first_name: c.properties?.firstname ?? null,
      last_name: c.properties?.lastname ?? null,
      company: c.properties?.company ?? null,
      job_title: c.properties?.jobtitle ?? null,
      name:
        [c.properties?.firstname, c.properties?.lastname].filter(Boolean).join(' ') ||
        c.properties?.email ||
        null,
    };
  }
}

if (!contact?.email) {
  throw new Error(`No HubSpot contact with email associated to meeting ${meeting_id}`);
}

const result = {
  meeting: {
    id: meeting_id,
    title: properties.hs_meeting_title || 'Untitled meeting',
    body: properties.hs_meeting_body || properties.hs_internal_meeting_notes || '',
    start_time: properties.hs_meeting_start_time || properties.hs_timestamp || null,
    end_time: properties.hs_meeting_end_time || null,
    outcome: properties.hs_meeting_outcome || null,
  },
  contact,
};
