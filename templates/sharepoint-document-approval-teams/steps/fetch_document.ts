const { drive_item_id, drive_id } = input_data as {
  drive_item_id: string;
  drive_id?: string;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const siteId = metaphor.secret('SHAREPOINT_SITE_ID');

const itemPath = drive_id
  ? `https://graph.microsoft.com/v1.0/drives/${drive_id}/items/${drive_item_id}?$select=id,name,size,webUrl,createdDateTime,lastModifiedDateTime,file,createdBy,parentReference`
  : `https://graph.microsoft.com/v1.0/sites/${siteId}/drive/items/${drive_item_id}?$select=id,name,size,webUrl,createdDateTime,lastModifiedDateTime,file,createdBy,parentReference`;

const res = await fetch(itemPath, {
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  },
});

if (!res.ok) {
  throw new Error(`SharePoint document fetch failed: ${res.status} ${await res.text()}`);
}

const item = (await res.json()) as {
  id?: string;
  name?: string;
  size?: number;
  webUrl?: string;
  createdDateTime?: string;
  lastModifiedDateTime?: string;
  file?: { mimeType?: string };
  createdBy?: { user?: { displayName?: string; email?: string } };
  parentReference?: { driveId?: string; id?: string };
};

const result = {
  document: {
    id: item.id ?? drive_item_id,
    name: item.name ?? 'Untitled',
    size: item.size ?? null,
    web_url: item.webUrl ?? null,
    mime_type: item.file?.mimeType ?? null,
    created_at: item.createdDateTime ?? null,
    modified_at: item.lastModifiedDateTime ?? null,
    uploaded_by: item.createdBy?.user?.displayName ?? item.createdBy?.user?.email ?? null,
    drive_id: drive_id || item.parentReference?.driveId || null,
    site_id: siteId,
  },
};
