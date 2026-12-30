# ISO 27001 evidence collection

Collect GitHub and cloud evidence for ISO 27001 Annex A controls, draft AI summaries, post Slack, and optionally log rows to a SharePoint evidence list.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/iso-27001-evidence-collection&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run (attach a quarterly schedule in Studio) |
| Steps | 5 |

## What it does

1. **collect_github_evidence** (code): Collect GitHub Dependabot and code scanning evidence for ISO technical controls such as A.8.8 and A.12.6.
2. **collect_cloud_evidence** (code): Fetch cloud control evidence from the configured Custom HTTP evidence API for Annex A themes.
3. **draft_control_summaries** (code): Draft ISO 27001 Annex A control summaries from collected evidence without changing systems.
4. **post_slack_pack** (code): Post the ISO 27001 evidence pack summary to Slack for reviewers.
5. **log_sharepoint_evidence** (code): Optionally append an evidence collection summary row to the SharePoint evidence list via Microsoft Graph.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `CLOUD_EVIDENCE_API_URL` | Full URL of your cloud evidence JSON API endpoint. |
| `CLOUD_EVIDENCE_API_TOKEN` | Bearer token for the cloud evidence API. |
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph when appending SharePoint evidence list rows. |
| `SHAREPOINT_SITE_ID` | SharePoint site ID that hosts the evidence list. |
| `SHAREPOINT_LIST_ID` | SharePoint list ID that receives evidence collection log rows. |

Integrations: `github`, `slack_bot`, `sharepoint`

Agents (created for you on import; edit them in Studio):

- `iso-control-summary-writer`: Drafts short ISO 27001 Annex A control summaries from collected evidence without inventing proof.

## Setup

1. Connect GitHub and Slack Bot in Ballet and invite the bot to your compliance channel.
2. Store CLOUD_EVIDENCE_API_URL and CLOUD_EVIDENCE_API_TOKEN as Ballet secrets.
3. Optional: store MICROSOFT_GRAPH_TOKEN, SHAREPOINT_SITE_ID, and SHAREPOINT_LIST_ID and align list columns with log_sharepoint_evidence.
4. Edit collect_github_evidence default repos or pass github_repos in the run input.
5. Run manually with slack_channel, quarter_label, and also_log_sharepoint as needed.
6. Attach a quarterly schedule in Studio.

## Simplifications

- Maps evidence themes to ISO 27001 Annex A control ids (for example A.5 organizational controls, A.8 asset handling, A.9 access control, A.12 operations security).
- Cloud evidence uses Custom HTTP with CLOUD_EVIDENCE_API_URL and CLOUD_EVIDENCE_API_TOKEN. SharePoint uses Microsoft Graph like other list templates.
- Run history is the evidence trail. Do not treat AI summaries as authoritative control proof.
- GitHub App permissions need Dependabot alerts, code scanning alerts, and repository metadata for target repos.
- Restrict the Slack channel and SharePoint list to compliance and security reviewers.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template iso-27001-evidence-collection is MIT licensed.
