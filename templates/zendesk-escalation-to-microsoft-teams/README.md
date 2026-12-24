# Zendesk escalation to Microsoft Teams

Escalate a Zendesk ticket or urgent ticket list to Microsoft Teams after redacting customer PII and computing SLA timers in code.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/zendesk-escalation-to-microsoft-teams&ref=main)

| | |
|---|---|
| Category | Support |
| Difficulty | intermediate |
| Trigger | Manual run with ticket_id, or list urgent tickets |
| Steps | 3 |

## What it does

1. **fetch_tickets** (code): Fetch one Zendesk ticket by id or list urgent open tickets.
2. **redact_and_sla** (code): Redact customer PII and compute SLA timer fields in code.
3. **post_to_teams** (code): Post redacted Zendesk escalations as Microsoft Teams Adaptive Cards.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with ChannelMessage.Send. This is a Graph token, not one-click OAuth. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for Zendesk escalations. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID for Zendesk escalation cards. |

Integrations: `zendesk`, `microsoft-teams`

## Setup

1. Connect the Zendesk integration in Ballet once.
2. Create an Entra ID app with ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID. Teams uses this Graph token; it is not one-click OAuth.
3. Run with ticket_id for one ticket, or omit ticket_id to list urgent open tickets.
4. Confirm the Adaptive Card in Microsoft Teams uses redacted text and SLA timer fields.

## Simplifications

- Microsoft Teams is Custom HTTP via Microsoft Graph. Zendesk uses the Ballet native connector.
- Microsoft Graph token setup is required. Never treat Teams as one-click OAuth in this template.
- Microsoft Graph permission required: ChannelMessage.Send.
- PII redaction and SLA math run in steps/redact_and_sla.ts before the Teams post.
- Further reading: https://ballet.dev/blog/zendesk-bridge-and-salesforce-cresta-what-a-cs-ops-buyer-should-ask/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template zendesk-escalation-to-microsoft-teams is MIT licensed.
