# Ballet Templates

Ready-to-run playbook templates for [Ballet](https://ballet.dev), the agent operations platform for building, running and observing deterministic workflows. Click **Import** next to any template and it lands in your workspace as an unpublished playbook, with its agents created and a checklist of the secrets it needs.

[![Validate](https://github.com/brainfish-ai/ballet-templates/actions/workflows/validate.yml/badge.svg)](https://github.com/brainfish-ai/ballet-templates/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## How import works

1. Click **Import** on a template below, or open it from **New playbook, then Templates** inside Ballet.
2. Sign in or create a workspace. Ballet fetches the template from this repository, pinned to an exact commit.
3. Review the steps and code on the preview screen, then confirm.
4. Add the listed secrets, connect any MCP servers, and publish.

Imported playbooks always start unpublished with triggers off, and secrets are never carried in a template.

## Templates

<!-- templates:start -->

### Support

| Template | What it does | Trigger | Import |
|---|---|---|---|
| [Customer Health Score from Salesforce or HubSpot](templates/customer-health-churn-risk-score) | Build churn risk score from CRM, Zendesk and Stripe data with auditable formula, AI explains risk drivers, CRM writeback requires approval. | Manual run (list of account IDs) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/customer-health-churn-risk-score&ref=main) |
| [Freshdesk SLA Breach Alert](templates/freshdesk-sla-breach-alert) | Scheduled check of Freshdesk tickets near or over SLA, with per-run deduplication, sends Slack alert to owner or channel. | Manual (attach a schedule in Studio, for example every 15 minutes) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/freshdesk-sla-breach-alert&ref=main) |
| [Freshdesk Ticket Summary](templates/freshdesk-ticket-summary) | Summarise each new Freshdesk ticket in three bullets and add it as a private note for the agent who picks it up. | Freshdesk webhook (ticket created) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/freshdesk-ticket-summary&ref=main) |
| [Contact-driver & help-centre audit](templates/help-centre-audit) | Paste your help centre URL and get the likely reasons customers contact support, the article gaps and the top 3 fixes. | Manual run (help centre URL) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/help-centre-audit&ref=main) |
| [L1 ticket triage sweep](templates/l1-ticket-triage) | Sweeps your open, unassigned Zendesk tickets, classifies each one and drafts a first reply as an internal note for an agent to review. | Manual run; schedule it every hour or at the start of each shift | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/l1-ticket-triage&ref=main) |
| [Outlook Support Inbox Triage to Zendesk](templates/outlook-support-inbox-to-zendesk) | Turn Outlook shared mailbox emails into triaged Zendesk tickets with deterministic dedupe, AI classification, reply drafts stay internal. | Outlook webhook (email received in shared mailbox) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/outlook-support-inbox-to-zendesk&ref=main) |
| [Renewal radar](templates/renewal-radar) | Paste your upcoming renewals and get each account risk-scored, with a pre-call brief for any customer call this week, emailed to you. | Manual run (pasted list or CSV of renewals); schedule it weekly | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/renewal-radar&ref=main) |
| [Support Reply Drafter](templates/support-reply-drafter) | Paste a customer message and get a polite, source-aware draft reply to review and send. | Manual run | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/support-reply-drafter&ref=main) |
| [Zendesk Negative CSAT Alert](templates/zendesk-negative-csat-alert) | Detect bad Zendesk satisfaction ratings, look up HubSpot account context, generate an AI summary of the ticket, and ping the account owner in Slack with deduplication. | Zendesk webhook (satisfaction rating received) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/zendesk-negative-csat-alert&ref=main) |
| [Zendesk Ticket Triage](templates/zendesk-ticket-triage) | Classify every new Zendesk ticket with an LLM and write the priority and tags back as an internal note. | Zendesk webhook (ticket created) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/zendesk-ticket-triage&ref=main) |

### Sales

| Template | What it does | Trigger | Import |
|---|---|---|---|
| [Account list research & ICP scoring](templates/account-icp-scoring) | Paste up to 10 company websites and get each one researched, scored against your ICP and ranked with an opening line. | Manual run (list of company URLs) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/account-icp-scoring&ref=main) |
| [Closed Won CS Handoff](templates/closed-won-cs-handoff) | When a HubSpot deal moves to closed won, check required handoff fields, AI writes handoff summary, creates Slack channel, requires approval before inviting customer-facing people. | HubSpot webhook (deal stage changed to closed won) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/closed-won-cs-handoff&ref=main) |
| [Competitor pricing & positioning teardown](templates/competitor-teardown) | Paste a competitor's website and get their pricing, positioning, key messages and the angles to counter them. | Manual run (competitor URL) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/competitor-teardown&ref=main) |
| [Competitor watch: weekly digest & battlecards](templates/competitor-watch) | Emails you this week's competitor news, plus a battlecard for every upcoming meeting where a competitor comes up. | Manual run (list of competitors); schedule it weekly | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/competitor-watch&ref=main) |
| [HubSpot Deal Stage Change to Slack](templates/hubspot-deal-stage-slack-alert) | Post HubSpot deal stage changes to Slack with deterministic stage rules in code, AI writes a next-step note only for stuck deals. | HubSpot webhook (deal stage changed) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-deal-stage-slack-alert&ref=main) |
| [HubSpot Lead Qualification and Routing](templates/hubspot-lead-qualification-routing) | Score and route inbound HubSpot leads with transparent rubric in code, AI extracts fields only, and dead-letter logging for unmatched leads. | HubSpot webhook (new contact) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-lead-qualification-routing&ref=main) |
| [Inbound Lead Slack Alert](templates/inbound-lead-slack-alert) | Score every form submission that hits a webhook and post it to Slack, flagging hot leads. | Generic HMAC webhook | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/inbound-lead-slack-alert&ref=main) |
| [Meeting prep briefs for tomorrow](templates/meeting-prep-brief) | Researches every company you meet tomorrow and writes a one-page brief per external meeting from your Google Calendar. | Manual run; schedule it daily before your first meeting | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/meeting-prep-brief&ref=main) |
| [Signed Contract in OneDrive to Salesforce Update](templates/onedrive-contract-to-salesforce) | When a signed contract lands in OneDrive, match it to a Salesforce opportunity by filename deterministically, AI extracts contract terms, Salesforce stage change requires approval. | OneDrive webhook (file uploaded to contracts folder) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/onedrive-contract-to-salesforce&ref=main) |
| [Outlook Email to Salesforce Activity Logger](templates/outlook-to-salesforce-activity-logger) | Log Outlook emails to the right Salesforce record with deterministic contact match by email, AI summarizes only, unmatched mail goes to review queue. | Outlook webhook (email received) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/outlook-to-salesforce-activity-logger&ref=main) |
| [Salesforce Closed Won to Slack Wins Channel](templates/salesforce-closed-won-slack-alert) | Post Salesforce closed won deals to Slack with account context pulled deterministically with SOQL, connects cleanly to closed-won-cs-handoff. | Salesforce webhook (opportunity stage changed to Closed Won) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-closed-won-slack-alert&ref=main) |
| [Salesforce Deal Risk Review](templates/salesforce-deal-risk-review) | Score at-risk Salesforce opportunities from email activity and AI-flagged deal patterns, with approval required before Salesforce writeback. | Manual run (stage filter) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-deal-risk-review&ref=main) |
| [Salesforce Lead Enrichment](templates/salesforce-lead-enrichment) | Research each new Salesforce Lead on the web and write a short brief and rating back to the record. | Salesforce webhook (Lead created) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-lead-enrichment&ref=main) |
| [Salesforce Stale Deal Follow-up Drafts in Outlook](templates/salesforce-stale-deal-follow-up-outlook) | Find stalled Salesforce opportunities with SOQL, AI drafts follow-up emails, rep approves before emails are sent via Outlook. | Manual run (days stale threshold) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-stale-deal-follow-up-outlook&ref=main) |
| [Salesforce to HubSpot Account and Contact Sync](templates/salesforce-to-hubspot-sync) | Sync Salesforce Accounts and Contacts to HubSpot with deterministic field mapping, dedupe by email or domain, and approval before overwrites. | Manual run (sync since date) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-to-hubspot-sync&ref=main) |
| [Stripe Churn Alert](templates/stripe-churn-alert) | Detect Stripe subscription cancellations, look up the customer in HubSpot, classify the churn reason with AI, and post an alert to Slack with a HubSpot note. | Stripe webhook (subscription updated with cancel_at_period_end) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/stripe-churn-alert&ref=main) |
| [Stripe Failed Payment Dunning](templates/stripe-failed-payment-dunning) | Detect Stripe payment failures, apply retry and escalation rules, update HubSpot, send Slack alerts, and draft a customer email needing approval before sending. | Stripe webhook (invoice.payment_failed) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/stripe-failed-payment-dunning&ref=main) |
| [Weekly Pipeline Report](templates/weekly-pipeline-report) | Pull HubSpot deals on a schedule, compute stage totals and week-over-week change, append to Google Sheets, generate AI commentary, and post to Slack. | Manual (set up weekly schedule with external scheduler or cron) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/weekly-pipeline-report&ref=main) |
| [Win/loss by competitor](templates/win-loss-by-competitor) | Reads your closed HubSpot deals and reports win rate, revenue and the top won and lost reasons against each competitor. | Manual run (deal property name, lookback in days) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/win-loss-by-competitor&ref=main) |

### Ops

| Template | What it does | Trigger | Import |
|---|---|---|---|
| [HubSpot CRM hygiene report](templates/crm-hygiene) | Scans HubSpot contacts and companies for duplicates, missing fields, unowned and stale records, and writes a prioritised cleanup plan. | Manual run; schedule it weekly | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/crm-hygiene&ref=main) |
| [Daily API Digest to Slack](templates/daily-api-digest-slack) | Pull records from any JSON API, summarise them, and post a digest to Slack on a schedule. | Manual run, or attach a daily schedule in Studio | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/daily-api-digest-slack&ref=main) |
| [Generic Webhook Relay](templates/generic-webhook-relay) | Verify any signed incoming webhook, reshape it, and forward it to a downstream service with retries. | Generic HMAC webhook | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/generic-webhook-relay&ref=main) |
| [GitHub Issue Triage](templates/github-issue-triage) | Label every newly opened GitHub issue with an LLM through a signed webhook. | GitHub webhook (issues) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/github-issue-triage&ref=main) |
| [Post-quantum readiness check](templates/pqc-readiness-check) | Paste your domains and get a post-quantum ready or not ready verdict, a score out of 100 and the fix for each gap. Optionally check mail, SSH and other hosts, and scan GitHub for a crypto inventory. | Run it by hand with your domains and, if you like, your vendors | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/pqc-readiness-check&ref=main) |
| [Website and app outage response](templates/website-outage-response) | When a monitor says your site or app is down, confirm it, rate severity, open a Slack incident channel, update the status page, tag tickets and draft customer comms for a person to approve. | Webhook from your monitoring tool (Datadog, PagerDuty, uptime monitor) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/website-outage-response&ref=main) |

### MCP

| Template | What it does | Trigger | Import |
|---|---|---|---|
| [Linear Weekly Digest via MCP](templates/mcp-linear-weekly-digest) | Read recent Linear issues and post a weekly digest to Slack, using the Linear and Slack MCP servers. | Manual run, or attach a weekly schedule in Studio | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-linear-weekly-digest&ref=main) |
| [Slack Thread to Linear Issue via MCP](templates/mcp-slack-thread-to-linear) | Turn a Slack thread into a well-formed Linear issue using the Slack and Linear MCP servers. | Manual run | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-slack-thread-to-linear&ref=main) |

<!-- templates:end -->

## Related repositories

- [ballet-playbook-starter](https://github.com/brainfish-ai/ballet-playbook-starter): GitHub template repository for publishing your own templates
- [awesome-ballet](https://github.com/brainfish-ai/awesome-ballet): a curated list of templates, integrations and write-ups

## Template format

Each template is a folder:

```text
templates/<id>/
  playbook.yaml     # metaphor.run/v1 playbook definition
  steps/*.ts        # code for each code step
  agents/*.json     # agents the playbook calls (created on import)
  template.json     # catalog metadata: category, secrets, MCP servers, setup steps
  README.md         # generated, do not edit
```

Rules the validator enforces: no inline code, no hard-coded credentials, every secret and MCP server is declared in `template.json`, every `metaphor.agent()` call has a matching agent file, and no sub-playbooks (`metaphor.flow()`).

## Contribute a template

Start from [ballet-playbook-starter](https://github.com/brainfish-ai/ballet-playbook-starter) or copy any folder here, then:

```bash
npm install
npm run validate   # check your template
npm run build      # regenerate READMEs and catalog.json
```

Open a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md) for the checklist.

## Scripts

| Command | What it does |
|---|---|
| `npm run validate` | Validates every template |
| `npm run build` | Regenerates template READMEs, `catalog.json` and the tables above |
| `npm run check` | Validates and fails if generated files are stale (CI) |
| `npm run sync` | Regenerates the starter repo and `awesome-ballet` into sibling folders |
| `npm run publish:shares` | Publishes each template as a public Ballet share and records the slugs in `shares.json` |

## License

[MIT](LICENSE). Templates are examples: review the code before you publish them against production data.
