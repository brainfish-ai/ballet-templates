# Intercom conversation triage to Slack

Classify Intercom conversations by urgency, churn risk, and category, redact PII, alert Slack on high-risk threads, and leave an optional internal note.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/intercom-conversation-triage&ref=main)

| | |
|---|---|
| Category | Support |
| Difficulty | beginner |
| Trigger | Manual run; schedule it at the start of each shift |
| Steps | 5 |

## What it does

1. **load_conversations** (code): Load one Intercom conversation by id, or search open conversations.
2. **classify_conversations** (code): Classify each conversation for urgency, churn risk, and category.
3. **redact_pii** (code): Redact emails, phone numbers, and card-like digits from conversation text.
4. **notify_slack** (code): Post Slack summaries for high urgency or high churn-risk conversations using redacted text.
5. **write_intercom_notes** (code): Optionally write an internal Intercom note with the triage result when admin_id is set.

## What you need

No secrets required.

Integrations: `intercom`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `intercom-triage-classifier`: Classifies an Intercom conversation by urgency, churn risk, and category.

## Setup

1. Connect the Intercom and Slack Bot integrations in Ballet once.
2. Invite the Slack bot to the triage channel.
3. Run with slack_channel and either conversation_id or max_conversations.
4. Optionally pass admin_id to write an internal Intercom note after classification.
5. Attach a schedule in Studio if you want a shift-start sweep of open conversations.

## Simplifications

- This is the first Intercom template in the catalog. Conversations are read with conversations.search and conversations.get.
- Internal notes use conversations.reply with message_type note. Customer comments are not sent.
- PII redaction runs in code after classification so Slack never receives raw emails, phones, or card-like digits.
- Support automation comparison for Zendesk and Intercom: https://ballet.dev/blog/n8n-vs-zapier-for-customer-support-automation/
- CS ops customer-data controls: https://ballet.dev/blog/cs-ops-automation-customer-data-security/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template intercom-conversation-triage is MIT licensed.
