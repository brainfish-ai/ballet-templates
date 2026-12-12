const { submission, is_duplicate, tag_intent } = input_data as {
  submission: Record<string, unknown>;
  is_duplicate: boolean;
  tag_intent?: boolean;
};

if (is_duplicate || tag_intent === false) {
  const result = {
    intent: null,
    confidence: null,
    skipped: true,
    reason: is_duplicate ? 'duplicate suppressed' : 'tag_intent disabled',
  };
  return;
}

const fields = submission.fields as Record<string, string> | undefined;
const fieldLines = Object.entries(fields || {})
  .map(([key, value]) => `${key}: ${value}`)
  .join('\n');

const prompt = `Tag the intent of this HubSpot form submission:

Email: ${submission.email}
Name: ${submission.name}
Company: ${submission.company}
Form ID: ${submission.form_id}

Fields:
${fieldLines}`;

const response = await metaphor.agent('intent-tagger', { prompt });

const result = {
  intent: response?.intent ?? null,
  confidence: response?.confidence ?? null,
  skipped: false,
  reason: null,
};
