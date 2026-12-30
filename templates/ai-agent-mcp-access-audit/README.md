# AI agent and MCP access audit

Audit connected AI agents and MCP servers against an allowlist in code, draft remediation with AI, wait for approval, then notify Slack and Outlook with a run audit log.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/ai-agent-mcp-access-audit&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run with inventory JSON or pasted agent and MCP list |
| Steps | 5 |

## What it does

1. **normalize_inventory** (code): Parse pasted or JSON inventory of AI agents, MCP servers, and OAuth apps.
2. **check_allowlist** (code): Compare inventory to APPROVED_AGENTS and flag unapproved or over-scoped connections.
3. **draft_remediation** (code): Draft AI remediation notes from deterministic findings without changing connections.
4. **approve_findings** (code): Wait for Security approval before sending Slack and Outlook audit notifications.
5. **send_audit** (code): Send Slack and Outlook audit notifications and record the audit log in the run result.

## What you need

No secrets required.

Integrations: `slack_bot`, `outlook`

Agents (created for you on import; edit them in Studio):

- `mcp-access-remediation-writer`: Drafts remediation notes for unapproved AI agents and MCP connections from deterministic findings.

## Setup

1. Connect Slack Bot and Outlook in Ballet.
2. Edit APPROVED_AGENTS in steps/check_allowlist.ts.
3. Run with inventory JSON, slack_channel, and security_email.
4. Review findings in Studio Continue at approve_findings.
5. Confirm Slack and Outlook audit messages and run history.

## Simplifications

- Ballet strengths: waitForInput before broadcasting audit results, full run step audit trail, and scoped integrations without silent production writes.
- Further reading: https://ballet.dev/blog/allowlisting-ai-apps-mcp-server/
- Write tools without approval_gate noted in inventory are flagged as over_scoped.
- Customer data_access values containing customer_pii always raise finding severity.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template ai-agent-mcp-access-audit is MIT licensed.
