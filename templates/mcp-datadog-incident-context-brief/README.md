# Datadog Alert Incident Context Brief

Pull Datadog alert context through MCP, build a deterministic brief, optionally refine with AI, then page on-call in Slack after human approval.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-datadog-incident-context-brief&ref=main)

| | |
|---|---|
| Category | MCP |
| Difficulty | intermediate |
| Trigger | Manual run or Datadog webhook payload |
| Steps | 5 |

## What it does

1. **fetch_datadog_alert** (code): Fetch the Datadog monitor alert and related metrics through MCP.
2. **gather_related_context** (code): Deterministically combine alert and metric inputs into a logged context package.
3. **draft_brief** (code): Optionally refine the incident brief with an AI agent.
4. **approval_page_oncall** (code): Wait for human approval before paging on-call in Slack.
5. **post_slack** (code): Post the approved incident brief to Slack through MCP.

## What you need

No secrets required.

Integrations: `datadog`

MCP servers (connect from the registry in Studio):

- `datadog`: `get_monitor_alert`, `query_metrics`
- `slack`: `slack_send_message`

Agents (created for you on import; edit them in Studio):

- `incident-brief-writer`: Turns gathered Datadog alert context into a short on-call incident brief.

## Setup

1. In Studio, connect Datadog and Slack MCP servers. Keep server ids datadog and slack.
2. Run with monitor_id, slack_channel_id, and optional query window.
3. Review the brief, approve paging, and confirm the Slack message.
4. If MCP tool names differ, update steps/fetch_datadog_alert.ts and steps/post_slack.ts.

## Simplifications

- datadog is listed under integrations for hub discovery. Runtime calls use metaphor.mcp.
- incident-brief-writer is optional; gather_related_context already produces a usable brief if the agent is skipped.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template mcp-datadog-incident-context-brief is MIT licensed.
