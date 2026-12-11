const { file_id } = input_data as { file_id: string };

const fileRes = await metaphor.integration('onedrive', 'files.get', {
  fileId: file_id,
});

if (!fileRes.ok) {
  throw new Error(`OneDrive file fetch failed: ${fileRes.error?.message ?? 'unknown error'}`);
}

const file = fileRes.data as { id: string; name: string; webUrl: string };

const contentRes = await metaphor.integration('onedrive', 'files.download', {
  fileId: file_id,
});

if (!contentRes.ok) {
  throw new Error(`OneDrive file download failed: ${contentRes.error?.message ?? 'unknown error'}`);
}

const content = contentRes.data as { content?: string };

const result = { 
  file: {
    id: file.id,
    name: file.name,
    url: file.webUrl,
    content: content.content,
  },
};
