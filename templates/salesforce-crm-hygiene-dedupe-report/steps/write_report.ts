const { totals, findings, proposed_fixes } = input_data as {
  totals: Record<string, unknown>;
  findings: Record<string, unknown>;
  proposed_fixes: Array<Record<string, unknown>>;
};

const scanned =
  Number(totals.accounts_scanned ?? 0) + Number(totals.leads_scanned ?? 0) + Number(totals.opportunities_scanned ?? 0);

let report: Record<string, unknown>;

if (scanned === 0) {
  report = {
    headline: 'Salesforce returned no Accounts, Leads, or Opportunities in this scan.',
    health_score: 100,
    actions: [],
    apply_recommendation: 'Nothing to apply.',
  };
} else {
  const out = await metaphor.agent('sf-hygiene-analyst', {
    prompt: [
      `Scanned ${totals.accounts_scanned} Accounts, ${totals.leads_scanned} Leads, and ${totals.opportunities_scanned} open Opportunities.`,
      `Stale means no LastActivityDate in ${totals.stale_days} days.`,
      '',
      'Findings:',
      JSON.stringify(findings).slice(0, 40000),
      '',
      'Proposed field updates (duplicates are not auto-merged):',
      JSON.stringify(proposed_fixes).slice(0, 20000),
    ].join('\n'),
  });
  report = {
    headline: String(out?.headline ?? ''),
    health_score: typeof out?.health_score === 'number' ? out.health_score : null,
    actions: Array.isArray(out?.actions) ? out.actions : [],
    apply_recommendation: String(out?.apply_recommendation ?? ''),
  };
}

const result = { report, totals, findings, proposed_fix_count: (proposed_fixes ?? []).length };
