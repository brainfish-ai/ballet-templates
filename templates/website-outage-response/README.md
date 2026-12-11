# Website and app outage response

When a monitor says your site or app is down, confirm it, rate severity, open a Slack incident channel, update the status page, tag tickets and draft customer comms for a person to approve.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/website-outage-response&ref=main)

| | |
|---|---|
| Category | Ops |
| Difficulty | advanced |
| Trigger | Webhook from your monitoring tool (Datadog, PagerDuty, uptime monitor) |
| Steps | 12 |

## What it does

1. **normalise_alert** (code): Turn the monitor alert into one incident record and load the settings you edit at the top of this step.
2. **check_site** (http): Re-check your health URL. A timeout or error response counts as down.
3. **confirm_outage** (code): Decide if this is a real outage. Resolved alerts and passing health checks stop here.
4. **assess_severity** (code): An agent rates severity and what is affected. Fixed rules set a floor, so checkout, payments and login problems are always SEV1.
5. **open_incident_channel** (code): Create the Slack incident channel, set its topic, invite on-call and post the summary. SEV3 only posts to your alerts channel.
6. **post_status_page** (http): Create a status page incident with your pre-written "investigating" wording. Subscribers are not emailed.
7. **deflect_tickets** (code): Find recent Zendesk tickets about the outage, tag them and add your known-outage reply (public only if you turn that on).
8. **draft_comms** (code): An agent drafts the customer email, status page update and social post from confirmed facts only, and posts the drafts to the incident channel.
9. **approve_comms** (code): Pause until a person approves, edits or rejects the drafts. Nothing is sent before this.
10. **send_approved_comms** (code): Email the approved message to your notify list and share the approved social post in Slack for a person to publish.
11. **update_status_page** (http): Add the approved wording as an update on the status page incident.
12. **record_timeline** (code): Build the incident timeline from what this run actually did, post it to Slack and append it to a Google Sheet if you set one.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `STATUSPAGE_API_KEY` | Atlassian Statuspage API key. Only needed if you set a status page ID in the settings. |

Integrations: `slack_bot`, `zendesk`, `gmail`, `google_sheets`

Agents (created for you on import; edit them in Studio):

- `outage-comms-writer`: Drafts a customer email, status page update and social post for an outage. A person approves them before anything is sent.
- `outage-severity-assessor`: Reads an outage alert and rates its severity and what customers can no longer do.

## Setup

1. Connect the Slack Bot, Zendesk and Gmail integrations in Ballet once. Connect Google Sheets too if you want the timeline in a sheet.
2. Open steps/normalise_alert.ts and edit the settings at the top: your alerts channel, on-call Slack user IDs, health URL, ticket keywords, known-outage reply, status page details and notify emails.
3. If you use Atlassian Statuspage, add the STATUSPAGE_API_KEY secret and set status_page_id. Leave status_page_id blank to skip the status page steps.
4. Invite the Slack bot to your alerts channel.
5. Publish the automation and copy the webhook URL from Studio.
6. In Datadog, PagerDuty or your uptime monitor, add a webhook to that URL. Send service, title, status, message and url if you can.
7. Test with a fake alert, check the Slack channel and tickets, approve or reject the drafts in the run, then turn the real alert on.

## Simplifications

- The automation starts an incident and handles the first hours. Resolved alerts are logged and ignored, so close the status page incident yourself.
- The health check is an HTTP call: a timeout or error response counts as down, and a passing response needs a body. Leave check_url blank to trust the alert.
- The social post is drafted and shared in Slack for a person to publish. It is never posted automatically.
- Ticket tagging looks at the 100 most recent Zendesk tickets, so very busy desks may want a Zendesk trigger of their own.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template website-outage-response is MIT licensed.
