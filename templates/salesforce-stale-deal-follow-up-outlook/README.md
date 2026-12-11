# Salesforce Stale Deal Follow-up Drafts in Outlook

Find stalled Salesforce opportunities with SOQL, AI drafts follow-up emails, rep approves before anything is sent.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-stale-deal-follow-up-outlook&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | beginner |
| Trigger | Manual run (days stale threshold) |
| Steps | 4 |

## What it does

1. **find_stale_deals** (code): Query Salesforce for opportunities with no activity in the last N days using SOQL.
2. **draft_follow_ups** (code): AI agent drafts a personalized follow-up email for each stale deal based on account context and opportunity stage.
3. **approval** (code): Rep reviews and approves or edits AI-drafted follow-ups before they are saved to Outlook.
4. **save_to_outlook** (code): Save approved follow-up emails as drafts in Outlook for the rep to review and send.

## What you need

No secrets required.

Integrations: `salesforce`, `outlook`

Agents (created for you on import; edit them in Studio):

- `follow-up-drafter`: Drafts re-engagement emails for stalled Salesforce opportunities

## Setup

1. Connect the Salesforce and Outlook integrations in Ballet once.
2. Run the automation with a stale threshold (e.g. 14 days).
3. Review the AI-drafted follow-ups and approve or reject them.
4. If approved, the drafts are saved to Outlook.
5. Open Outlook and review the drafts before sending.

## Simplifications

- The 14-day stale threshold is a default. Change it at runtime or edit the SOQL query in the find_stale_deals step.
- Drafts are saved to the Outlook account connected in Ballet, not the opportunity owner's mailbox. Configure Outlook shared mailbox if needed.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-stale-deal-follow-up-outlook is MIT licensed.
