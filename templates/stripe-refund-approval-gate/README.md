# Stripe refund approval from Zendesk

Match a Zendesk refund ticket to Stripe and Salesforce, post a Slack summary, wait for approval, then refund only if approved and write the audit trail.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/stripe-refund-approval-gate&ref=main)

| | |
|---|---|
| Category | Support |
| Difficulty | advanced |
| Trigger | Manual run with a Zendesk ticket id |
| Steps | 6 |

## What it does

1. **fetch_ticket** (code): Load the Zendesk ticket and requester email for the refund request.
2. **classify_intent** (code): Classify whether the ticket is a refund, cancellation, or another request.
3. **lookup_billing_crm** (code): Match the requester to a Stripe customer and charges, plus the Salesforce account.
4. **post_slack_summary** (code): Post the refund context to Slack before a person reviews the request.
5. **approval** (code): Wait for a named reviewer to approve or deny the Stripe refund.
6. **apply_decision** (code): Refund in Stripe only after approval, then write Salesforce, Zendesk, and Slack audit notes.

## What you need

No secrets required.

Integrations: `zendesk`, `stripe`, `salesforce`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `refund-intent-classifier`: Classifies a support ticket as refund, cancellation, or another request and suggests a Stripe refund reason.

## Setup

1. Connect the Zendesk, Stripe, Salesforce, and Slack Bot integrations in Ballet once.
2. Invite the Slack bot to the billing approvals channel.
3. Publish the automation and run it with ticket_id and slack_channel. Optionally pass charge_id and amount_cents.
4. Review the Slack summary, then approve or deny in Studio Continue.
5. Confirm the Stripe refund, Salesforce note, Zendesk internal note, and Slack audit after an approval.

## Simplifications

- Zendesk, Stripe, Salesforce, and Slack use Ballet native one-click connectors.
- To start from Intercom instead of Zendesk, replace the Zendesk fetch and note steps with Intercom conversations.get and conversations.reply (message_type note).
- Refunds use stripe refunds.create with reason requested_by_customer or duplicate. The fraudulent reason is never sent from this automation.
- Salesforce notes try a FeedItem on the open Case, then the open Opportunity, then the Account. If Chatter is off, the Case Description is appended.
- Full audit lives in Ballet run history: ticket fetch, classification, billing match, Slack post, approval payload, and writeback.
- Refund and cancellation design notes: https://ballet.dev/blog/refund-cancellation-playbook-stripe-recurly-salesforce/
- Approval mechanics: https://ballet.dev/blog/human-approval-steps-n8n-vs-zapier-vs-ballet/
- Why payment actions need an approval and a record: https://ballet.dev/blog/ai-agents-can-pay-now-the-approval-and-the-record/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template stripe-refund-approval-gate is MIT licensed.
