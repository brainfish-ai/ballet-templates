# SharePoint Document Approval in Microsoft Teams

Route new SharePoint documents for approval in Microsoft Teams with an AI review summary, native waitForInput audit trail, and SharePoint metadata writeback.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/sharepoint-document-approval-teams&ref=main)

| | |
|---|---|
| Category | Ops |
| Difficulty | intermediate |
| Trigger | Webhook (SharePoint file uploaded) |
| Steps | 5 |

## What it does

1. **fetch_document** (code): Fetch the SharePoint drive item details through Microsoft Graph.
2. **draft_review_summary** (code): AI drafts a short review summary for the uploaded SharePoint document.
3. **approval** (code): Durable waitForInput approval with audit trail before posting the decision.
4. **post_decision_to_teams** (code): Post the approval decision and review summary to a Microsoft Teams channel.
5. **update_sharepoint_metadata** (code): Write approval status and review summary back to SharePoint item metadata.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with SharePoint file and Microsoft Teams channel message permissions. |
| `SHAREPOINT_SITE_ID` | SharePoint site ID that hosts the document library. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for approval decision posts. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID for approval decision posts. |

Integrations: `sharepoint`, `microsoft-teams`

Agents (created for you on import; edit them in Studio):

- `review-summary-writer`: Drafts a short review summary for SharePoint documents awaiting approval.

## Setup

1. Create an Entra ID app with Sites.ReadWrite.All (or Files.ReadWrite.All) and ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, SHAREPOINT_SITE_ID, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID as Ballet secrets.
2. Add SharePoint columns Approval_Status and Review_Summary (or edit update_sharepoint_metadata to match your fields).
3. Publish the automation and copy its webhook URL.
4. Configure SharePoint or Power Automate to POST drive_item_id when a file is uploaded to the target library.
5. Upload a test document, approve in Studio, and confirm the Microsoft Teams post plus SharePoint metadata.

## Simplifications

- SharePoint and Microsoft Teams are Custom HTTP via Microsoft Graph in this template, not Ballet native OAuth connectors.
- Microsoft Graph permissions required: Sites.ReadWrite.All or Files.ReadWrite.All, and ChannelMessage.Send.
- Approval uses metaphor.waitForInput so the decision stays on the same runId with a durable audit trail.
- Edit update_sharepoint_metadata if your library uses different field names than Approval_Status and Review_Summary.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template sharepoint-document-approval-teams is MIT licensed.
