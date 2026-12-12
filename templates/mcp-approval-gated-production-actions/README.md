# MCP Approval-Gated Production Actions

Read a Slack request through MCP, draft a Linear change with AI, require human approval, then create or update Linear only if approved; denials are logged.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-approval-gated-production-actions&ref=main)

| | |
|---|---|
| Category | MCP |
| Difficulty | intermediate |
| Trigger | Manual run |
| Steps | 5 |

## What it does

1. **read_slack_request** (code): Read the Slack thread through the Slack MCP server.
2. **draft_linear_change** (code): Draft a Linear issue title and description from the Slack request.
3. **approval** (code): Wait for the named approver before any Linear MCP write.
4. **create_or_update_linear** (code): Create or update the Linear issue through the Linear MCP server after approval.
5. **log_denial** (code): Log a denial without calling Linear MCP.

## What you need

No secrets required.

MCP servers (connect from the registry in Studio):

- `slack`: `slack_read_thread`
- `linear`: `save_issue`

Agents (created for you on import; edit them in Studio):

- `linear-change-drafter`: Turns a Slack request into a Linear issue title and description ready for human approval.

## Setup

1. In Studio, open MCP Servers and connect Slack and Linear from the registry. Keep the server ids slack and linear.
2. Run with channel_id, thread_ts, Linear team, and approver_name.
3. Approve or deny in Studio Continue. Only approvals call Linear save_issue.
4. If a tool name differs in your MCP server version, update the calls in steps/*.ts.

## Simplifications

- Approvals are a built-in metaphor.waitForInput step, not a separate product feature to buy.
- create_or_update_linear is skipped on denial via __next routing to log_denial.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template mcp-approval-gated-production-actions is MIT licensed.
