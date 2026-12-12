# HubSpot Deal Stage to Microsoft Teams

Post HubSpot deal stage changes to Microsoft Teams with stuck-stage rules in code, AI next-step notes, and Adaptive Cards with record links.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-deal-stage-to-microsoft-teams&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | beginner |
| Trigger | HubSpot webhook (deal stage changed) |
| Steps | 4 |

## What it does

1. **fetch_deal** (code): Fetch HubSpot deal details including stage, amount, owner, and company information.
2. **check_stuck** (code): Check if the deal is stuck in its current stage longer than expected with deterministic rules.
3. **write_next_step** (code): AI writes a next-step note only for stuck deals based on stage and account context.
4. **post_to_teams** (code): Post a Microsoft Teams Adaptive Card with HubSpot record links and the next-step note when stuck.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with ChannelMessage.Send permission. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID that owns the sales pipeline channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID for deal stage alerts. |

Integrations: `hubspot`, `microsoft-teams`

Agents (created for you on import; edit them in Studio):

- `next-step-writer`: Suggests actionable next steps for stuck HubSpot deals posted to Microsoft Teams.

## Setup

1. Connect the HubSpot integration in Ballet once.
2. Create an Entra ID app with ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID as Ballet secrets.
3. Publish the automation and copy its webhook URL.
4. In HubSpot, create a workflow that triggers when a deal stage changes and sends a webhook with the deal_id.
5. Test with a deal stage change and confirm the Adaptive Card in Microsoft Teams.

## Simplifications

- Microsoft Graph permission required: ChannelMessage.Send.
- Stuck thresholds in check_stuck are examples. Edit them to match your sales cycle.
- The Adaptive Card includes a HubSpot deal deep link using the deal ID.
- Mirror of hubspot-deal-stage-slack-alert, adapted for Microsoft Teams Adaptive Cards.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template hubspot-deal-stage-to-microsoft-teams is MIT licensed.
