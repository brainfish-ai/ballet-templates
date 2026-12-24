# Salesforce Lead Routing to Slack

Route a Salesforce Lead with deterministic territory, segment and ICP rules, write OwnerId and Status, then post a Slack assignment alert.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-lead-routing-slack&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | Manual run with a Salesforce lead_id |
| Steps | 4 |

## What it does

1. **fetch_lead** (code): Fetch the Salesforce Lead used for deterministic routing.
2. **route_lead** (code): Apply deterministic territory, segment and ICP rules in TypeScript. No AI is used for the routing decision.
3. **update_lead** (code): Write OwnerId and Status back to the Salesforce Lead.
4. **notify_slack** (code): Post the assignment alert and routing audit object to Slack.

## What you need

No secrets required.

Integrations: `salesforce`, `slack_bot`

## Setup

1. Connect the Salesforce and Slack Bot integrations in Ballet once and invite the bot to the routing channel.
2. Collect Salesforce User Ids for enterprise, mid-market, SMB and unmatched owners.
3. Confirm the Lead Status value you want written after routing, or keep the default Working - Contacted.
4. Run the automation with lead_id, slack_channel and the four owner ids.
5. Review the Slack assignment alert and the audit object in run history.

## Simplifications

- Routing is deterministic TypeScript. Edit ICP_INDUSTRIES, country maps and employee or revenue thresholds in route_lead to match your territories.
- Owner ids are run inputs so the template does not hardcode Salesforce users.
- This is the Salesforce counterpart to hubspot-lead-qualification-routing. That HubSpot template uses AI only to extract signals; this Salesforce template uses no AI.
- Persona templates use a manual trigger so they can run from the automation page.
- See https://ballet.dev/blog/revops-ai-workflows-examples/ and https://ballet.dev/blog/best-ai-workflow-automation-tools-for-revops/.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-lead-routing-slack is MIT licensed.
