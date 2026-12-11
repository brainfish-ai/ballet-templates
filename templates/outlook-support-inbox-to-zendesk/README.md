# Outlook Support Inbox Triage to Zendesk

Turn Outlook shared mailbox emails into triaged Zendesk tickets with deterministic dedupe, AI classification, reply drafts stay internal.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/outlook-support-inbox-to-zendesk&ref=main)

| | |
|---|---|
| Category | Support |
| Difficulty | intermediate |
| Trigger | Outlook webhook (email received in shared mailbox) |
| Steps | 4 |

## What it does

1. **fetch_email** (code): Fetch Outlook email details from shared support mailbox.
2. **dedupe_ticket** (code): Check if a Zendesk ticket already exists for this email thread deterministically by message ID or subject.
3. **classify_ticket** (code): AI classifies email into category (Billing, Technical, Account) and priority (Low, Medium, High).
4. **create_ticket** (code): Create Zendesk ticket with AI-classified category and priority. Reply drafts stay as internal notes only.

## What you need

No secrets required.

Integrations: `outlook`, `zendesk`

Agents (created for you on import; edit them in Studio):

- `support-classifier`: Classifies support emails into category, priority, and type.

## Setup

1. Connect the Outlook and Zendesk integrations in Ballet once.
2. Publish the automation and copy its webhook URL.
3. Configure Outlook to send email received events from the shared mailbox to the webhook URL (use Microsoft Power Automate).
4. Test with a support email and check Zendesk for the created ticket.

## Simplifications

- The dedupe logic in this template is basic (subject + sender match). Customize it in the dedupe_ticket step for thread ID or other criteria.
- The custom_fields mapping in create_ticket is an example. Replace field ID 123456 with your Zendesk category field ID.
- Reply drafts are added as internal comments only. If you want to send automatic replies, add a step that marks the comment as public and uses a template.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template outlook-support-inbox-to-zendesk is MIT licensed.
