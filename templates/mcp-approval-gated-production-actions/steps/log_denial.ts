const { draft, decision } = input_data as {
  draft: { title: string; description: string; change_type: string };
  decision: { approved: boolean; notes: string; named_approver: string; decided_at: string };
};

// After an approved write, create_or_update_linear may fall through here. No-op in that case.
const result = decision?.approved
  ? {
      denied: false,
      skipped: true,
      reason: 'Approval already wrote to Linear; denial log not applicable',
    }
  : {
      denied: true,
      logged_at: new Date().toISOString(),
      named_approver: decision?.named_approver ?? null,
      reason: decision?.notes || 'Denied without notes',
      draft_title: draft?.title ?? null,
      draft_change_type: draft?.change_type ?? null,
      linear_write_skipped: true,
    };
