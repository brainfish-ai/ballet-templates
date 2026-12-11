# Salesforce Closed Won to Slack Wins Channel

Post Salesforce closed won deals to Slack with account context pulled deterministically with SOQL, connects cleanly to closed-won-cs-handoff.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-closed-won-slack-alert&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | beginner |
| Trigger | Salesforce webhook (opportunity stage changed to Closed Won) |
| Steps | 2 |

## What it does

1. **fetch_opportunity** (code): Fetch Salesforce Opportunity details including account, owner, and amount with deterministic SOQL.
2. **post_to_slack** (code): Post closed won deal to Slack wins channel with account context.

## What you need

No secrets required.

Integrations: `salesforce`, `slack_bot`

## Setup

1. Connect the Salesforce and Slack Bot integrations in Ballet once.
2. Publish the automation and copy its webhook URL.
3. In Salesforce, create a Flow that triggers when an Opportunity stage changes to Closed Won and sends a webhook with the opportunity_id.
4. Test with a closed won opportunity and check the Slack channel for the alert.

## Simplifications

- The Slack channel #wins is hardcoded. Change it in the post_to_slack step.
- This automation does not include AI agents. It is fully deterministic and fast.
- For CS handoff after the win, use the closed-won-cs-handoff automation separately.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-closed-won-slack-alert is MIT licensed.
