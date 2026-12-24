# Intercom bug escalation to Linear

Triage an Intercom conversation with AI, create a Linear issue through MCP when it is a bug, confirm in Slack, and leave an Intercom note.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/intercom-bug-escalation-to-linear&ref=main)

| | |
|---|---|
| Category | MCP |
| Difficulty | intermediate |
| Trigger | Manual run with an Intercom conversation id |
| Steps | 6 |

## What it does

1. **fetch_conversation** (code): Fetch the Intercom conversation and conversation parts.
2. **classify_bug** (code): AI classifies the conversation as bug, question, or other.
3. **check_linear_duplicates** (code): Search Linear through MCP for issues that may already cover this bug.
4. **create_linear_issue** (code): Create a Linear issue through MCP save_issue when the conversation is a new bug.
5. **notify_slack** (code): Post a Slack confirmation with the Linear issue link.
6. **note_intercom** (code): Write an internal Intercom note with the classification and Linear result.

## What you need

No secrets required.

Integrations: `intercom`, `linear`, `slack_bot`

MCP servers (connect from the registry in Studio):

- `linear`: `list_issues`, `save_issue`

Agents (created for you on import; edit them in Studio):

- `intercom-bug-triage`: Decides whether an Intercom conversation is a product bug before Linear escalation.

## Setup

1. Connect the Intercom integration in Ballet once. Intercom is native OAuth.
2. Connect the Slack Bot integration and invite the bot to the confirmation channel.
3. In Studio, open MCP Servers and connect Linear. This is an MCP connection, not one-click OAuth. Keep the server id linear.
4. Run with conversation_id, linear_team, slack_channel, and intercom_admin_id.
5. If Linear tool names differ, update steps/check_linear_duplicates.ts and steps/create_linear_issue.ts from Studio's tool list.

## Simplifications

- linear is listed under integrations for hub discovery. Runtime calls go through the Linear MCP server.
- Intercom and Slack Bot are native connectors. Linear runtime is MCP only.
- MCP tool-name drift: list_issues and save_issue match the Linear MCP server this template targets. Adjust the step calls if your server schema differs.
- Further reading: https://ballet.dev/blog/mcp-workflow-examples-revops-cs-ops/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template intercom-bug-escalation-to-linear is MIT licensed.
