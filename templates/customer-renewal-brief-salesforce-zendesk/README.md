# Customer Renewal Brief from Salesforce, Zendesk and Stripe

Build a live renewal brief from Salesforce, Zendesk and Stripe, flag risk in code, write an AI narrative and post it to Slack.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/customer-renewal-brief-salesforce-zendesk&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | Manual run with a Salesforce account or opportunity id |
| Steps | 6 |

## What it does

1. **fetch_salesforce** (code): Fetch the Salesforce Account and renewal Opportunity from account_id or opportunity_id.
2. **fetch_zendesk** (code): List Zendesk tickets and keep those for this customer organization.
3. **fetch_stripe** (code): Look up Stripe customer, subscriptions and invoices for billing status.
4. **score_risk** (code): Flag renewal risk from support, billing and CRM signals with deterministic rules.
5. **write_brief** (code): AI writes a renewal brief from the fetched facts and deterministic risk flags.
6. **post_slack** (code): Post the renewal brief, risk flags and source facts to Slack.

## What you need

No secrets required.

Integrations: `salesforce`, `zendesk`, `stripe`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `renewal-brief-writer`: Writes a short internal renewal brief from CRM, support, billing and deterministic risk flags.

## Setup

1. Connect Salesforce, Zendesk, Stripe and Slack Bot in Ballet once and invite the bot to the renewal channel.
2. Run the automation with slack_channel and either account_id or opportunity_id.
3. Pass zendesk_organization_id and stripe_customer_id when name matching is too loose.
4. Review the Slack brief and risk flags before the renewal conversation.
5. Attach a weekly schedule in Studio if you want the same account checked on a cadence.

## Simplifications

- This is a live-system brief. The paste-list renewal-radar template scores a CSV you provide instead of reading Salesforce, Zendesk and Stripe.
- Zendesk tickets.list does not filter by organization, so pass zendesk_organization_id when you can. Otherwise the step matches the account name in recent ticket text.
- Stripe lookup uses stripe_customer_id when provided, otherwise customers.search by account name, then subscriptions.search and invoices.list.
- Outlook is optional and not wired in this template. If renewal notes live in Outlook, add a later read-only Outlook step after fetch_salesforce.
- Keep the Slack channel internal. The brief can include billing and support detail. See https://ballet.dev/blog/cs-ops-automation-customer-data-security/ and https://ballet.dev/blog/tools-to-automate-customer-success-operations/.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template customer-renewal-brief-salesforce-zendesk is MIT licensed.
