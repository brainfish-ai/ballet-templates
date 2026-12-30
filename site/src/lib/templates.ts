import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { path } from './paths';

export interface SecretSpec {
  name: string;
  description: string;
}

export interface McpServerSpec {
  id: string;
  name?: string;
  transport?: string;
  url?: string;
}

export interface AgentSpec {
  id: string;
  name: string;
  description?: string;
  instructions?: string;
  model?: {
    provider: string;
    model: string;
  };
}

export interface StepCall {
  kind: 'agents' | 'integration' | 'mcp' | 'tool' | 'secret' | 'http';
  title: string;
  detail?: string;
}

export interface WorkflowStep {
  id: string;
  type: 'code' | 'http';
  language?: string;
  codeFile?: string;
  code?: string;
  method?: string;
  url?: string;
  description: string;
  friendlyMessage?: string;
  fanout?: 'parallel' | 'map' | null;
  calls: StepCall[];
}

export interface CatalogItem {
  id: string;
  version: string;
  title: string;
  summary: string;
  category: string;
  persona?: string;
  tags: string[];
  difficulty: string;
  trigger: string;
  integrations: string[];
  mcpServers: string[];
  secrets: string[];
  agents: string[];
  steps: number;
  path: string;
  primaryKeyword?: string;
  seoTitle?: string;
  metaDescription?: string;
  answer?: string;
  faq?: Array<{ q: string; a: string }>;
  sampleOutput?: string;
  setupMinutes?: number;
  whatYouNeed?: string;
  failureHandling?: string;
  nativeVsTemplate?: string;
  related?: string[];
  lastValidated?: string;
}

/** The banner on a template card: where the work starts and what Ballet leaves behind. */
export interface TemplateScene {
  /** App id (or `web`, `webhook`, `api`, `paste`) the work starts in. */
  source: string;
  /** Where in that app, e.g. "New ticket". */
  place: string;
  /** Sample item the playbook picks up. */
  subject: string;
  meta: string;
  /** Optional authentic UI chips for the source preview (e.g. status, tags). */
  chips?: string[];
  out: {
    /** App the result lands in. Omit when the result is returned to the person who ran it. */
    app?: string;
    label: string;
    text: string;
    /** Optional authentic UI chips for the output preview (e.g. label pills, priority). */
    chips?: string[];
  };
}

export interface TemplateDetail extends CatalogItem {
  useCase: string;
  useCaseLabel: string;
  scene: TemplateScene;
  modelLabel: string | null;
  modelProvider: string | null;
  setup: string[];
  notes: string[];
  secretSpecs: SecretSpec[];
  mcpServerSpecs: McpServerSpec[];
  agentSpecs: AgentSpec[];
  workflowSteps: WorkflowStep[];
  triggerKind: 'manual' | 'webhook' | 'schedule' | 'event';
  playbookYaml: string;
  importUrl: string;
  remixUrl: string | null;
  primaryCtaUrl: string;
  primaryCtaLabel: 'Remix in Ballet' | 'Import to Ballet';
  githubUrl: string;
  usesLlm: boolean;
}

interface SiteConfig {
  appUrl: string;
  org: string;
  hubRepo: string;
  branch: string;
  importMode?: 'import' | 'remix';
}

const REPO_ROOT = resolve(process.cwd(), '..');

function readJson<T>(filePath: string, fallback: T): T {
  if (!existsSync(filePath)) return fallback;
  return JSON.parse(readFileSync(filePath, 'utf8')) as T;
}

const CATEGORY_LABELS: Record<string, string> = {
  support: 'Support',
  sales: 'Sales',
  ops: 'Ops',
  mcp: 'MCP',
  'it-ops': 'IT Ops',
  security: 'Security',
};

const PERSONA_LABELS: Record<string, string> = {
  'marketing-ops': 'Marketing Ops',
  revops: 'RevOps',
  'customer-ops': 'Customer Ops',
};

const INTEGRATION_LABELS: Record<string, string> = {
  slack: 'Slack',
  slack_bot: 'Slack',
  gmail: 'Gmail',
  'google-calendar': 'Google Calendar',
  google_calendar: 'Google Calendar',
  'google-drive': 'Google Drive',
  google_drive: 'Google Drive',
  'google-sheets': 'Google Sheets',
  google_sheets: 'Google Sheets',
  hubspot: 'HubSpot',
  salesforce: 'Salesforce',
  zendesk: 'Zendesk',
  freshdesk: 'Freshdesk',
  intercom: 'Intercom',
  github: 'GitHub',
  linear: 'Linear',
  stripe: 'Stripe',
  outlook: 'Outlook',
  onedrive: 'OneDrive',
  'microsoft-teams': 'Microsoft Teams',
  sharepoint: 'SharePoint',
  'entra-id': 'Entra ID',
  excel: 'Excel',
  'dynamics-365': 'Dynamics 365',
  jira: 'Jira',
  datadog: 'Datadog',
  linkedin: 'LinkedIn',
  'meta-ads': 'Meta Ads',
  'google-ads': 'Google Ads',
  notion: 'Notion',
};

/** Ballet native OAuth connectors. Everything else listed on a template is Custom HTTP or MCP. */
export const NATIVE_INTEGRATIONS = new Set([
  'slack',
  'slack_bot',
  'gmail',
  'google-calendar',
  'google_calendar',
  'google-drive',
  'google_drive',
  'google-sheets',
  'google_sheets',
  'hubspot',
  'salesforce',
  'zendesk',
  'freshdesk',
  'intercom',
  'github',
  'stripe',
  'outlook',
  'onedrive',
]);

export function isNativeIntegration(id: string): boolean {
  return NATIVE_INTEGRATIONS.has(id);
}

export function formatCategory(category: string): string {
  return CATEGORY_LABELS[category] ?? category;
}

/** Use cases shown as the catalog's categories, in display order. */
export const USE_CASES: Array<{ id: string; label: string; icon: string; accent: string }> = [
  { id: 'lead-management', label: 'Lead management', icon: 'funnel', accent: '#f2c14e' },
  { id: 'sales-pipeline', label: 'Sales pipeline', icon: 'chart-line-up', accent: '#5fd3a0' },
  { id: 'marketing-campaigns', label: 'Marketing campaigns', icon: 'megaphone', accent: '#f5a1c0' },
  { id: 'customer-support', label: 'Customer support', icon: 'lifebuoy', accent: '#7cc4f5' },
  { id: 'data-management', label: 'Data management', icon: 'database', accent: '#c9b8f5' },
  { id: 'project-management', label: 'Project management', icon: 'kanban', accent: '#9db4ff' },
  { id: 'tickets-incidents', label: 'Tickets & incidents', icon: 'ticket', accent: '#f5b38a' },
];

/** Use case per template. Templates not listed here fall back on their repo category. */
const TEMPLATE_USE_CASE: Record<string, string> = {
  'account-icp-scoring': 'lead-management',
  'inbound-lead-slack-alert': 'lead-management',
  'salesforce-lead-enrichment': 'lead-management',
  'meeting-prep-brief': 'sales-pipeline',
  'renewal-radar': 'sales-pipeline',
  'win-loss-by-competitor': 'sales-pipeline',
  'competitor-teardown': 'marketing-campaigns',
  'competitor-watch': 'marketing-campaigns',
  'help-centre-audit': 'customer-support',
  'l1-ticket-triage': 'customer-support',
  'support-reply-drafter': 'customer-support',
  'crm-hygiene': 'data-management',
  'daily-api-digest-slack': 'data-management',
  'generic-webhook-relay': 'data-management',
  'pqc-readiness-check': 'data-management',
  'mcp-linear-weekly-digest': 'project-management',
  'mcp-slack-thread-to-linear': 'project-management',
  'freshdesk-ticket-summary': 'tickets-incidents',
  'github-issue-triage': 'tickets-incidents',
  'website-outage-response': 'tickets-incidents',
  'zendesk-ticket-triage': 'tickets-incidents',
  'salesforce-opportunity-to-microsoft-teams': 'sales-pipeline',
  'hubspot-deal-stage-to-microsoft-teams': 'sales-pipeline',
  'hubspot-form-submission-to-microsoft-teams': 'lead-management',
  'salesforce-closed-won-teams-deal-room': 'customer-support',
  'dynamics-365-opportunity-won-to-microsoft-teams': 'sales-pipeline',
  'sharepoint-document-approval-teams': 'data-management',
  'salesforce-order-to-sharepoint-list': 'data-management',
  'salesforce-weekly-pipeline-excel-report': 'sales-pipeline',
  'hubspot-meeting-follow-up-outlook': 'sales-pipeline',
  'salesforce-case-to-jira': 'tickets-incidents',
  'microsoft-365-employee-onboarding': 'data-management',
  'entra-id-offboarding-access-revocation': 'data-management',
  'entra-id-stale-guest-review': 'tickets-incidents',
  'quarterly-user-access-review': 'tickets-incidents',
  'soc2-evidence-collection': 'tickets-incidents',
  'salesforce-discount-approval-teams': 'sales-pipeline',
  'mcp-approval-gated-production-actions': 'project-management',
  'mcp-datadog-incident-context-brief': 'tickets-incidents',
  'zendesk-to-jira-bug-escalation': 'tickets-incidents',
  'tls-certificate-expiry-crypto-watch': 'tickets-incidents',
  'stripe-refund-approval-gate': 'customer-support',
  'intercom-conversation-triage': 'customer-support',
  'salesforce-crm-hygiene-dedupe-report': 'data-management',
  'weekly-executive-report-crm-slack': 'data-management',
  'customer-renewal-brief-salesforce-zendesk': 'sales-pipeline',
  'github-security-alerts-weekly-digest': 'tickets-incidents',
  'salesforce-lead-routing-slack': 'lead-management',
  'stripe-high-value-invoice-approval': 'data-management',
  'intercom-bug-escalation-to-linear': 'project-management',
  'shadow-ai-approved-tools-review': 'tickets-incidents',
  'mcp-notion-meeting-notes-to-crm': 'project-management',
  'hubspot-weekly-pipeline-excel-teams-report': 'sales-pipeline',
  'zendesk-escalation-to-microsoft-teams': 'customer-support',
  'outlook-salesforce-weekly-pipeline-digest': 'sales-pipeline',
  'outlook-phishing-report-triage-slack': 'tickets-incidents',
  'gmail-phishing-report-triage-slack': 'tickets-incidents',
  'github-secret-scanning-alert-jira-slack': 'tickets-incidents',
  'entra-id-mfa-fraud-login-alert-teams': 'tickets-incidents',
  'entra-id-dormant-admin-account-review': 'tickets-incidents',
  'entra-id-oauth-app-consent-audit': 'tickets-incidents',
  'github-critical-dependabot-to-jira': 'tickets-incidents',
  'vendor-breach-response-slack-jira': 'tickets-incidents',
  'iso-27001-evidence-collection': 'tickets-incidents',
  'hubspot-signup-abuse-alert-slack': 'tickets-incidents',
  'ai-agent-mcp-access-audit': 'tickets-incidents',
};

const CATEGORY_USE_CASE: Record<string, string> = {
  support: 'customer-support',
  sales: 'sales-pipeline',
  ops: 'data-management',
  mcp: 'project-management',
  'it-ops': 'data-management',
  security: 'tickets-incidents',
};

export function formatUseCase(id: string): string {
  return USE_CASES.find(u => u.id === id)?.label ?? id;
}

/** Logo files in `public/assets/apps`, keyed by integration or MCP server id. */
const APP_LOGOS: Record<string, string> = {
  slack: 'slack.svg',
  slack_bot: 'slack.svg',
  gmail: 'gmail.svg',
  'google-calendar': 'googlecalendar.svg',
  google_calendar: 'googlecalendar.svg',
  'google-drive': 'googledrive.svg',
  google_drive: 'googledrive.svg',
  'google-sheets': 'googlesheets.svg',
  google_sheets: 'googlesheets.svg',
  hubspot: 'hubspot.svg',
  salesforce: 'salesforce.svg',
  zendesk: 'zendesk.svg',
  freshdesk: 'freshdesk.png',
  github: 'github.svg',
  linear: 'linear.svg',
  stripe: 'stripe.svg',
  outlook: 'outlook.svg',
  onedrive: 'onedrive.svg',
  'microsoft-teams': 'microsoft-teams.svg',
  sharepoint: 'sharepoint.svg',
  'entra-id': 'entra-id.svg',
  excel: 'excel.svg',
  'dynamics-365': 'dynamics-365.svg',
  jira: 'jira.svg',
  datadog: 'datadog.svg',
  intercom: 'intercom.svg',
  notion: 'notion.svg',
};

/** Starting points that are not an app: drawn with an icon instead of a logo. */
export const SOURCE_ICONS: Record<string, string> = {
  web: 'globe',
  webhook: 'webhooks-logo',
  api: 'brackets-curly',
  paste: 'clipboard-text',
};

const SOURCE_LABELS: Record<string, string> = {
  web: 'Web',
  webhook: 'Webhook',
  api: 'API',
  paste: 'Pasted text',
};

export function appLogo(id: string): string | null {
  return APP_LOGOS[id] ? path(`/assets/apps/${APP_LOGOS[id]}`) : null;
}

export function appLabel(id: string): string {
  return SOURCE_LABELS[id] ?? formatIntegration(id);
}

/** Sample scenes. The names and numbers are examples, not data from a real account. */
const TEMPLATE_SCENES: Record<string, TemplateScene> = {
  'account-icp-scoring': {
    source: 'web',
    place: 'northwind.io',
    subject: '10 company URLs',
    meta: 'Series B · 180 employees · SaaS',
    chips: ['Firmographics', 'Hiring signals'],
    out: { label: 'ICP Score: 92 / 100', text: 'Strong fit · opening line drafted', chips: ['Tier 1', 'Ready'] },
  },
  'competitor-teardown': {
    source: 'web',
    place: 'rival.com/pricing',
    subject: 'Pricing & positioning',
    meta: 'Starter $29 · Pro $79 · Enterprise',
    chips: ['Tiers', 'Messaging'],
    out: { label: 'Battlecard ready', text: '3 pricing gaps & counter-angles', chips: ['Counter', 'Exported'] },
  },
  'competitor-watch': {
    source: 'google-calendar',
    place: 'Thu 2:00 pm',
    subject: 'Acme renewal call',
    meta: '3 external attendees · Rival mentioned',
    chips: ['Calendar', 'Pre-call'],
    out: { app: 'gmail', label: 'Weekly digest', text: 'Rival launched AI tier · 2 battlecards', chips: ['Inbox'] },
  },
  'crm-hygiene': {
    source: 'hubspot',
    place: 'Contacts & Deals',
    subject: '1,240 CRM records',
    meta: '38 duplicates · 112 unowned',
    chips: ['Contacts', 'Audit'],
    out: { app: 'hubspot', label: 'Cleanup plan', text: 'Merge 38 dupes · assign 112 owners', chips: ['Prioritized'] },
  },
  'daily-api-digest-slack': {
    source: 'api',
    place: 'GET /v1/orders',
    subject: '46 orders · 3 refunds',
    meta: '200 OK · JSON payload',
    chips: ['JSON', 'Daily 9am'],
    out: { app: 'slack', label: '#daily-digest', text: '46 orders, 3 refunds, revenue +8%', chips: ['Posted'] },
  },
  'freshdesk-ticket-summary': {
    source: 'freshdesk',
    place: 'Ticket #4821',
    subject: 'Cannot export CSV invoices',
    meta: 'Dana Whitfield · Billing',
    chips: ['Open', 'Urgent'],
    out: { app: 'freshdesk', label: 'Private note added', text: '3-bullet summary + repro steps', chips: ['Note'] },
  },
  'generic-webhook-relay': {
    source: 'webhook',
    place: 'POST /hooks/orders',
    subject: 'order.created event',
    meta: 'HMAC-SHA256 verified',
    chips: ['Signed', '200 OK'],
    out: { app: 'api', label: 'Downstream API', text: 'Reshaped JSON · retried on 5xx', chips: ['Delivered'] },
  },
  'github-issue-triage': {
    source: 'github',
    place: 'Issue #1482',
    subject: 'Crash uploading >2 GB files',
    meta: 'Opened by octo-dev',
    chips: ['New', 'Triage'],
    out: { app: 'github', label: 'Labels applied', text: 'Assigned team & repro checklist', chips: ['bug', 'uploads'] },
  },
  'help-centre-audit': {
    source: 'web',
    place: 'help.yourcompany.com',
    subject: '142 help articles',
    meta: 'Compared against support drivers',
    chips: ['Docs', 'Coverage'],
    out: { label: 'Audit report', text: 'Top 3 missing guides & stale pages', chips: ['3 gaps'] },
  },
  'inbound-lead-slack-alert': {
    source: 'webhook',
    place: 'Demo request form',
    subject: 'Priya Nair · Lumen Ops',
    meta: '250 seats · wants demo this week',
    chips: ['Inbound', '250 seats'],
    out: { app: 'slack', label: '#inbound-leads', text: 'Hot lead (94) · @ae-on-call pinged', chips: ['Hot lead'] },
  },
  'l1-ticket-triage': {
    source: 'zendesk',
    place: 'Unassigned queue',
    subject: '24 open L1 tickets',
    meta: 'Billing, SSO, password resets',
    chips: ['Queue', 'L1'],
    out: { app: 'zendesk', label: 'Triaged & routed', text: '14 auto-drafted · 4 escalated', chips: ['Routed'] },
  },
  'mcp-linear-weekly-digest': {
    source: 'linear',
    place: 'Last 7 days',
    subject: '23 issues updated',
    meta: '9 Done · 4 Blocked · 10 Active',
    chips: ['MCP', 'Cycle 14'],
    out: { app: 'slack', label: '#eng-weekly', text: 'Shipped highlights & 4 blockers', chips: ['Digest'] },
  },
  'mcp-slack-thread-to-linear': {
    source: 'slack',
    place: '#bugs thread',
    subject: 'Checkout fails on Safari',
    meta: '12 replies · screenshot attached',
    chips: ['Thread', '12 replies'],
    out: { app: 'linear', label: 'ENG-412 created', text: 'Title, repro steps & Slack link', chips: ['Bug', 'High'] },
  },
  'meeting-prep-brief': {
    source: 'google-calendar',
    place: 'Tomorrow · 10:30 am',
    subject: 'Intro with Brightwave',
    meta: '3 external meetings scheduled',
    chips: ['Calendar', '3 calls'],
    out: { label: 'Prep briefs ready', text: 'Company news, roles & talking points', chips: ['3 briefs'] },
  },
  'pqc-readiness-check': {
    source: 'paste',
    place: 'Your domains',
    subject: 'example.com, www, api and app',
    meta: 'TLS 1.3 handshake · X25519MLKEM768',
    chips: ['4 hosts', 'Vendors', 'GitHub'],
    out: { app: 'slack', label: 'Readiness report', text: 'Not ready · 90/100 · 1 gap with its fix', chips: ['Verdict', 'Fixes'] },
  },
  'renewal-radar': {
    source: 'google-calendar',
    place: 'Wed 11:00 am',
    subject: 'Acme Corp renewal',
    meta: '3 renewals in next 14 days',
    chips: ['Renewal', '14d'],
    out: { app: 'gmail', label: 'Renewal radar', text: 'Acme flagged at-risk + call brief', chips: ['At risk'] },
  },
  'salesforce-lead-enrichment': {
    source: 'salesforce',
    place: 'Lead · Jordan Blake',
    subject: 'VP Sales at Helix (helix.io)',
    meta: 'New lead · unenriched',
    chips: ['Lead', 'New'],
    out: { app: 'salesforce', label: 'Lead enriched', text: 'Company brief + Rating: Hot', chips: ['Hot', 'Enriched'] },
  },
  'support-reply-drafter': {
    source: 'paste',
    place: 'Customer message',
    subject: '“Charged twice this month”',
    meta: 'Matched against billing policy',
    chips: ['Refund', 'Policy'],
    out: { label: 'Reply drafted', text: 'Empathetic response + cited source', chips: ['Ready'] },
  },
  'win-loss-by-competitor': {
    source: 'hubspot',
    place: 'Closed Deals',
    subject: '186 deals analyzed',
    meta: 'Closed Won & Closed Lost',
    chips: ['Deals', 'Q3-Q4'],
    out: { label: 'Win/loss report', text: 'Win rate & revenue by competitor', chips: ['Report'] },
  },
  'website-outage-response': {
    source: 'webhook',
    place: 'POST /hooks/outage',
    subject: 'Checkout failing on the website',
    meta: 'Uptime monitor · health check failed',
    chips: ['Triggered', 'Checkout'],
    out: { app: 'slack', label: '#inc-20261209-website', text: 'SEV1 · status page updated · comms awaiting approval', chips: ['SEV1', 'Approval'] },
  },
  'zendesk-ticket-triage': {
    source: 'zendesk',
    place: 'Ticket #9042',
    subject: 'Refund missing after 10 days',
    meta: 'Maya Ortiz · VIP account',
    chips: ['New', 'Billing'],
    out: { app: 'zendesk', label: 'Internal note', text: 'Priority: High · tag: billing-refund', chips: ['High', 'Note'] },
  },
  'salesforce-opportunity-to-microsoft-teams': {
    source: 'salesforce',
    place: 'Opportunity created',
    subject: 'Acme Enterprise · $50,000',
    meta: 'US West · Owner Jane Doe',
    chips: ['New opp', 'Routed'],
    out: { app: 'microsoft-teams', label: '#sales-us-west', text: 'Adaptive Card with AI summary', chips: ['Posted'] },
  },
  'hubspot-deal-stage-to-microsoft-teams': {
    source: 'hubspot',
    place: 'Deal stage change',
    subject: 'Brightwave · Negotiation',
    meta: 'Stuck 18 days · $120k',
    chips: ['Stage', 'Stuck'],
    out: { app: 'microsoft-teams', label: '#pipeline', text: 'Card + next-step note', chips: ['Posted'] },
  },
  'hubspot-form-submission-to-microsoft-teams': {
    source: 'hubspot',
    place: 'Demo request form',
    subject: 'Priya Nair · Lumen Ops',
    meta: 'Duplicate check passed',
    chips: ['Form', 'Intent'],
    out: { app: 'microsoft-teams', label: '#inbound', text: 'Tagged demo_request · alert posted', chips: ['New'] },
  },
  'salesforce-closed-won-teams-deal-room': {
    source: 'salesforce',
    place: 'Closed Won',
    subject: 'Acme Corp · Enterprise',
    meta: 'Channel + handoff brief',
    chips: ['Won', 'Approval'],
    out: { app: 'microsoft-teams', label: 'deal-acme', text: 'CS invited after approval', chips: ['Room'] },
  },
  'dynamics-365-opportunity-won-to-microsoft-teams': {
    source: 'dynamics-365',
    place: 'Opportunity Won',
    subject: 'Northwind · $85,000',
    meta: 'Status filter in code',
    chips: ['Won', 'Dataverse'],
    out: { app: 'microsoft-teams', label: '#wins', text: 'Adaptive Card posted', chips: ['Logged'] },
  },
  'sharepoint-document-approval-teams': {
    source: 'sharepoint',
    place: 'Contracts library',
    subject: 'Acme-MSA-2026.pdf',
    meta: 'AI review summary drafted',
    chips: ['New file', 'Approval'],
    out: { app: 'microsoft-teams', label: '#legal-approvals', text: 'Approved · metadata updated', chips: ['Audit'] },
  },
  'salesforce-order-to-sharepoint-list': {
    source: 'salesforce',
    place: 'Order ORD-1001',
    subject: 'Acme renewal order',
    meta: 'Deterministic field map',
    chips: ['Order', 'List'],
    out: { app: 'sharepoint', label: 'Orders list', text: 'List item created with retry', chips: ['Written'] },
  },
  'salesforce-weekly-pipeline-excel-report': {
    source: 'salesforce',
    place: 'Open pipeline',
    subject: 'Weekly rollup',
    meta: 'Numbers in code · AI narrative',
    chips: ['Excel', 'Teams'],
    out: { app: 'excel', label: 'Pipeline.xlsx', text: 'Sheet updated · Teams digest posted', chips: ['Weekly'] },
  },
  'hubspot-meeting-follow-up-outlook': {
    source: 'hubspot',
    place: 'Meeting logged',
    subject: 'Intro with Brightwave',
    meta: 'Draft only · rep approves',
    chips: ['Meeting', 'Draft'],
    out: { app: 'outlook', label: 'Follow-up draft', text: 'Activity logged back to HubSpot', chips: ['Approved'] },
  },
  'salesforce-case-to-jira': {
    source: 'salesforce',
    place: 'Case 00012345',
    subject: 'API timeout on checkout',
    meta: 'AI: bug · no Jira duplicate',
    chips: ['Escalation', 'Case'],
    out: { app: 'jira', label: 'BUG-412', text: 'Created after approval', chips: ['Bug'] },
  },
  'microsoft-365-employee-onboarding': {
    source: 'entra-id',
    place: 'New hire',
    subject: 'Alex Rivera · RevOps',
    meta: 'Groups · OneDrive · SharePoint',
    chips: ['Provision', 'Licence'],
    out: { app: 'outlook', label: 'Welcome sent', text: 'Teams intro posted after IT approval', chips: ['Ready'] },
  },
  'entra-id-offboarding-access-revocation': {
    source: 'entra-id',
    place: 'Departure',
    subject: 'Sam Lee · Contractor',
    meta: 'Sign-in disabled · sessions revoked',
    chips: ['Offboard', 'Evidence'],
    out: { app: 'microsoft-teams', label: '#it-ops', text: 'Revocation log posted', chips: ['Closed'] },
  },
  'entra-id-stale-guest-review': {
    source: 'entra-id',
    place: 'Guest accounts',
    subject: '14 guests idle 90+ days',
    meta: 'Sponsor approval required',
    chips: ['Guests', 'Review'],
    out: { app: 'sharepoint', label: 'Audit list', text: '9 removed · 5 retained', chips: ['Audit'] },
  },
  'quarterly-user-access-review': {
    source: 'entra-id',
    place: 'Q4 access review',
    subject: 'Entra · Salesforce · HubSpot',
    meta: 'Manager attestation + sign-off',
    chips: ['UAR', 'Approval'],
    out: { label: 'Deprovision list', text: '12 revocations applied after sign-off', chips: ['Done'] },
  },
  'soc2-evidence-collection': {
    source: 'github',
    place: 'Control pack',
    subject: 'Access & change evidence',
    meta: 'Cloud API + GitHub + Slack',
    chips: ['SOC 2', 'Evidence'],
    out: { app: 'slack', label: '#compliance', text: 'Pack ready · AI control summaries', chips: ['Logged'] },
  },
  'salesforce-discount-approval-teams': {
    source: 'salesforce',
    place: 'Discount request',
    subject: 'Acme · 18% off list',
    meta: 'Tier 2 · named approver',
    chips: ['Threshold', 'Approval'],
    out: { app: 'salesforce', label: 'Opp updated', text: 'Approved in Teams · writeback done', chips: ['Approved'] },
  },
  'mcp-approval-gated-production-actions': {
    source: 'slack',
    place: '#prod-changes',
    subject: 'Rename Linear issue priority',
    meta: 'Human gate before MCP write',
    chips: ['MCP', 'Approval'],
    out: { app: 'linear', label: 'ENG-512', text: 'Updated after approval', chips: ['Allowed'] },
  },
  'mcp-datadog-incident-context-brief': {
    source: 'datadog',
    place: 'Monitor alert',
    subject: 'api-gateway p95 latency',
    meta: 'Context gathered · on-call gate',
    chips: ['Alert', 'Brief'],
    out: { app: 'slack', label: '#incidents', text: 'On-call paged after approval', chips: ['Paged'] },
  },
  'zendesk-to-jira-bug-escalation': {
    source: 'zendesk',
    place: 'Ticket #9042',
    subject: 'Checkout 500 on Safari',
    meta: 'AI: bug · Jira dedupe clear',
    chips: ['Escalate', 'Approval'],
    out: { app: 'jira', label: 'BUG-881', text: 'Linked note on Zendesk', chips: ['Created'] },
  },
  'tls-certificate-expiry-crypto-watch': {
    source: 'paste',
    place: 'Host list',
    subject: 'api.example.com · app.example.com',
    meta: 'Expiry + crypto inventory',
    chips: ['TLS', 'Pass/fail'],
    out: { app: 'slack', label: '#security', text: '2 certs expire in 21 days', chips: ['Watch'] },
  },
  'stripe-refund-approval-gate': {
    source: 'zendesk',
    place: 'Ticket #8841',
    subject: 'Cancel + refund annual plan',
    meta: 'Stripe charge · Salesforce case',
    chips: ['Approval', 'Audit'],
    out: { app: 'slack', label: '#finance-approvals', text: 'Refund $1,188 held for review', chips: ['Awaiting'] },
  },
  'intercom-conversation-triage': {
    source: 'intercom',
    place: 'Conversation #12044',
    subject: 'Billing charge looks wrong',
    meta: 'Urgency high · churn risk',
    chips: ['Redacted', 'Route'],
    out: { app: 'slack', label: '#support-priority', text: 'Billing · high urgency (PII redacted)', chips: ['Triaged'] },
  },
  'shadow-ai-approved-tools-review': {
    source: 'slack',
    place: '#it-requests',
    subject: 'Purchase: Claude Team seats',
    meta: 'Allowlist check · PII flag',
    chips: ['Governance', 'Approval'],
    out: { app: 'outlook', label: 'IT Security', text: 'Denied — unapproved shadow AI tool', chips: ['Logged'] },
  },
  'mcp-notion-meeting-notes-to-crm': {
    source: 'notion',
    place: 'QBR notes',
    subject: 'Acme renewal working session',
    meta: 'Actions · deal updates',
    chips: ['MCP', 'Approval'],
    out: { app: 'salesforce', label: 'Opportunity', text: '3 field updates held for approval', chips: ['Gated'] },
  },
  'salesforce-crm-hygiene-dedupe-report': {
    source: 'salesforce',
    place: 'Accounts · Leads',
    subject: 'Duplicate + stale scan',
    meta: 'Propose fixes before write',
    chips: ['Dedupe', 'Approval'],
    out: { app: 'slack', label: '#revops', text: '41 duplicates · 12 stale opps', chips: ['Review'] },
  },
  'hubspot-weekly-pipeline-excel-teams-report': {
    source: 'hubspot',
    place: 'Open deals',
    subject: 'Weekly pipeline snapshot',
    meta: 'Numbers in code · AI narrative',
    chips: ['Excel', 'Teams'],
    out: { app: 'microsoft-teams', label: 'RevOps', text: 'Weighted $780K · Excel refreshed', chips: ['Posted'] },
  },
  'outlook-phishing-report-triage-slack': {
    source: 'outlook',
    place: 'Phish report mailbox',
    subject: 'Payroll update · urgent wire',
    meta: 'Headers scored · AI verdict',
    chips: ['Phish', 'Approval'],
    out: { app: 'slack', label: '#security', text: 'Likely phishing · reply held', chips: ['Triaged'] },
  },
  'gmail-phishing-report-triage-slack': {
    source: 'gmail',
    place: 'report-phish@',
    subject: 'Shared doc needs review',
    meta: 'URL score · AI verdict',
    chips: ['Phish', 'Approval'],
    out: { app: 'slack', label: '#security', text: 'Suspicious · reporter reply gated', chips: ['Triaged'] },
  },
  'github-secret-scanning-alert-jira-slack': {
    source: 'github',
    place: 'Secret scanning',
    subject: '3 open alerts · acme/api',
    meta: 'Metadata only · no secret values',
    chips: ['Secrets', 'Approval'],
    out: { app: 'jira', label: 'SEC-214', text: 'Ticket after Slack approval', chips: ['Created'] },
  },
  'entra-id-mfa-fraud-login-alert-teams': {
    source: 'entra-id',
    place: 'MFA fraud reports',
    subject: '4 declined Authenticator prompts',
    meta: 'Graph audit · Teams card',
    chips: ['MFA', 'Alert'],
    out: { app: 'microsoft-teams', label: '#sec-ops', text: 'Brief posted · manager notify gated', chips: ['Review'] },
  },
  'entra-id-dormant-admin-account-review': {
    source: 'entra-id',
    place: 'Directory roles',
    subject: '6 admins idle 90+ days',
    meta: 'Role removal needs approval',
    chips: ['Admin', 'Review'],
    out: { app: 'sharepoint', label: 'Audit list', text: '4 roles removed · 2 retained', chips: ['Audit'] },
  },
  'entra-id-oauth-app-consent-audit': {
    source: 'entra-id',
    place: 'OAuth grants',
    subject: '12 high-risk scopes',
    meta: 'Consent risk scored in code',
    chips: ['OAuth', 'Approval'],
    out: { app: 'slack', label: '#it-security', text: '3 grants revoked after approval', chips: ['Revoked'] },
  },
  'github-critical-dependabot-to-jira': {
    source: 'github',
    place: 'Dependabot',
    subject: '2 critical · 5 high open',
    meta: 'Severity filter in code',
    chips: ['CVE', 'Approval'],
    out: { app: 'jira', label: 'VULN-88', text: 'Critical tickets after approval', chips: ['Filed'] },
  },
  'vendor-breach-response-slack-jira': {
    source: 'hubspot',
    place: 'Vendor registry',
    subject: 'Acme Payroll · reported breach',
    meta: 'AI brief · Slack first',
    chips: ['Vendor', 'Incident'],
    out: { app: 'jira', label: 'INC-301', text: 'Incident after approval', chips: ['Opened'] },
  },
  'iso-27001-evidence-collection': {
    source: 'github',
    place: 'Annex A pack',
    subject: 'A.8 · A.9 · A.12 controls',
    meta: 'GitHub + cloud evidence',
    chips: ['ISO', 'Evidence'],
    out: { app: 'slack', label: '#compliance', text: 'Pack ready · SharePoint optional', chips: ['Logged'] },
  },
  'hubspot-signup-abuse-alert-slack': {
    source: 'hubspot',
    place: 'Form submit',
    subject: 'Disposable email · gibberish name',
    meta: 'Abuse score in code',
    chips: ['Bot', 'Alert'],
    out: { app: 'slack', label: '#growth-risk', text: 'High abuse · CRM write gated', chips: ['Flagged'] },
  },
  'ai-agent-mcp-access-audit': {
    source: 'slack',
    place: 'MCP inventory',
    subject: '8 agents · 3 unapproved',
    meta: 'Allowlist · write-scope flags',
    chips: ['MCP', 'Audit'],
    out: { app: 'outlook', label: 'Security', text: 'Remediation notes after approval', chips: ['Logged'] },
  },
};

function fallbackScene(entry: CatalogItem): TemplateScene {
  const apps = [...entry.integrations, ...entry.mcpServers];
  return {
    source: apps[0] ?? 'web',
    place: entry.trigger,
    subject: entry.title,
    meta: `${entry.steps} ${entry.steps === 1 ? 'step' : 'steps'}`,
    out: { app: apps[1], label: 'Ballet runs it', text: entry.summary },
  };
}

export function formatPersona(persona: string): string {
  return PERSONA_LABELS[persona] ?? persona;
}

export function formatIntegration(id: string): string {
  return (
    INTEGRATION_LABELS[id] ??
    id
      .split('-')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  );
}

/** Map integration IDs to clean URL slugs */
const INTEGRATION_URL_SLUGS: Record<string, string> = {
  slack_bot: 'slack',
  google_sheets: 'google-sheets',
  google_drive: 'google-drive',
  google_calendar: 'google-calendar',
};

export function integrationSlug(id: string): string {
  return INTEGRATION_URL_SLUGS[id] ?? id;
}

/** Canonical ordering for app pairs (CRM/source first, then destination) */
const INTEGRATION_PRIORITY: Record<string, number> = {
  salesforce: 10,
  hubspot: 20,
  'dynamics-365': 25,
  outlook: 30,
  onedrive: 40,
  'entra-id': 45,
  sharepoint: 48,
  stripe: 50,
  zendesk: 60,
  freshdesk: 70,
  intercom: 75,
  github: 80,
  notion: 85,
  linear: 88,
  'google-calendar': 90,
  gmail: 100,
  'google-sheets': 110,
  excel: 120,
  jira: 150,
  datadog: 160,
  'microsoft-teams': 190,
  slack: 200,
};

function getIntegrationPriority(slug: string): number {
  return INTEGRATION_PRIORITY[slug] ?? 1000;
}

/** Order two integration slugs canonically for app-pair URLs */
export function orderPair(slugA: string, slugB: string): [string, string] {
  const priorityA = getIntegrationPriority(slugA);
  const priorityB = getIntegrationPriority(slugB);
  return priorityA <= priorityB ? [slugA, slugB] : [slugB, slugA];
}

/**
 * App pairs that should publish a hub even with a single template (Wave 2/3 SEO plan).
 * Values are unordered slug pairs; orderPair() canonicalizes them for URLs.
 */
const PLANNED_APP_PAIRS: Array<[string, string]> = [
  ['salesforce', 'microsoft-teams'],
  ['hubspot', 'microsoft-teams'],
  ['sharepoint', 'microsoft-teams'],
  ['entra-id', 'microsoft-teams'],
  ['salesforce', 'sharepoint'],
  ['dynamics-365', 'microsoft-teams'],
  ['salesforce', 'jira'],
  ['hubspot', 'outlook'],
  ['salesforce', 'excel'],
  ['zendesk', 'jira'],
  // Wave 4 SEO pairs — publish at ≥1 template
  ['intercom', 'slack'],
  ['salesforce', 'zendesk'],
  ['salesforce', 'stripe'],
  ['zendesk', 'stripe'],
  ['hubspot', 'excel'],
  ['zendesk', 'microsoft-teams'],
  ['outlook', 'salesforce'],
  ['intercom', 'linear'],
  ['notion', 'salesforce'],
  ['notion', 'linear'],
  // Wave 5 security SEO pairs
  ['outlook', 'slack'],
  ['gmail', 'slack'],
  ['github', 'jira'],
  ['github', 'slack'],
  ['entra-id', 'slack'],
  ['entra-id', 'sharepoint'],
  ['hubspot', 'jira'],
  ['hubspot', 'slack'],
  ['outlook', 'entra-id'],
];

/**
 * Live integration hubs: every integration that appears on at least one
 * template. Same source of truth as `/integrations/[integration].astro`.
 */
export function getIntegrationHubs(): Array<{ slug: string; count: number }> {
  const templates = getAllTemplates();
  const counts = new Map<string, number>();
  for (const t of templates) {
    const seen = new Set<string>();
    for (const id of t.integrations) {
      const slug = integrationSlug(id);
      if (seen.has(slug)) continue;
      seen.add(slug);
      counts.set(slug, (counts.get(slug) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .filter(([, count]) => count >= 1)
    .map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
}

/** Get all generated app-pair paths with 2+ templates (or planned pairs with 1+), in canonical order */
export function getAppPairs(): Array<{ source: string; target: string; count: number }> {
  const templates = getAllTemplates();
  const pairCounts = new Map<string, number>();

  templates.forEach(t => {
    const slugs = t.integrations.map(integrationSlug);
    for (let i = 0; i < slugs.length; i++) {
      for (let j = i + 1; j < slugs.length; j++) {
        const [source, target] = orderPair(slugs[i]!, slugs[j]!);
        const key = `${source}:${target}`;
        pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
      }
    }
  });

  for (const [a, b] of PLANNED_APP_PAIRS) {
    const [source, target] = orderPair(a, b);
    const key = `${source}:${target}`;
    if (!pairCounts.has(key)) pairCounts.set(key, 0);
  }

  return Array.from(pairCounts.entries())
    .filter(([key, count]) => {
      if (count >= 2) return true;
      if (count < 1) return false;
      const [source, target] = key.split(':') as [string, string];
      return PLANNED_APP_PAIRS.some(([a, b]) => {
        const [pa, pb] = orderPair(a, b);
        return pa === source && pb === target;
      });
    })
    .map(([key, count]) => {
      const [source, target] = key.split(':');
      return { source: source!, target: target!, count };
    });
}

/**
 * Live category (use-case) pages that the catalog filters by. Same ids as
 * `USE_CASES` / `/?category=` / `/categories/<id>/`.
 */
export function getCategoryPages(): Array<{ id: string; label: string; count: number }> {
  const templates = getAllTemplates();
  return USE_CASES.map(u => ({
    id: u.id,
    label: u.label,
    count: templates.filter(t => t.useCase === u.id).length,
  })).filter(u => u.count > 0);
}

/** Speakable count for copy: "one" when singular, otherwise the numeral. */
export function countWord(n: number): string {
  return n === 1 ? 'one' : String(n);
}

export function pluralize(n: number, singular: string, plural = `${singular}s`): string {
  return n === 1 ? singular : plural;
}

/** e.g. formatCountPhrase(1, 'OneDrive automation template') → 'one OneDrive automation template' */
export function formatCountPhrase(
  n: number,
  singularNoun: string,
  pluralNoun = `${singularNoun}s`,
): string {
  return `${countWord(n)} ${n === 1 ? singularNoun : pluralNoun}`;
}

/**
 * Extra cards for thin hubs/app-pairs/categories so the page shows at least
 * `minTotal` relevant automations. Prefers app-pair partners, shared use
 * cases, then shared integrations, then fills from the catalog.
 */
export function getRelatedAutomations(
  primary: TemplateDetail[],
  opts: {
    minTotal?: number;
    preferIntegration?: string;
    preferUseCases?: string[];
  } = {},
): TemplateDetail[] {
  const minTotal = opts.minTotal ?? 3;
  const need = Math.max(0, minTotal - primary.length);
  if (need === 0) return [];

  const primaryIds = new Set(primary.map(t => t.id));
  const all = getAllTemplates().filter(t => !primaryIds.has(t.id));
  if (!all.length) return [];

  const partnerSlugs = new Set<string>();
  if (opts.preferIntegration) {
    for (const p of getAppPairs()) {
      if (p.source === opts.preferIntegration) partnerSlugs.add(p.target);
      if (p.target === opts.preferIntegration) partnerSlugs.add(p.source);
    }
  }

  const useCases = new Set(
    (opts.preferUseCases ?? primary.map(t => t.useCase)).filter(Boolean),
  );
  const primaryIntegrations = new Set(
    primary.flatMap(t => t.integrations.map(integrationSlug)),
  );

  const scored = all.map(t => {
    let score = 0;
    const slugs = t.integrations.map(integrationSlug);
    if (slugs.some(s => partnerSlugs.has(s))) score += 4;
    if (useCases.has(t.useCase)) score += 3;
    if (slugs.some(s => primaryIntegrations.has(s))) score += 2;
    if (t.related?.some(id => primaryIds.has(id))) score += 1;
    return { t, score };
  });

  scored.sort(
    (a, b) => b.score - a.score || a.t.title.localeCompare(b.t.title),
  );

  const picked: TemplateDetail[] = [];
  for (const { t, score } of scored) {
    if (picked.length >= need) break;
    if (score > 0) picked.push(t);
  }
  for (const { t } of scored) {
    if (picked.length >= need) break;
    if (!picked.some(p => p.id === t.id)) picked.push(t);
  }
  return picked;
}

/** Append Ballet templates UTM tags for app.ballet.dev deep links. */
export function withTemplateUtm(url: string, campaign: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'app.ballet.dev') return url;
    parsed.searchParams.set('utm_source', 'ballet.dev');
    parsed.searchParams.set('utm_medium', 'templates');
    parsed.searchParams.set('utm_campaign', campaign);
    // Keep path separators readable in query values (repo/path), matching
    // the previous import URL style that the app already accepts.
    return parsed.toString().replace(/%2F/g, '/');
  } catch {
    return url;
  }
}

function formatModelLabel(modelId: string): string {
  const bare = modelId.includes('/') ? modelId.split('/').pop()! : modelId;
  const known: Record<string, string> = {
    default: 'Claude Sonnet 5.5',
    'claude-sonnet-5.5': 'Claude Sonnet 5.5',
    'claude-sonnet-4.5': 'Claude Sonnet 4.5',
    'claude-opus-4.5': 'Claude Opus 4.5',
    'claude-haiku-4.5': 'Claude Haiku 4.5',
    'gpt-5': 'GPT-5',
    'gpt-5-mini': 'GPT-5 mini',
  };
  return (
    known[bare] ??
    bare
      .split('-')
      .map(w => (w ? w[0]!.toUpperCase() + w.slice(1) : w))
      .join(' ')
  );
}

function providerFromModel(modelId: string | undefined, label: string | null): string | null {
  if (!label) return null;
  if (modelId && modelId.includes('/')) {
    const prefix = modelId.split('/')[0]!.toLowerCase();
    if (prefix === 'anthropic' || prefix === 'openai' || prefix === 'google') return prefix;
  }
  if (/^claude/i.test(label)) return 'anthropic';
  if (/^gpt|^o[134]/i.test(label)) return 'openai';
  if (/^gemini/i.test(label)) return 'google';
  return null;
}

function buildImportUrl(site: SiteConfig, templateId: string): string {
  const q = new URLSearchParams({
    repo: `${site.org}/${site.hubRepo}`,
    path: `templates/${templateId}`,
    ref: site.branch,
  });
  return withTemplateUtm(
    `${site.appUrl}/import?${q.toString().replace(/%2F/g, '/')}`,
    templateId,
  );
}

function buildRemixUrl(site: SiteConfig, slug: string): string {
  return withTemplateUtm(
    `${site.appUrl}/signup?remix=${encodeURIComponent(slug)}`,
    slug,
  );
}

function extractStepCalls(step: Record<string, unknown>, code: string): StepCall[] {
  const calls: StepCall[] = [];
  const seen = new Set<string>();
  const push = (call: StepCall) => {
    const key = `${call.kind}:${call.title}`;
    if (!seen.has(key)) {
      seen.add(key);
      calls.push(call);
    }
  };

  if (step.type === 'http') {
    const method = String(step.method ?? 'GET').toUpperCase();
    const url = String(step.url ?? '');
    let host = url;
    try {
      if (!url.startsWith('{{')) host = new URL(url).hostname;
    } catch {
      host = url;
    }
    push({ kind: 'http', title: `${method} ${host}` });
  }

  for (const m of code.matchAll(/metaphor\.agent\(\s*['"]([^'"]+)['"]/g)) {
    push({ kind: 'agents', title: m[1]! });
  }
  for (const m of code.matchAll(/metaphor\.integration\(\s*['"]([^'"]+)['"]\s*(?:,\s*['"]([^'"]+)['"])?/g)) {
    const label = m[2] ? `${formatIntegration(m[1]!)} · ${m[2]}` : formatIntegration(m[1]!);
    push({ kind: 'integration', title: label });
  }
  for (const m of code.matchAll(/metaphor\.mcp\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]/g)) {
    push({ kind: 'mcp', title: `${m[1]}/${m[2]}` });
  }
  for (const m of code.matchAll(/metaphor\.tool\(\s*['"]([^'"]+)['"]/g)) {
    push({ kind: 'tool', title: m[1]! });
  }
  for (const m of code.matchAll(/metaphor\.secret\(\s*['"]([A-Za-z0-9_]+)['"]/g)) {
    push({ kind: 'secret', title: m[1]! });
  }

  return calls;
}

function detectFanout(code: string): 'parallel' | 'map' | null {
  if (/Promise\.all|metaphor\.parallel/.test(code)) return 'parallel';
  if (/\.map\s*\(|for\s*\(/.test(code)) return 'map';
  return null;
}

function inferTriggerKind(
  triggerType: string | undefined,
  triggerText: string,
): 'manual' | 'webhook' | 'schedule' | 'event' {
  const t = (triggerType ?? triggerText).toLowerCase();
  if (t.includes('webhook')) return 'webhook';
  if (t.includes('schedule') || t.includes('cron')) return 'schedule';
  if (t.includes('event')) return 'event';
  return 'manual';
}

let cachedTemplates: TemplateDetail[] | null = null;

export function getAllTemplates(): TemplateDetail[] {
  if (cachedTemplates) return cachedTemplates;

  const site = readJson<SiteConfig>(join(REPO_ROOT, 'site.config.json'), {
    appUrl: 'https://app.ballet.dev',
    org: 'brainfish-ai',
    hubRepo: 'ballet-templates',
    branch: 'main',
    importMode: 'import',
  });
  const shares = readJson<Record<string, string>>(join(REPO_ROOT, 'shares.json'), {});
  const catalog = readJson<{ templates: CatalogItem[] }>(join(REPO_ROOT, 'catalog.json'), {
    templates: [],
  });

  cachedTemplates = catalog.templates.map(entry => {
    const folder = join(REPO_ROOT, entry.path);
    const meta = readJson<
      {
        setup?: string[];
        notes?: string[];
        secrets?: SecretSpec[];
        mcpServers?: McpServerSpec[];
      } & Pick<
        CatalogItem,
        | 'primaryKeyword'
        | 'seoTitle'
        | 'metaDescription'
        | 'answer'
        | 'faq'
        | 'sampleOutput'
        | 'setupMinutes'
        | 'whatYouNeed'
        | 'failureHandling'
        | 'nativeVsTemplate'
        | 'related'
        | 'lastValidated'
      >
    >(join(folder, 'template.json'), {});
    // The SEO and answer-engine fields live in template.json. catalog.json only
    // carries the import metadata, so read them here instead of from `entry`.
    const content = {
      primaryKeyword: meta.primaryKeyword ?? entry.primaryKeyword,
      seoTitle: meta.seoTitle ?? entry.seoTitle,
      metaDescription: meta.metaDescription ?? entry.metaDescription,
      answer: meta.answer ?? entry.answer,
      faq: meta.faq ?? entry.faq,
      sampleOutput: meta.sampleOutput ?? entry.sampleOutput,
      setupMinutes: meta.setupMinutes ?? entry.setupMinutes,
      whatYouNeed: meta.whatYouNeed ?? entry.whatYouNeed,
      failureHandling: meta.failureHandling ?? entry.failureHandling,
      nativeVsTemplate: meta.nativeVsTemplate ?? entry.nativeVsTemplate,
      related: meta.related ?? entry.related,
      lastValidated: meta.lastValidated ?? entry.lastValidated,
    };

    const yamlPath = join(folder, 'playbook.yaml');
    const playbookYaml = existsSync(yamlPath) ? readFileSync(yamlPath, 'utf8') : '';
    const doc = playbookYaml
      ? (parseYaml(playbookYaml) as {
          spec?: {
            trigger?: { type?: string };
            steps?: Array<Record<string, unknown>>;
          };
        })
      : {};

    const agentSpecs: AgentSpec[] = [];
    const agentsDir = join(folder, 'agents');
    if (existsSync(agentsDir)) {
      for (const file of readdirSync(agentsDir).sort()) {
        if (!file.endsWith('.json')) continue;
        const spec = readJson<AgentSpec | null>(join(agentsDir, file), null);
        if (spec) agentSpecs.push(spec);
      }
    }

    const rawSteps = Array.isArray(doc?.spec?.steps) ? doc.spec!.steps! : [];
    const workflowSteps: WorkflowStep[] = rawSteps.map(step => {
      const codeFile = typeof step.codeFile === 'string' ? step.codeFile : undefined;
      const codePath = codeFile ? join(folder, codeFile) : undefined;
      const code = codePath && existsSync(codePath) ? readFileSync(codePath, 'utf8') : '';
      return {
        id: String(step.id ?? 'step'),
        type: step.type === 'http' ? 'http' : 'code',
        language: typeof step.language === 'string' ? step.language : undefined,
        codeFile,
        code: code || undefined,
        method: typeof step.method === 'string' ? step.method : undefined,
        url: typeof step.url === 'string' ? step.url : undefined,
        description: String(step.description ?? ''),
        friendlyMessage: typeof step.friendlyMessage === 'string' ? step.friendlyMessage : undefined,
        fanout: detectFanout(code),
        calls: extractStepCalls(step, code),
      };
    });

    const slug = shares[entry.id];
    const remix = slug ? buildRemixUrl(site, slug) : null;
    const imp = buildImportUrl(site, entry.id);
    const useRemix = site.importMode === 'remix' && remix !== null;

    const useCase = TEMPLATE_USE_CASE[entry.id] ?? CATEGORY_USE_CASE[entry.category] ?? 'data-management';
    const agentModel = agentSpecs.find(a => a.model)?.model;
    const modelLabel = !agentSpecs.length
      ? null
      : !agentModel || agentModel.model === 'default'
        ? 'Claude Sonnet 5.5'
        : formatModelLabel(agentModel.model);
    const modelProvider = providerFromModel(agentModel?.model, modelLabel);

    return {
      ...entry,
      ...content,
      useCase,
      useCaseLabel: formatUseCase(useCase),
      scene: TEMPLATE_SCENES[entry.id] ?? fallbackScene(entry),
      modelLabel,
      modelProvider,
      setup: Array.isArray(meta.setup) ? meta.setup : [],
      notes: Array.isArray(meta.notes) ? meta.notes : [],
      secretSpecs: Array.isArray(meta.secrets) ? meta.secrets : [],
      mcpServerSpecs: Array.isArray(meta.mcpServers) ? meta.mcpServers : [],
      agentSpecs,
      workflowSteps,
      triggerKind: inferTriggerKind(doc?.spec?.trigger?.type, entry.trigger),
      playbookYaml,
      importUrl: imp,
      remixUrl: remix,
      primaryCtaUrl: useRemix ? remix! : imp,
      primaryCtaLabel: useRemix ? 'Remix in Ballet' : 'Import to Ballet',
      githubUrl: `https://github.com/${site.org}/${site.hubRepo}/tree/${site.branch}/${entry.path}`,
      usesLlm: !entry.tags.includes('no-llm') && (entry.agents.length > 0 || entry.tags.includes('llm')),
    };
  });

  return cachedTemplates;
}

export function getTemplateById(id: string): TemplateDetail | undefined {
  return getAllTemplates().find(t => t.id === id);
}

export function getCatalogFacets(templates: TemplateDetail[]) {
  const categories = Array.from(new Set(templates.map(t => t.category)));
  const personas = Array.from(new Set(templates.map(t => t.persona).filter(Boolean))) as string[];
  const integrations = Array.from(
    new Set(templates.flatMap(t => [...t.integrations, ...t.mcpServers])),
  ).sort();
  const difficulties = ['beginner', 'intermediate', 'advanced'].filter(d =>
    templates.some(t => t.difficulty === d),
  );
  return { categories, personas, integrations, difficulties };
}

/**
 * The automation on ballet.dev that covers the same workflow in more depth.
 * Links the template page back to the marketing site (and the automation page
 * links here with "Import the template").
 */
const PLAYBOOK_LINKS: Record<string, { slug: string; name: string }> = {
  'account-icp-scoring': { slug: 'account-list-research-icp-scoring', name: 'Account List Research & ICP Scoring' },
  'closed-won-cs-handoff': { slug: 'sales-to-service-handoff', name: 'Sales-to-Service Handoff' },
  'competitor-teardown': { slug: 'competitor-pricing-positioning', name: 'Competitor Pricing & Positioning Teardown' },
  'competitor-watch': { slug: 'competitor-watch-meeting-prep', name: 'Competitor Watch & Meeting Prep' },
  'crm-hygiene': { slug: 'crm-hygiene', name: 'CRM Hygiene & Continuous Cleanup' },
  'help-centre-audit': { slug: 'contact-driver-help-center-audit', name: 'Contact Driver & Help Center Audit' },
  'l1-ticket-triage': { slug: 'support-triage-draft-reply', name: 'L1 Support Triage & Draft Reply' },
  'meeting-prep-brief': { slug: 'automated-meeting-prep-brief', name: 'Automated Meeting Prep Brief' },
  'renewal-radar': { slug: 'renewal-radar', name: 'Renewal Radar' },
  'salesforce-lead-enrichment': { slug: 'lead-enrichment', name: 'Lead Enrichment' },
  'weekly-pipeline-report': { slug: 'weekly-reports', name: 'Weekly Reports' },
  'win-loss-by-competitor': { slug: 'win-loss-safe-crm-writeback', name: 'Win/Loss Analysis & Safe CRM Write-Back' },
};

export function getPlaybookLink(templateId: string): { url: string; name: string } | null {
  const link = PLAYBOOK_LINKS[templateId];
  return link ? { url: `https://ballet.dev/automations/${link.slug}/`, name: link.name } : null;
}
