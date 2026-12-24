# Stripe high-value invoice approval

Hold Stripe invoices at or above a cent threshold for Slack approval, then finalize and send only after a person approves.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/stripe-high-value-invoice-approval&ref=main)

| | |
|---|---|
| Category | Ops |
| Difficulty | intermediate |
| Trigger | Manual run with an invoice id or a draft invoice list |
| Steps | 5 |

## What it does

1. **load_invoices** (code): Load one Stripe invoice by id, or list draft invoices when invoice_id is omitted.
2. **evaluate_threshold** (code): Compare each invoice amount due with amount_threshold_cents and mark which invoices must be held.
3. **request_approval** (code): For invoices at or above the threshold, post Slack review details and wait for approval. Below-threshold invoices return not_held.
4. **finalize_and_send** (code): Finalize and send only invoices that were approved. Denied and not_held invoices are left unchanged.
5. **audit_slack** (code): Post a Slack audit of who decided, when, and whether each invoice was sent, denied or not held.

## What you need

No secrets required.

Integrations: `stripe`, `slack_bot`

## Setup

1. Connect the Stripe and Slack Bot integrations in Ballet once and invite the bot to the billing channel.
2. Choose amount_threshold_cents, for example 100000 for 1,000.00 in a two-decimal currency.
3. Run with invoice_id for one invoice, or omit invoice_id to list draft invoices.
4. When a high-value invoice is held, review the Slack details and approve or deny in Ballet.
5. Confirm the Slack audit shows who decided, when, and whether the invoice was sent.

## Simplifications

- Below-threshold invoices return not_held and are not finalized or sent by this automation.
- invoices.send is intended for invoices whose collection method is send_invoice. Confirm that setting on the Stripe invoice before approving.
- When invoice_id is omitted, load_invoices lists draft invoices up to draft_limit, default 10.
- approver_name is optional display text shown in the approval prompt. The decision still records decided_at on the run.
- See https://ballet.dev/blog/where-approval-step-goes-in-ai-workflows/ and https://ballet.dev/blog/audit-trail-change-control-automations/.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template stripe-high-value-invoice-approval is MIT licensed.
