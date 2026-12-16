const { team, draft, existing_issue_id, approval } = input_data as {
  team: string;
  draft: { title: string; description: string; change_type: string };
  existing_issue_id?: string;
  approval: { approved: boolean; notes: string; named_approver: string };
};

let result: Record<string, unknown>;

if (!approval?.approved) {
  result = {
    written: false,
    reason: 'Not approved',
    __next: 'log_denial',
  };
} else {
  const args: Record<string, unknown> = {
    team,
    title: draft.title,
    description: [
      draft.description,
      '',
      `Approved by: ${approval.named_approver}`,
      approval.notes ? `Approver notes: ${approval.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n'),
  };

  if (existing_issue_id) {
    args.id = existing_issue_id;
  }

  const issue = await metaphor.mcp('linear', 'save_issue', args);

  result = {
    written: true,
    issue,
    mode: existing_issue_id ? 'update' : 'create',
  };
}
