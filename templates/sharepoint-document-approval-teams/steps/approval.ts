const { document, review_summary } = input_data as {
  document: Record<string, unknown>;
  review_summary: string;
};

const details = `SharePoint document ready for approval

Name: ${document.name}
Uploaded by: ${document.uploaded_by || 'unknown'}
URL: ${document.web_url || 'unavailable'}

AI review summary:
${review_summary}`;

const approved = await metaphor.waitForInput({
  prompt: 'Approve this SharePoint document?',
  details,
  schema: {
    type: 'object',
    properties: {
      proceed: { type: 'boolean', description: 'Approve the document and update SharePoint metadata' },
      notes: { type: 'string', description: 'Optional approver notes for the Teams post' },
    },
    required: ['proceed'],
  },
});

const result = {
  decision: {
    approved: Boolean(approved.proceed),
    status: approved.proceed ? 'Approved' : 'Rejected',
    notes: typeof approved.notes === 'string' ? approved.notes : '',
  },
};
