# Salesforce CRM hygiene and dedupe report

Scan Salesforce Accounts, Leads and Opportunities for duplicates, missing fields and stale deals, propose fixes in Slack, and apply only approved updates.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-crm-hygiene-dedupe-report&ref=main)

| | |
|---|---|
| Category | Ops |
| Difficulty | intermediate |
| Trigger | Manual run; schedule it weekly |
| Steps | 5 |

## What it does

1. **scan_records** (code): Query Salesforce Accounts, Leads, and Opportunities and flag duplicates, missing fields, and stale deals.
2. **write_report** (code): Turn the scan into a prioritised hygiene report and a concrete proposed fix set.
3. **post_slack_proposals** (code): Post the hygiene report and proposed Salesforce fixes to Slack.
4. **approval** (code): Wait for a reviewer to approve the report only or a set of proposed Salesforce updates.
5. **apply_approved_fixes** (code): Apply only the approved Salesforce field updates, or skip mutations when the run stays report-only.

## What you need

No secrets required.

Integrations: `salesforce`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `sf-hygiene-analyst`: Turns Salesforce duplicate, missing-field, and stale-opportunity findings into a prioritised cleanup report.

## Setup

1. Connect the Salesforce and Slack Bot integrations in Ballet once.
2. Invite the Slack bot to the RevOps hygiene channel.
3. Run with slack_channel. Optionally set stale_days and scan_limit.
4. Review the Slack proposal list, then continue in Studio. Leave approved false for a report-only run.
5. To apply fixes, approve and pass the fix ids from Slack, then confirm the Salesforce records.

## Simplifications

- Default path is report-only. Salesforce mutations run only for approved fix ids.
- Duplicate Accounts and Leads are never merged automatically.
- Scan reads up to scan_limit records per object (default 200, max 500), so large orgs are sampled.
- Salesforce to HubSpot sync pitfalls: https://ballet.dev/blog/salesforce-hubspot-sync-no-code/
- What ops teams should check in Salesforce after a connected-app incident: https://ballet.dev/blog/salesforce-data-breach-what-ops-teams-should-check/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-crm-hygiene-dedupe-report is MIT licensed.
