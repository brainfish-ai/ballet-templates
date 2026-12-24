# GitHub security alerts weekly digest

Collect GitHub Dependabot and code scanning alerts, summarize severity in code, write an AI digest and post it to Slack with optional Teams.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/github-security-alerts-weekly-digest&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run (attach a weekly schedule in Studio) |
| Steps | 5 |

## What it does

1. **collect_github_alerts** (code): Collect GitHub Dependabot and code scanning alerts for target repositories.
2. **summarize_severity** (code): Summarize Dependabot and code scanning severity counts deterministically in code.
3. **write_digest** (code): AI writes a short weekly digest from the collected alerts and severity counts.
4. **post_slack** (code): Post the weekly GitHub security digest to Slack.
5. **post_teams** (code): Optionally post the same digest to Microsoft Teams when also_post_teams is true.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph ChannelMessage.Send. Required only when also_post_teams is true. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for the optional digest channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID for the optional digest post. |

Integrations: `github`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `security-digest-writer`: Writes a short weekly GitHub security digest from collected alerts and severity counts.

## Setup

1. Connect the GitHub and Slack Bot integrations in Ballet once and invite the bot to the security channel.
2. Grant the GitHub connection access to Dependabot alerts and code scanning alerts on the target repositories.
3. Run the automation with github_repos and slack_channel. Leave also_post_teams false unless Teams secrets are stored.
4. If you want Teams, store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID and TEAMS_CHANNEL_ID, then rerun with also_post_teams true.
5. Attach a weekly schedule in Studio.

## Simplifications

- GitHub reads copy the soc2-evidence-collection Dependabot and code scanning calls: owner, repo, state open, perPage 50.
- Slack is the primary destination. Microsoft Teams is optional Custom HTTP via Graph and is skipped unless also_post_teams is true.
- Declared Graph secrets are referenced only in post_teams. Slack-only runs can leave those secrets unset.
- GitHub App permissions need Dependabot alerts, code scanning alerts and repository metadata for the listed repos.
- See https://ballet.dev/blog/agentic-security-benchmark-prompt-injection-vibe-coding/ and https://ballet.dev/blog/vibe-coded-internal-tools-security/.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template github-security-alerts-weekly-digest is MIT licensed.
