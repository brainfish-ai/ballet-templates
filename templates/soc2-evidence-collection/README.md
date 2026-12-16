# SOC 2 Evidence Collection

Collect GitHub and cloud control evidence, draft AI control summaries, and post a Slack evidence pack while run history remains the audit trail.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/soc2-evidence-collection&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run (attach a quarterly schedule in Studio) |
| Steps | 4 |

## What it does

1. **collect_github_evidence** (code): Collect GitHub Dependabot and code scanning evidence for target repositories.
2. **collect_cloud_evidence** (code): Fetch cloud control evidence from the configured Custom HTTP evidence API.
3. **draft_control_summaries** (code): Draft AI control summaries from collected evidence without changing systems.
4. **post_slack_pack** (code): Post the SOC 2 evidence pack summary to Slack for reviewers.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `CLOUD_EVIDENCE_API_URL` | Full URL of your cloud evidence JSON API endpoint. |
| `CLOUD_EVIDENCE_API_TOKEN` | Bearer token for the cloud evidence API. |

Integrations: `github`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `control-summary-writer`: Drafts short SOC 2 control summaries from collected evidence without inventing proof.

## Setup

1. Connect the GitHub and Slack Bot integrations in Ballet once and invite the bot to your compliance channel.
2. Store CLOUD_EVIDENCE_API_URL and CLOUD_EVIDENCE_API_TOKEN as Ballet secrets.
3. Edit collect_github_evidence with your owner/repo list if you do not pass repos in the run input.
4. Run the automation manually for the current quarter and review the Slack pack.
5. Attach a quarterly schedule in Studio.

## Simplifications

- Cloud evidence uses Custom HTTP with CLOUD_EVIDENCE_API_URL and CLOUD_EVIDENCE_API_TOKEN. Declare any additional vendor apps in the integrations array if you later switch to native connectors.
- Run history is the evidence trail. Do not treat AI summaries as authoritative control proof.
- GitHub App permissions need access to Dependabot alerts, code scanning alerts and repository metadata for the target repos.
- Keep the Slack channel restricted to compliance and security reviewers.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template soc2-evidence-collection is MIT licensed.
