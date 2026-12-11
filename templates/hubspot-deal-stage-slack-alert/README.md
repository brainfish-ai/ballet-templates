# HubSpot Deal Stage Change to Slack

Post HubSpot deal stage changes to Slack with deterministic stage rules in code, AI writes a next-step note only for stuck deals.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-deal-stage-slack-alert&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | beginner |
| Trigger | HubSpot webhook (deal stage changed) |
| Steps | 4 |

## What it does

1. **fetch_deal** (code): Fetch HubSpot deal details including stage, amount, owner, and account information.
2. **check_stuck** (code): Check if deal is stuck in current stage longer than expected with deterministic rules.
3. **write_next_step** (code): AI writes a next-step note only for stuck deals based on stage and account context.
4. **post_to_slack** (code): Post deal stage change to Slack with next-step note if the deal is stuck.

## What you need

No secrets required.

Integrations: `hubspot`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `next-step-writer`: Suggests actionable next steps for stuck deals.

## Setup

1. Connect the HubSpot and Slack Bot integrations in Ballet once.
2. Publish the automation and copy its webhook URL.
3. In HubSpot, create a workflow that triggers when a deal stage changes and sends a webhook with the deal_id.
4. Test with a deal stage change and check the Slack channel for the alert.

## Simplifications

- The stuck thresholds in this template are examples. Customize them in the check_stuck step to match your sales cycle.
- The Slack channel #sales-pipeline is hardcoded. Change it in the post_to_slack step.
- Next-step notes are written only for stuck deals. If you want notes for all deals, remove the is_stuck check in the write_next_step step.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template hubspot-deal-stage-slack-alert is MIT licensed.
