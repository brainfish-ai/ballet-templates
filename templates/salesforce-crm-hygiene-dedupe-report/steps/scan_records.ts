const { stale_days, scan_limit } = input_data as { stale_days?: number | string; scan_limit?: number | string };

const staleDays = Math.min(Math.max(Number(stale_days) || 30, 7), 3650);
const limit = Math.min(Math.max(Number(scan_limit) || 200, 20), 500);
const staleBefore = new Date(Date.now() - staleDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const EXAMPLES = 8;

type Rec = Record<string, unknown>;

async function soql(query: string, label: string): Promise<Rec[]> {
  const res = await metaphor.integration('salesforce', 'query', { soql: query });
  if (!res.ok) {
    throw new Error(`Salesforce ${label} query failed: ${res.error?.message ?? 'unknown error'}`);
  }
  return ((res.data as { records?: Rec[] })?.records || []) as Rec[];
}

const blank = (v: unknown) => v === null || v === undefined || String(v).trim() === '';
const normEmail = (v: unknown) => String(v ?? '').trim().toLowerCase();
const normWebsite = (v: unknown) =>
  String(v ?? '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '');

function duplicateGroups(records: Rec[], keyFn: (r: Rec) => string) {
  const groups = new Map<string, Rec[]>();
  for (const r of records) {
    const key = keyFn(r);
    if (!key) continue;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  return [...groups.entries()].filter(([, rs]) => rs.length > 1).sort((a, b) => b[1].length - a[1].length);
}

const accounts = await soql(
  `SELECT Id, Name, Website, Industry, Phone, OwnerId FROM Account ORDER BY LastModifiedDate DESC LIMIT ${limit}`,
  'Account',
);
const leads = await soql(
  `SELECT Id, Name, Email, Company, Website, Status, OwnerId FROM Lead WHERE IsConverted = false ORDER BY LastModifiedDate DESC LIMIT ${limit}`,
  'Lead',
);
const opportunities = await soql(
  `SELECT Id, Name, StageName, Amount, CloseDate, LastActivityDate, NextStep, AccountId, Account.Name FROM Opportunity WHERE IsClosed = false ORDER BY LastActivityDate ASC NULLS FIRST LIMIT ${limit}`,
  'Opportunity',
);

const accountDupes = duplicateGroups(accounts, (r) => normWebsite(r.Website));
const leadDupes = duplicateGroups(leads, (r) => normEmail(r.Email));
const missingAccountWebsite = accounts.filter((r) => blank(r.Website));
const missingAccountIndustry = accounts.filter((r) => blank(r.Industry));
const missingLeadEmail = leads.filter((r) => blank(r.Email));
const missingLeadCompany = leads.filter((r) => blank(r.Company));
const staleOpps = opportunities.filter((r) => {
  const last = r.LastActivityDate ? String(r.LastActivityDate) : '';
  return !last || last < staleBefore;
});

const proposed_fixes: Array<{
  id: string;
  sobject: string;
  record_id: string;
  fields: Record<string, unknown>;
  reason: string;
}> = [];

for (const [, group] of accountDupes) {
  const donor = group.find((r) => !blank(r.Website) || !blank(r.Industry) || !blank(r.Phone));
  if (!donor) continue;
  for (const rec of group) {
    if (rec.Id === donor.Id) continue;
    const fields: Record<string, unknown> = {};
    if (blank(rec.Website) && !blank(donor.Website)) fields.Website = donor.Website;
    if (blank(rec.Industry) && !blank(donor.Industry)) fields.Industry = donor.Industry;
    if (blank(rec.Phone) && !blank(donor.Phone)) fields.Phone = donor.Phone;
    if (Object.keys(fields).length === 0) continue;
    proposed_fixes.push({
      id: `account-fill-${rec.Id}`,
      sobject: 'Account',
      record_id: String(rec.Id),
      fields,
      reason: `Copy missing fields from duplicate Account ${donor.Id} matched on website ${normWebsite(donor.Website)}`,
    });
  }
}

for (const [, group] of leadDupes) {
  const donor = group.find((r) => !blank(r.Company) || !blank(r.Website));
  if (!donor) continue;
  for (const rec of group) {
    if (rec.Id === donor.Id) continue;
    const fields: Record<string, unknown> = {};
    if (blank(rec.Company) && !blank(donor.Company)) fields.Company = donor.Company;
    if (blank(rec.Website) && !blank(donor.Website)) fields.Website = donor.Website;
    if (Object.keys(fields).length === 0) continue;
    proposed_fixes.push({
      id: `lead-fill-${rec.Id}`,
      sobject: 'Lead',
      record_id: String(rec.Id),
      fields,
      reason: `Copy missing fields from duplicate Lead ${donor.Id} matched on email ${normEmail(donor.Email)}`,
    });
  }
}

for (const opp of staleOpps.slice(0, 25)) {
  if (!blank(opp.NextStep)) continue;
  proposed_fixes.push({
    id: `opp-nextstep-${opp.Id}`,
    sobject: 'Opportunity',
    record_id: String(opp.Id),
    fields: { NextStep: `RevOps hygiene: no activity in ${staleDays}+ days` },
    reason: `Stale open opportunity ${opp.Name} has no Next Step`,
  });
}

const result = {
  totals: {
    accounts_scanned: accounts.length,
    leads_scanned: leads.length,
    opportunities_scanned: opportunities.length,
    stale_days: staleDays,
    scan_limit: limit,
  },
  findings: {
    duplicate_account_websites: {
      groups: accountDupes.length,
      records: accountDupes.reduce((n, [, rs]) => n + rs.length, 0),
      examples: accountDupes.slice(0, EXAMPLES).map(([value, rs]) => ({
        value,
        ids: rs.map((r) => r.Id),
        names: rs.map((r) => r.Name),
      })),
    },
    duplicate_lead_emails: {
      groups: leadDupes.length,
      records: leadDupes.reduce((n, [, rs]) => n + rs.length, 0),
      examples: leadDupes.slice(0, EXAMPLES).map(([value, rs]) => ({
        value,
        ids: rs.map((r) => r.Id),
        names: rs.map((r) => r.Name),
      })),
    },
    missing_account_website: { count: missingAccountWebsite.length, examples: missingAccountWebsite.slice(0, EXAMPLES).map((r) => ({ id: r.Id, name: r.Name })) },
    missing_account_industry: { count: missingAccountIndustry.length, examples: missingAccountIndustry.slice(0, EXAMPLES).map((r) => ({ id: r.Id, name: r.Name })) },
    missing_lead_email: { count: missingLeadEmail.length, examples: missingLeadEmail.slice(0, EXAMPLES).map((r) => ({ id: r.Id, name: r.Name })) },
    missing_lead_company: { count: missingLeadCompany.length, examples: missingLeadCompany.slice(0, EXAMPLES).map((r) => ({ id: r.Id, name: r.Name })) },
    stale_opportunities: {
      count: staleOpps.length,
      examples: staleOpps.slice(0, EXAMPLES).map((r) => ({
        id: r.Id,
        name: r.Name,
        last_activity: r.LastActivityDate ?? null,
        account: ((r.Account as Rec | undefined) || {}).Name ?? null,
      })),
    },
  },
  proposed_fixes: proposed_fixes.slice(0, 40),
};
