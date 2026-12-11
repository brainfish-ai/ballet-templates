# Salesforce Deal Risk Review

Score at-risk Salesforce opportunities from email activity and AI-flagged deal patterns, with approval required before Salesforce writeback.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-deal-risk-review&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | Manual run (stage filter) |
| Steps | 5 |

## What it does

1. **fetch_deals** (code): Fetch Salesforce opportunities in the specified stage and compute activity metrics (days since last touch, days to close, email reply rate).
2. **score_risk** (code): AI agent scores only deals flagged by deterministic activity rules (silent for >7 days, closing <14 days, low engagement).
3. **approval** (code): Review AI-scored deals and approve Salesforce updates (stage changes, task creation, alert field writes).
4. **update_salesforce** (code): Write approved risk scores and next action tasks to Salesforce opportunity records.
5. **notify_slack** (code): Post summary of at-risk deals to Slack with owner assignments.

## What you need

No secrets required.

Integrations: `salesforce`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `deal-risk-scorer`: Scores at-risk Salesforce deals based on activity metrics and time since last touch.

## Setup

1. Connect the Salesforce and Slack Bot integrations in Ballet once.
2. Create custom fields Risk_Score__c (Number) and Risk_Reason__c (Text) in Salesforce Opportunity object.
3. Edit the fetch_deals step to adjust the stage filter or activity thresholds.
4. Run the automation with a stage filter such as Proposal or Negotiation.
5. Review the flagged deals and approve or reject the Salesforce updates.

## Simplifications

- The flagging rules (silent >7 days, closing <14 days) are examples. Adjust them in the fetch_deals step.
- The Slack channel #sales-pipeline is hardcoded in this template. Change it in the notify_slack step.
- Risk_Score__c and Risk_Reason__c are custom fields. Create them in Salesforce or map to your own fields in the update_salesforce step.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-deal-risk-review is MIT licensed.
