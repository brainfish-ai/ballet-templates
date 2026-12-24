# Salesforce weekly pipeline digest in Outlook

Query open Salesforce opportunities, compute slipped deals and upcoming renewals in code, add an AI narrative, and email the digest through Outlook.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/outlook-salesforce-weekly-pipeline-digest&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | beginner |
| Trigger | Manual (attach a weekly schedule in Studio) |
| Steps | 4 |

## What it does

1. **fetch_pipeline** (code): Query open Salesforce opportunities with SOQL for the weekly digest.
2. **compute_digest** (code): Compute stage totals, slipped deals, and upcoming renewals in code.
3. **write_narrative** (code): AI writes a concise narrative from the computed digest numbers only.
4. **send_outlook** (code): Email the weekly pipeline digest through Outlook.

## What you need

No secrets required.

Integrations: `salesforce`, `outlook`

Agents (created for you on import; edit them in Studio):

- `outlook-pipeline-digest-writer`: Writes a concise weekly Salesforce pipeline narrative from precomputed digest metrics.

## Setup

1. Connect the Salesforce and Outlook integrations in Ballet once.
2. Run with digest_to set to the recipient email.
3. Confirm the Outlook message includes slipped deals, upcoming renewals, and the AI narrative.
4. Attach a weekly schedule in Studio for ongoing digests.

## Simplifications

- Salesforce and Outlook are native one-click connectors. This template does not post to Slack.
- Slipped deals are open opportunities whose CloseDate is before the report date.
- Upcoming renewals use CloseDate within renewal_window_days, default 30.
- Further reading: https://ballet.dev/blog/recurring-reports-without-wasting-tokens/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template outlook-salesforce-weekly-pipeline-digest is MIT licensed.
