const { extracted, decision, linear_team } = input_data as {
  extracted: {
    deal_summary: string;
    action_items: Array<{ title: string; owner: string; due: string }>;
  };
  decision: { approved: boolean; notes: string };
  linear_team: string;
};

let result: Record<string, unknown>;

if (!decision?.approved) {
  result = { created: 0, skipped: true, issues: [] };
} else {
  const items = (extracted.action_items || []).filter((item) => item.title);
  const issues: Array<Record<string, unknown>> = [];

  for (const item of items) {
    const description = [
      extracted.deal_summary,
      item.owner ? `Owner: ${item.owner}` : null,
      item.due ? `Due: ${item.due}` : null,
      decision.notes ? `Approver notes: ${decision.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const issue = await metaphor.mcp('linear', 'save_issue', {
      team: linear_team,
      title: item.title,
      description,
    });
    issues.push(issue && typeof issue === 'object' ? (issue as Record<string, unknown>) : { issue });
  }

  result = {
    created: issues.length,
    skipped: false,
    issues,
  };
}
