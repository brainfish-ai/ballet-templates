# GitHub secret scanning alert to Jira and Slack

Collect open GitHub secret scanning alerts, summarize types in code, post Slack, waitForInput, then create Jira issues when approved. Never logs secret values.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/github-secret-scanning-alert-jira-slack&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run (attach a schedule in Studio) |
| Steps | 5 |

## What it does

1. **collect_secret_alerts** (code): Collect open GitHub secret scanning alerts for each repository.
2. **summarize_alerts** (code): Summarize alert metadata and secret types without logging secret values.
3. **post_slack** (code): Post Slack alert with secret scanning metadata only.
4. **approve_ticket** (code): Wait for approval before creating Jira remediation tickets.
5. **create_jira** (code): Create Jira issues for approved alerts via Custom HTTP.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `JIRA_BASE_URL` | Jira Cloud base URL, for example https://your-domain.atlassian.net |
| `JIRA_EMAIL` | Atlassian account email for Basic auth with the API token |
| `JIRA_API_TOKEN` | Atlassian API token paired with JIRA_EMAIL |

Integrations: `github`, `slack_bot`, `jira`

## Setup

1. Connect GitHub and Slack Bot in Ballet once.
2. Store JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN as Ballet secrets.
3. Grant GitHub secret scanning alert read on target repositories.
4. Run with github_repos, slack_channel, and jira_project_key.
5. Approve a test Jira create and confirm Slack plus run history show metadata only.

## Simplifications

- Never include secret values in Slack/Jira. Only alert metadata (secret_type, path, state, html_url).
- jira is listed for hub discovery. Runtime Jira calls use metaphor.secret plus fetch.
- collect_secret_alerts uses metaphor.integration github api.get for the secret scanning alerts endpoint.
- One Jira issue may be created per alert when approved; edit create_jira.ts for batching if needed.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template github-secret-scanning-alert-jira-slack is MIT licensed.
