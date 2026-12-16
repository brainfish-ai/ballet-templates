const { case: sfCase } = input_data as {
  case: Record<string, unknown>;
};

const prompt = `Classify this Salesforce case for Jira escalation.

Case Number: ${sfCase.case_number}
Subject: ${sfCase.subject}
Type: ${sfCase.type || 'unknown'}
Priority: ${sfCase.priority || 'unknown'}
Origin: ${sfCase.origin || 'unknown'}
Account: ${sfCase.account_name || 'unknown'}

Description:
${sfCase.description || 'No description'}

Return classification as bug or question.`;

const res = await metaphor.agent('case-classifier', { prompt });

const classification = ['bug', 'question'].includes(String(res?.classification))
  ? String(res.classification)
  : 'question';

const result = {
  classification: {
    label: classification,
    reason: String(res?.reason ?? ''),
    suggested_summary: String(
      res?.suggested_summary ?? sfCase.subject ?? `Salesforce case ${sfCase.case_number}`,
    ).slice(0, 120),
  },
};
