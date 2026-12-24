# Shadow AI Approved Tools Review

Review an AI or software purchase request against an approved-tools allowlist, flag customer PII risk, wait for IT approval, then notify Slack and Outlook.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/shadow-ai-approved-tools-review&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run with a tool request (attach Slack-style fields) |
| Steps | 4 |

## What it does

1. **normalize_request** (code): Normalize the Slack-style tool request fields for the allowlist check.
2. **check_allowlist** (code): Compare the request to APPROVED_TOOLS and flag high_risk for unapproved tools or customer PII.
3. **wait_for_it_approval** (code): Wait for IT or Security approval on high-risk requests.
4. **send_decision** (code): Send the approval decision through Slack and Outlook and record the audit log.

## What you need

No secrets required.

Integrations: `slack_bot`, `outlook`

## Setup

1. Connect the Slack Bot and Outlook integrations in Ballet once.
2. Invite the Slack bot to the IT or Security review channel.
3. Edit APPROVED_TOOLS in steps/check_allowlist.ts to match your approved AI tools list.
4. Run with tool_name, vendor_url, data_classes, requester_email, and slack_channel.
5. Approve or deny high-risk requests in Studio Continue, then confirm Slack and Outlook.

## Simplifications

- APPROVED_TOOLS is a hardcoded allowlist in steps/check_allowlist.ts so the decision is deterministic.
- GitHub is optional: keep the same allowlist in a repo README or policy file if you want a second audit trail.
- Customer PII in data_classes always sets high_risk even when the tool is approved.
- Further reading: https://ballet.dev/blog/allowlisting-ai-apps-mcp-server/
- Further reading: https://ballet.dev/blog/united-did-not-ban-ai-it-banned-unofficial-agents/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template shadow-ai-approved-tools-review is MIT licensed.
