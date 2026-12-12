const { document, review_summary, decision } = input_data as {
  document: { id: string; drive_id?: string | null; site_id?: string };
  review_summary: string;
  decision: { approved: boolean; status: string; notes?: string };
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const siteId = document.site_id || metaphor.secret('SHAREPOINT_SITE_ID');

const fields = {
  Approval_Status: decision.status,
  Review_Summary: review_summary.slice(0, 250),
};

const url = document.drive_id
  ? `https://graph.microsoft.com/v1.0/drives/${document.drive_id}/items/${document.id}/listItem/fields`
  : `https://graph.microsoft.com/v1.0/sites/${siteId}/drive/items/${document.id}/listItem/fields`;

const res = await fetch(url, {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(fields),
});

if (!res.ok) {
  throw new Error(`SharePoint metadata update failed: ${res.status} ${await res.text()}`);
}

const result = {
  updated: true,
  document_id: document.id,
  fields,
  approved: decision.approved,
};
