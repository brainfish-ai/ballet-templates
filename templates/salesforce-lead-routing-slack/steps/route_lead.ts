const {
  lead,
  owner_enterprise_id,
  owner_midmarket_id,
  owner_smb_id,
  owner_unmatched_id,
  routed_status,
} = input_data as {
  lead: Record<string, unknown>;
  owner_enterprise_id: string;
  owner_midmarket_id: string;
  owner_smb_id: string;
  owner_unmatched_id: string;
  routed_status?: string;
};

function assertUserId(value: string, label: string): string {
  const id = String(value || '').trim();
  if (!/^[a-zA-Z0-9]{15,18}$/.test(id)) {
    throw new Error(`${label} must be a 15- or 18-character Salesforce User Id`);
  }
  return id;
}

const owners = {
  enterprise: assertUserId(owner_enterprise_id, 'owner_enterprise_id'),
  midmarket: assertUserId(owner_midmarket_id, 'owner_midmarket_id'),
  smb: assertUserId(owner_smb_id, 'owner_smb_id'),
  unmatched: assertUserId(owner_unmatched_id, 'owner_unmatched_id'),
};

const ICP_INDUSTRIES = new Set([
  'technology',
  'software',
  'financial services',
  'healthcare',
  'manufacturing',
  'professional services',
]);
const GENERIC_EMAIL_DOMAINS = new Set(['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com']);
const NA_COUNTRIES = new Set(['united states', 'usa', 'us', 'canada', 'ca']);
const EMEA_COUNTRIES = new Set(['united kingdom', 'uk', 'germany', 'france', 'netherlands', 'ireland', 'spain', 'italy']);

const country = String(lead.country ?? '').trim().toLowerCase();
const industry = String(lead.industry ?? '').trim().toLowerCase();
const email = String(lead.email ?? '').trim().toLowerCase();
const domain = email.includes('@') ? email.split('@')[1] : '';
const employees = Number(lead.employees ?? 0);
const revenue = Number(lead.revenue ?? 0);

let territory = 'other';
if (NA_COUNTRIES.has(country)) territory = 'na';
else if (EMEA_COUNTRIES.has(country)) territory = 'emea';
else if (country) territory = 'intl';

const icpIndustry = ICP_INDUSTRIES.has(industry);
const companyEmail = Boolean(domain) && !GENERIC_EMAIL_DOMAINS.has(domain);
const icpMatch = icpIndustry && companyEmail && Boolean(lead.company);

let segment = 'unmatched';
let ownerId = owners.unmatched;
let reason = 'Lead missed ICP or firmographic rules and was assigned to the unmatched owner.';

if (icpMatch) {
  if (employees >= 1000 || revenue >= 50_000_000) {
    segment = 'enterprise';
    ownerId = owners.enterprise;
    reason = 'ICP match with enterprise employees or revenue.';
  } else if (employees >= 100 || revenue >= 5_000_000) {
    segment = 'midmarket';
    ownerId = owners.midmarket;
    reason = 'ICP match with mid-market employees or revenue.';
  } else {
    segment = 'smb';
    ownerId = owners.smb;
    reason = 'ICP match below mid-market thresholds.';
  }
}

const status = String(routed_status || 'Working - Contacted').trim() || 'Working - Contacted';

const route = {
  lead_id: lead.id,
  territory,
  segment,
  icp_match: icpMatch,
  icp_industry: icpIndustry,
  company_email: companyEmail,
  owner_id: ownerId,
  previous_owner_id: lead.owner_id ?? null,
  status,
  previous_status: lead.status ?? null,
  reason,
  rules_version: 'territory-segment-icp-v1',
};

const result = { route };
