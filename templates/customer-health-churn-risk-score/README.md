# Customer Health Score from Salesforce or HubSpot

Build churn risk score from CRM, Zendesk and Stripe data with auditable formula, AI explains risk drivers, CRM writeback requires approval.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/customer-health-churn-risk-score&ref=main)

| | |
|---|---|
| Category | Support |
| Difficulty | advanced |
| Trigger | Manual run (list of account IDs) |
| Steps | 6 |

## What it does

1. **fetch_account_data** (code): Fetch account data from Salesforce or HubSpot, Zendesk support tickets, and Stripe subscription and payment data.
2. **compute_health_score** (code): Compute health score with auditable formula from product usage, support volume, payment history, and engagement metrics.
3. **explain_risk_drivers** (code): AI explains risk drivers for accounts with low health scores in plain language.
4. **approval** (code): Review health scores and risk explanations before CRM writeback.
5. **update_crm** (code): Write approved health scores and risk notes to Salesforce or HubSpot custom fields.
6. **notify_slack** (code): Post at-risk accounts to Slack with assigned CSM.

## What you need

No secrets required.

Integrations: `salesforce`, `zendesk`, `stripe`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `churn-explainer`: Explains churn risk in plain language for CS teams.

## Setup

1. Connect the Salesforce (or HubSpot), Zendesk, Stripe, and Slack Bot integrations in Ballet once.
2. Create custom fields Health_Score__c (Number), Health_Status__c (Text), and Risk_Notes__c (Long Text) in Salesforce Account object (or equivalent HubSpot Company properties).
3. Optional: add Last_Login_Date__c, Product_Usage_Score__c (0-100), and NPS__c to Account, then map them in fetch_account_data so the formula can use them.
4. Edit the compute_health_score step to customize the scoring formula if needed.
5. Run the automation with a list of Account IDs.
6. Review the health scores and risk explanations and approve or reject the CRM updates.

## Simplifications

- The scoring formula in this template is deterministic and auditable. Customize it in the compute_health_score step to match your churn risk model.
- The Slack channel #customer-health is hardcoded. Change it in the notify_slack step.
- This template is written for Salesforce but can be adapted for HubSpot by changing the integration calls in fetch_account_data and update_crm.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template customer-health-churn-risk-score is MIT licensed.
