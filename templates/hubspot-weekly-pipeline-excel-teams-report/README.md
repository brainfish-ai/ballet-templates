# HubSpot weekly pipeline report in Excel and Teams

Pull HubSpot pipeline weekly, compute stage metrics in code, write them to Excel via Microsoft Graph, AI narrative only, then post to Microsoft Teams.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-weekly-pipeline-excel-teams-report&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | Manual (attach a weekly schedule in Studio) |
| Steps | 5 |

## What it does

1. **fetch_pipeline** (code): Fetch open HubSpot deals with search, and fall back to deals.list when needed.
2. **compute_metrics** (code): Compute stage totals, amounts, and weighted pipeline deterministically in code.
3. **write_excel** (code): Write computed metrics to an Excel worksheet range through Microsoft Graph.
4. **write_narrative** (code): AI writes a short narrative from the computed metrics only.
5. **post_to_teams** (code): Post the Excel-backed pipeline report and AI narrative to Microsoft Teams.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with Files.ReadWrite and ChannelMessage.Send. This is a Graph token, not one-click OAuth. |
| `EXCEL_WORKBOOK_ID` | Drive item ID of the Excel workbook that stores weekly pipeline metrics. |
| `EXCEL_WORKSHEET_NAME` | Worksheet name to update, for example Pipeline. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for the pipeline report channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID for the weekly pipeline report. |

Integrations: `hubspot`, `excel`, `microsoft-teams`

Agents (created for you on import; edit them in Studio):

- `hubspot-pipeline-narrative-writer`: Writes a short executive narrative from precomputed HubSpot pipeline metrics.

## Setup

1. Connect the HubSpot integration in Ballet once.
2. Create an Excel workbook with a worksheet such as Pipeline, note the drive item ID, and store EXCEL_WORKBOOK_ID plus EXCEL_WORKSHEET_NAME.
3. Create an Entra ID app with Files.ReadWrite and ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID. Excel and Teams use this Graph token; they are not one-click OAuth.
4. Publish and run the automation manually to seed the Excel range.
5. Attach a weekly schedule in Studio for ongoing reports.

## Simplifications

- Excel and Microsoft Teams are Custom HTTP via Microsoft Graph. HubSpot uses the Ballet native connector.
- Microsoft Graph token setup is required. Never treat Teams or Excel as one-click OAuth in this template.
- Microsoft Graph permissions required: Files.ReadWrite and ChannelMessage.Send.
- write_excel PATCHes range A1 on the configured worksheet with a header row plus metric rows.
- Attach the schedule in Studio. Cron is not embedded in the automation YAML.
- Further reading: https://ballet.dev/blog/recurring-reports-without-wasting-tokens/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template hubspot-weekly-pipeline-excel-teams-report is MIT licensed.
