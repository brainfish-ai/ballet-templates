// Edit CONFIG for your company, then publish. Everything the rest of the playbook needs lives here.
const CONFIG = {
  company_name: 'Your company',
  // Where SEV3 alerts and duplicate alerts are posted (channel name or ID).
  alerts_channel: '#ops-alerts',
  // Slack user IDs to invite to every new incident channel, for example ['U012ABCDE'].
  oncall_slack_user_ids: [] as string[],
  // A page or health endpoint that should return 200 when the site is up. Leave blank to trust the alert.
  check_url: 'https://www.example.com/health',
  // Words that suggest a ticket is about the outage.
  ticket_keywords: ['down', 'outage', 'offline', 'not loading', 'error', "can't log in", 'checkout', 'order', 'app'],
  ticket_lookback_minutes: 120,
  max_tickets: 50,
  // false: tickets get a tag and an internal note. true: they also get the public reply below.
  auto_reply_tickets: false,
  // Pre-approved wording. Keep it short, factual and free of promises.
  known_outage_reply:
    'Thanks for getting in touch. We know about a problem affecting our website and app and our team is working on it. Please check our status page for updates. You do not need to reply to this message.',
  status_page_url: 'https://status.example.com',
  // Atlassian Statuspage page ID. Leave blank to skip both status page steps.
  status_page_id: '',
  initial_status_title: 'Problems with our website and app',
  initial_status_message:
    'We are investigating a problem affecting our website and app. We will share an update as soon as we know more.',
  // Who receives the approved customer email (bare addresses). Leave empty to skip email.
  customer_notify_emails: [] as string[],
  // Google Sheet ID for the audit timeline. Leave blank to keep the timeline in Slack and run history only.
  timeline_sheet_id: '',
};

const raw: any = (input_data as any).event ?? input_data;
const body: any = Array.isArray(raw) ? raw[0] ?? {} : raw ?? {};
const pd: any = body.event?.data ?? {};

// Works with a plain { service, title, status, url, message } body, PagerDuty v3 webhooks,
// Datadog custom payloads and most uptime monitors. Anything missing falls back to a safe default.
const service = String(
  body.service ?? pd.service?.summary ?? body.monitor_name ?? body.monitor?.name ?? body.check?.name ?? body.name ?? 'website',
).trim();
const title = String(body.title ?? pd.title ?? body.alert_title ?? body.event_title ?? `${service} may be down`).trim();
const message = String(body.message ?? body.body ?? body.text ?? pd.description ?? '').slice(0, 1500);
const link = String(body.url ?? body.link ?? body.event_url ?? pd.html_url ?? '');
const source = String(body.source ?? (body.event?.event_type ? 'pagerduty' : body.alert_transition ? 'datadog' : 'webhook'));
const statusText = String(body.status ?? body.alert_transition ?? body.event?.event_type ?? '').toLowerCase();
const resolved = /^(resolved|recovered|ok|up|normal|success)$/.test(statusText) || statusText.includes('resolved');

const now = new Date();
const stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 13); // YYYYMMDDTHH
const slug = service.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'website';
const incident = {
  id: `INC-${stamp}-${slug}`,
  service,
  title,
  message,
  link,
  source,
  resolved,
  started_at: now.toISOString(),
  channel_name: `inc-${stamp.slice(0, 8)}-${slug}`.slice(0, 80),
};

const result = { at: now.toISOString(), incident, config: CONFIG };
