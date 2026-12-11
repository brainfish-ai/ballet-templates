const { file_id } = input_data as { file_id: string };

const onedrive = await metaphor.integration('onedrive', 'getFile');

const file = await onedrive.getFile(file_id);
const content = await onedrive.getFileContent(file_id);

const result = {
  file: {
    id: file_id,
    name: file.name,
    size: file.size,
    created: file.createdDateTime,
    modified: file.lastModifiedDateTime,
    web_url: file.webUrl,
  },
  file_content: content,
};
