const { email, match, summary } = input_data as { 
  email: Record<string, unknown>;
  match: Record<string, unknown> | null;
  summary: Record<string, unknown>;
};

if (!match) {
  const result = { 
    logged: false, 
    reason: 'No matching Contact or Lead found',
    email_sender: email.from,
  };
  return;
}

const task = {
  Subject: `Email: ${email.subject}`,
  Description: summary.summary,
  ActivityDate: new Date().toISOString().split('T')[0],
  Status: 'Completed',
  WhoId: match.id,
};

if (match.type === 'Contact' && match.account_id) {
  (task as Record<string, unknown>).WhatId = match.account_id;
}

const res = await metaphor.integration('salesforce', 'records.create', {
  sobject: 'Task',
  fields: task,
});

if (!res.ok) {
  throw new Error(`Salesforce Task creation failed: ${res.error?.message ?? 'unknown error'}`);
}

const created = res.data as { id: string };

const result = { 
  logged: true, 
  task_id: created.id,
  matched_to: match.type,
  matched_name: match.name,
};
