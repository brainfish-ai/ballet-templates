# Outlook Email to Salesforce Activity Logger

Log Outlook emails to the right Salesforce record with deterministic contact match by email, AI summarizes only, unmatched mail goes to review queue.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/outlook-to-salesforce-activity-logger&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | Outlook webhook (email received) |
| Steps | 4 |

## What it does

1. **fetch_email** (code): Fetch Outlook email details including sender, recipients, subject, and body.
2. **match_contact** (code): Match email sender to Salesforce Contact or Lead by email address deterministically.
3. **summarize_email** (code): AI summarizes email content to 1-2 sentences for Salesforce activity log.
4. **log_to_salesforce** (code): Create Salesforce Task or Activity linked to matched Contact, Lead, or Opportunity. Unmatched emails go to review queue.

## What you need

No secrets required.

Integrations: `outlook`, `salesforce`

Agents (created for you on import; edit them in Studio):

- `email-summarizer`: Summarizes email content for Salesforce activity logs

## Setup

1. Connect the Outlook and Salesforce integrations in Ballet once.
2. Publish the automation and copy its webhook URL.
3. Configure Outlook to send email received events to the webhook URL (use Microsoft Power Automate or Outlook rules).
4. Test with an email from a known Salesforce Contact or Lead and check Salesforce for the logged Task.

## Simplifications

- The matching rules in this template are basic (exact email match). Customize them in the match_contact step for domain-based or fuzzy matching.
- Unmatched emails are logged in run history. Add a step to send them to Slack or a data table for review.
- The AI summary is optional. If you prefer to log the full email body, edit the log_to_salesforce step.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template outlook-to-salesforce-activity-logger is MIT licensed.
