# Weekly executive report to Slack

Pull Salesforce pipeline, Zendesk tickets and Stripe paid invoices, compute weekly metrics in code, write a short AI narrative, and post to Slack.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/weekly-executive-report-crm-slack&ref=main)

| | |
|---|---|
| Category | Ops |
| Difficulty | intermediate |
| Trigger | Manual run; attach a weekly schedule in Studio |
| Steps | 5 |

## What it does

1. **fetch_pipeline** (code): Fetch open Salesforce opportunities for the weekly pipeline totals.
2. **fetch_support_and_revenue** (code): Fetch Zendesk tickets and Stripe paid invoices from the last seven days.
3. **compute_metrics** (code): Compute pipeline, support, and revenue metrics in code with no model arithmetic.
4. **write_narrative** (code): Ask an AI agent to write a short executive narrative from the computed numbers only.
5. **post_to_slack** (code): Post the weekly metrics and narrative to Slack.

## What you need

No secrets required.

Integrations: `salesforce`, `zendesk`, `stripe`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `exec-weekly-narrative`: Writes a short executive narrative from precomputed CRM, support, and revenue metrics.

## Setup

1. Connect the Salesforce, Zendesk, Stripe, and Slack Bot integrations in Ballet once.
2. Invite the Slack bot to the executive report channel.
3. Publish and run with slack_channel. Optionally set report_date as YYYY-MM-DD.
4. Check the first Slack post against last week's manual report.
5. Attach a weekly schedule in Studio for the ongoing pack.

## Simplifications

- All metrics are computed in compute_metrics. The AI agent only writes the narrative from those numbers.
- HubSpot option: swap fetch_pipeline to HubSpot deals and keep the rest of the automation.
- Zendesk ticket stats use the latest tickets.list page filtered to the seven-day window, so very high volume orgs may need a search-based fetch.
- Stripe revenue is the sum of amount_paid on paid invoices in the window, in major currency units after dividing cents by 100.
- Build recurring reports once: https://ballet.dev/blog/recurring-reports-without-wasting-tokens/
- Token cost of build-once reports versus agent loops: https://ballet.dev/blog/token-cost-benchmark-recurring-reports-claude-vs-automations/

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template weekly-executive-report-crm-slack is MIT licensed.
