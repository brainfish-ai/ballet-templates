const { incident, config, confirm, severity, channel, status_page, tickets, approval, comms } = input_data as {
  incident: { id: string; service: string; title: string; source: string; started_at: string };
  config: { timeline_sheet_id: string; alerts_channel: string };
  confirm?: { at: string; confirmed: boolean; reason: string };
  severity?: { at: string; severity: string };
  channel?: { at: string; channel_id: string; created?: boolean; duplicate?: boolean; sev3?: boolean };
  status_page?: { id?: string };
  tickets?: { at: string; tagged: number; public_replies: number };
  approval?: { at: string; approved: boolean; notes?: string };
  comms?: { at: string; emails_sent: number };
};

// Every step stamps its own output, so the timeline is built from what actually happened in this run.
// Template literals that never resolved (a skipped step) arrive as strings and are ignored.
const ok = <T>(v: T | string | undefined): T | undefined => (v && typeof v === 'object' ? (v as T) : undefined);
const c = ok(confirm);
const s = ok(severity);
const ch = ok(channel);
const sp = ok(status_page);
const tk = ok(tickets);
const ap = ok(approval);
const cm = ok(comms);

const events: Array<{ at: string; step: string; what: string }> = [
  { at: incident.started_at, step: 'alert', what: `${incident.source} alert: ${incident.title}` },
];
if (c) events.push({ at: c.at, step: 'confirm_outage', what: `${c.confirmed ? 'Confirmed' : 'Not actioned'}: ${c.reason}` });
if (s) events.push({ at: s.at, step: 'assess_severity', what: `Severity ${s.severity}` });
if (ch) {
  const what = ch.duplicate ? 'Duplicate alert, existing channel reused' : ch.sev3 ? 'Posted to the alerts channel' : 'Incident channel opened';
  events.push({ at: ch.at, step: 'open_incident_channel', what });
}
if (sp?.id) events.push({ at: incident.started_at, step: 'post_status_page', what: `Status page incident ${sp.id} created` });
if (tk) events.push({ at: tk.at, step: 'deflect_tickets', what: `${tk.tagged} tickets tagged, ${tk.public_replies} public replies` });
if (ap) events.push({ at: ap.at, step: 'approve_comms', what: ap.approved ? 'A person approved the comms' : `Comms rejected${ap.notes ? `: ${ap.notes}` : ''}` });
if (cm) events.push({ at: cm.at, step: 'send_approved_comms', what: `${cm.emails_sent} approved emails sent` });

const timelineText = events.map(e => `${e.at}  ${e.step}: ${e.what}`).join('\n');
const target = ch?.created ? ch.channel_id : config.alerts_channel;

// Alerts that were not actioned (resolved or flapping) never opened a channel, so they only go to the sheet.
if (ch) {
  await metaphor.integration('slack_bot', 'messages.send', {
    channel: target,
    text: `*Timeline for ${incident.id}*\n${timelineText}`,
  });
}

let sheet_rows = 0;
if (config.timeline_sheet_id) {
  const rows = events.map(e => [incident.id, incident.service, e.at, e.step, e.what]);
  const appended = await metaphor.integration('google_sheets', 'values.append', {
    spreadsheetId: config.timeline_sheet_id,
    range: 'Sheet1!A:E',
    values: rows,
    valueInputOption: 'USER_ENTERED',
  });
  if (!appended.ok) {
    throw new Error(`Failed to append the timeline to Google Sheets: ${appended.error?.message ?? JSON.stringify(appended.error)}`);
  }
  sheet_rows = rows.length;
}

const result = { incident_id: incident.id, events, sheet_rows, posted_to: target };
