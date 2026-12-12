const { document } = input_data as {
  document: Record<string, unknown>;
};

const prompt = `Draft a review summary for this SharePoint document awaiting approval.

Name: ${document.name}
MIME type: ${document.mime_type || 'unknown'}
Size bytes: ${document.size ?? 'unknown'}
Uploaded by: ${document.uploaded_by || 'unknown'}
Created: ${document.created_at || 'unknown'}
URL: ${document.web_url || 'unavailable'}

Return a factual 2 to 3 sentence summary for the approver. Do not invent file contents.`;

const response = await metaphor.agent('review-summary-writer', { prompt });

const result = {
  review_summary: String(
    response?.review_summary ??
      `Review ${document.name}. Confirm the uploader, sensitivity, and that the file belongs in this library before approving.`,
  ),
};
