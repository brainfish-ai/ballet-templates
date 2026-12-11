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

const sf = await metaphor.integration('salesforce', 'create');

const task = {
  Subject: `Email: ${email.subject}`,
  Description: summary.summary,
  ActivityDate: new Date().toISOString().split('T')[0],
  Status: 'Completed',
  WhoId: match.id,
};

if (match.type === 'Contact' && match.account_id) {
  task.WhatId = match.account_id;
}

const created = await sf.create('Task', task);

const result = { 
  logged: true, 
  task_id: created.id,
  matched_to: match.type,
  matched_name: match.name,
};
