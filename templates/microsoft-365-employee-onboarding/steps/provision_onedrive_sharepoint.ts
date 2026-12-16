const { user } = input_data as {
  user: { id: string; user_principal_name: string; display_name: string };
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const siteId = metaphor.secret('SHAREPOINT_SITE_ID');
const folderName = `New Hire - ${user.display_name}`.replace(/[\\/:*?"<>|]/g, '-');

const onedriveRes = await metaphor.integration('onedrive', 'folders.create', {
  name: folderName,
});

if (!onedriveRes.ok) {
  throw new Error(`OneDrive folder create failed: ${onedriveRes.error?.message ?? 'unknown error'}`);
}

const onedriveFolder = onedriveRes.data as { id?: string; name?: string; webUrl?: string };

const sharepointRes = await fetch(
  `https://graph.microsoft.com/v1.0/sites/${siteId}/drive/root/children`,
  {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: folderName,
      folder: {},
      '@microsoft.graph.conflictBehavior': 'rename',
    }),
  },
);

if (!sharepointRes.ok) {
  throw new Error(`SharePoint folder create failed: ${sharepointRes.status} ${await sharepointRes.text()}`);
}

const sharepointFolder = (await sharepointRes.json()) as {
  id?: string;
  name?: string;
  webUrl?: string;
};

const result = {
  provision: {
    onedrive: {
      id: onedriveFolder.id ?? null,
      name: onedriveFolder.name ?? folderName,
      url: onedriveFolder.webUrl ?? null,
    },
    sharepoint: {
      site_id: siteId,
      id: sharepointFolder.id ?? null,
      name: sharepointFolder.name ?? folderName,
      url: sharepointFolder.webUrl ?? null,
    },
  },
};
