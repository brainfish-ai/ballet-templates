# Notion meeting notes to CRM via MCP

Fetch Notion meeting notes through MCP, extract actions and deal updates, wait for approval, then update Salesforce and create Linear follow-up tasks.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-notion-meeting-notes-to-crm&ref=main)

| | |
|---|---|
| Category | MCP |
| Difficulty | intermediate |
| Trigger | Manual run with a Notion page id or search query |
| Steps | 6 |

## What it does

1. **fetch_notion_notes** (code): Fetch Notion meeting notes through MCP search and fetch.
2. **extract_actions** (code): AI extracts action items and deal updates from the Notion notes.
3. **wait_for_crm_approval** (code): Wait for approval before Salesforce or Linear writes.
4. **update_salesforce** (code): Update the Salesforce opportunity with approved deal notes.
5. **create_linear_tasks** (code): Create Linear follow-up tasks through MCP save_issue after approval.
6. **summarize_result** (code): Write a run summary of approval, Salesforce, and Linear results.

## What you need

No secrets required.

Integrations: `notion`, `salesforce`, `linear`

MCP servers (connect from the registry in Studio):

- `notion`: `search`, `fetch`
- `linear`: `save_issue`

Agents (created for you on import; edit them in Studio):

- `meeting-notes-extractor`: Extracts action items and deal updates from Notion meeting notes.

## Setup

1. In Studio, open MCP Servers and connect Notion. This is an MCP connection, not one-click OAuth. Keep the server id notion.
2. Connect Linear from MCP Servers the same way. Keep the server id linear.
3. Connect the Salesforce integration in Ballet once. Salesforce is native OAuth.
4. Run with page_id or search_query, opportunity_id, and linear_team.
5. Approve the extracted CRM writes in Studio Continue. Denial skips Salesforce and Linear.
6. If Notion tool names differ, update steps/fetch_notion_notes.ts from Studio's tool list.

## Simplifications

- notion is listed under integrations for hub discovery. Runtime calls go through the Notion MCP server.
- linear is listed under integrations for hub discovery. Runtime calls go through the Linear MCP server.
- Salesforce uses the Ballet native connector. HubSpot is a documented swap if you prefer deals.update.
- MCP tool-name drift: this template uses Notion search and fetch plus Linear save_issue. Adjust step calls if your server schema differs.
- Further reading: https://ballet.dev/blog/mcp-workflow-examples-revops-cs-ops/
- Further reading: https://ballet.dev/blog/read-only-mcp-api-token-scopes/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template mcp-notion-meeting-notes-to-crm is MIT licensed.
