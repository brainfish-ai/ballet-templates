# Zendesk Ticket to Jira Bug Escalation

Classify a Zendesk ticket as bug versus question with AI, search Jira for duplicates, require approval, then create the Jira issue and note Zendesk.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/zendesk-to-jira-bug-escalation&ref=main)

| | |
|---|---|
| Category | Support |
| Difficulty | intermediate |
| Trigger | Zendesk webhook (ticket created or updated) or manual run |
| Steps | 6 |

## What it does

1. **fetch_ticket** (code): Fetch the Zendesk ticket subject, description, and metadata.
2. **classify** (code): AI classifies the ticket as bug, question, or other.
3. **search_jira_duplicates** (code): Search Jira for open issues that may already cover this bug.
4. **approval** (code): Wait for approval before creating a Jira issue.
5. **create_jira_issue** (code): Create the Jira bug with Basic auth after approval.
6. **note_zendesk** (code): Post an internal Zendesk note with the classification and Jira result.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `JIRA_BASE_URL` | Jira Cloud base URL, for example https://your-domain.atlassian.net |
| `JIRA_EMAIL` | Atlassian account email for Basic auth with the API token |
| `JIRA_API_TOKEN` | Atlassian API token paired with JIRA_EMAIL |

Integrations: `zendesk`, `jira`

Agents (created for you on import; edit them in Studio):

- `ticket-bug-classifier`: Decides whether a Zendesk ticket is a product bug, a question, or something else before Jira escalation.

## Setup

1. Connect the Zendesk integration in Ballet once.
2. Create a Jira API token and store JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN as Ballet secrets.
3. Publish the automation and pass ticket_id plus jira_project_key.
4. Approve a test bug create and confirm the Zendesk internal note.

## Simplifications

- jira is listed for hub discovery. Runtime Jira calls use metaphor.secret plus fetch.
- Edit search_jira_duplicates JQL if your project uses different issue types or statuses.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template zendesk-to-jira-bug-escalation is MIT licensed.
