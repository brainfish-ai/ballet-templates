# Salesforce Case Escalation to Jira

Escalate a Salesforce case into a Jira bug with AI bug versus question classification, Jira duplicate search, and approval before create.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-case-to-jira&ref=main)

| | |
|---|---|
| Category | Support |
| Difficulty | intermediate |
| Trigger | Salesforce webhook (case created or updated) or manual run |
| Steps | 5 |

## What it does

1. **fetch_case** (code): Fetch Salesforce Case details with deterministic SOQL.
2. **classify_issue** (code): AI classifies the case as bug or question.
3. **search_jira_duplicates** (code): Search Jira for open issues that may already cover this case.
4. **approval** (code): Wait for approval before creating a Jira issue.
5. **create_jira_issue** (code): Create the Jira issue with Basic auth after approval.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `JIRA_BASE_URL` | Jira Cloud base URL, for example https://your-domain.atlassian.net |
| `JIRA_EMAIL` | Atlassian account email for Basic auth with the API token |
| `JIRA_API_TOKEN` | Atlassian API token paired with JIRA_EMAIL |

Integrations: `salesforce`, `jira`

Agents (created for you on import; edit them in Studio):

- `case-classifier`: Classifies Salesforce cases as bug or question for Jira escalation.

## Setup

1. Connect the Salesforce integration in Ballet once.
2. Create a Jira API token and store JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN as Ballet secrets.
3. Publish the automation and pass case_id plus jira_project_key from a Salesforce Flow or manual run.
4. Approve a test bug create and confirm the Jira issue key in run history.

## Simplifications

- jira is listed for hub discovery. Runtime Jira calls use metaphor.secret plus fetch with Basic auth.
- Salesforce uses the Ballet native connector with SOQL and records reads.
- Edit search_jira_duplicates JQL if your project uses different issue types or statuses.
- Issue type defaults to Bug. Pass issue_type in the run input to override.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-case-to-jira is MIT licensed.
