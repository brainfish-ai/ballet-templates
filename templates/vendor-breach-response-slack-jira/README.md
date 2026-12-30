# Vendor breach response to Slack and Jira

Take a manual vendor breach report, optionally look up HubSpot contacts, draft an internal response brief, alert Slack, wait for approval, and create a Jira incident ticket.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/vendor-breach-response-slack-jira&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run with vendor breach details |
| Steps | 6 |

## What it does

1. **normalize_incident** (code): Normalize manual vendor breach inputs into a structured incident record.
2. **lookup_vendor** (code): Optionally look up vendor contacts in HubSpot by domain with soft-fail.
3. **draft_response** (code): Ask an AI agent to draft an internal vendor breach response brief.
4. **post_slack** (code): Post a Slack security alert with the breach summary and response brief.
5. **approve_ticket** (code): Collect security approval before creating the Jira incident ticket.
6. **create_jira** (code): Create an approved Jira incident ticket via Jira REST API.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `JIRA_BASE_URL` | Jira Cloud base URL, for example https://your-domain.atlassian.net |
| `JIRA_EMAIL` | Email for Jira REST API basic authentication |
| `JIRA_API_TOKEN` | Jira API token for REST issue creation |

Integrations: `hubspot`, `slack_bot`, `jira`

Agents (created for you on import; edit them in Studio):

- `vendor-breach-response-writer`: Drafts an internal security brief for a reported third-party vendor breach.

## Setup

1. Connect HubSpot and Slack Bot in Ballet.
2. Create a Jira API token and store JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN as secrets.
3. Run the automation when a vendor breach notice arrives with vendor_name, breach_summary, and affected_systems.
4. Optional: pass vendor_domain to enrich contacts from HubSpot.
5. Approve the Jira incident in Studio and confirm Slack and Jira audit output.

## Simplifications

- HubSpot lookup is optional and soft-fails so incidents still run without CRM data.
- Approval uses metaphor.waitForInput before any Jira write.
- Slack uses metaphor.integration; Jira uses Custom HTTP with API token secrets.
- AI drafts are internal only and require human approval before ticketing.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template vendor-breach-response-slack-jira is MIT licensed.
