const { conversation, classification, linear, intercom_admin_id } = input_data as {
  conversation: { id: string };
  classification: { label: string; reason: string };
  linear?: {
    created?: boolean;
    skipped?: boolean;
    identifier?: string | null;
    url?: string | null;
    reason?: string;
  } | null;
  intercom_admin_id: string;
};

const lines = [
  'Ballet Intercom to Linear escalation',
  `Classification: ${classification?.label ?? 'unknown'} (${classification?.reason ?? ''})`,
];

if (linear?.identifier) {
  lines.push(
    `Linear issue: ${linear.identifier}${linear.url ? ` (${linear.url})` : ''}`,
  );
  if (linear.skipped) {
    lines.push('Linear create skipped because a matching issue already existed.');
  }
} else if (classification?.label !== 'bug') {
  lines.push('Linear not created: conversation was not classified as a bug.');
} else {
  lines.push(linear?.reason ? `Linear not created: ${linear.reason}` : 'Linear not created.');
}

const reply = await metaphor.integration('intercom', 'conversations.reply', {
  id: String(conversation.id),
  body: lines.join('<br>'),
  admin_id: String(intercom_admin_id),
  message_type: 'note',
});

if (!reply.ok) {
  throw new Error(`Intercom internal note failed: ${reply.error?.message ?? 'unknown error'}`);
}

const result = {
  noted: true,
  conversation_id: conversation.id,
  linear_identifier: linear?.identifier ?? null,
};
