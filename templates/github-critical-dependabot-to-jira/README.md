# GitHub critical Dependabot alerts to Jira

Collect open GitHub Dependabot alerts, filter critical and high in code, post Slack, wait for approval, then create Jira remediation tickets for approved critical alerts.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/github-critical-dependabot-to-jira&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run with GitHub repos and Jira project |
| Steps | 5 |

## What it does

1. **collect_dependabot** (code): Collect open Dependabot alerts for each GitHub repository.
2. **filter_critical** (code): Filter critical and high severity Dependabot alerts in deterministic code.
3. **post_slack** (code): Post a Slack digest of critical and high Dependabot alerts before ticket creation.
4. **approve_tickets** (code): Collect security approval for Jira tickets with waitForInput.
5. **create_jira_issues** (code): Create approved Jira issues for critical Dependabot alerts via Jira REST API.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `JIRA_BASE_URL` | Jira Cloud base URL, for example https://your-domain.atlassian.net |
| `JIRA_EMAIL` | Email for Jira REST API basic authentication |
| `JIRA_API_TOKEN` | Jira API token for REST issue creation |

Integrations: `github`, `slack_bot`, `jira`

## Setup

1. Connect GitHub and Slack Bot in Ballet.
2. Create a Jira API token and store JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN as secrets.
3. Run the automation with github_repos, slack_channel, and jira_project_key.
4. Review the Slack digest, then approve approved_alert_keys in Studio.
5. Confirm Jira issues and audit notes in run history.

## Simplifications

- Severity filtering is deterministic in steps/filter_critical.ts.
- Approval uses metaphor.waitForInput before any Jira write.
- GitHub uses metaphor.integration; Jira uses Custom HTTP with API token secrets.
- High alerts are listed for reviewer context but are not ticketed by default.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template github-critical-dependabot-to-jira is MIT licensed.
