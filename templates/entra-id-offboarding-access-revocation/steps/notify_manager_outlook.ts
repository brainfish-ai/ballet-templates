const { user, evidence_pack, approval } = input_data as {
  user: {
    display_name: string;
    user_principal_name: string;
    manager_email?: string | null;
  };
  evidence_pack: {
    disable?: Record<string, unknown>;
    sessions?: Record<string, unknown>;
    groups?: { removed_count?: number };
    deletion?: { deleted?: boolean };
  };
  approval: { approved: boolean; notes?: string };
};

const managerEmail = user.manager_email;
let result: Record<string, unknown>;

if (!managerEmail) {
  result = {
    notify: {
      sent: false,
      skipped: true,
      reason: 'No manager email available',
    },
  };
} else {
  const prompt = `Write a manager offboarding note.

Employee: ${user.display_name}
UPN: ${user.user_principal_name}
Sign-in disabled: yes
Sessions revoked: ${JSON.stringify(evidence_pack.sessions ?? {})}
Groups removed: ${evidence_pack.groups?.removed_count ?? 0}
Deletion approved: ${approval.approved}
Reviewer notes: ${approval.notes || 'None'}`;

  const response = await metaphor.agent('offboard-summary-writer', { prompt });
  const subject = String(response?.subject ?? `Access revoked for ${user.display_name}`);
  const body = String(
    response?.body ??
      `Access for ${user.display_name} (${user.user_principal_name}) has been revoked in Microsoft Entra ID. Sign-in is disabled, sessions were revoked, and group memberships were removed. Deletion approved: ${approval.approved}.`,
  );

  const sendRes = await metaphor.integration('outlook', 'messages.send', {
    to: [managerEmail],
    subject,
    body,
    contentType: 'text',
  });

  if (!sendRes.ok) {
    throw new Error(`Outlook manager notify failed: ${sendRes.error?.message ?? 'unknown error'}`);
  }

  result = {
    notify: {
      sent: true,
      skipped: false,
      to: managerEmail,
      subject,
    },
  };
}
