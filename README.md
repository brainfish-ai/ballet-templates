# Ballet Templates

Ready-to-run automation templates for [Ballet](https://ballet.dev), the agent operations platform for building, running and observing deterministic workflows. Click **Import** next to any template and it lands in your workspace as an unpublished automation, with its agents created and a checklist of the secrets it needs.

[![Validate](https://github.com/brainfish-ai/ballet-templates/actions/workflows/validate.yml/badge.svg)](https://github.com/brainfish-ai/ballet-templates/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## How import works

1. Click **Import** on a template below, or open it from **New automation, then Templates** inside Ballet.
2. Sign in or create a workspace. Ballet fetches the template from this repository, pinned to an exact commit.
3. Review the steps and code on the preview screen, then confirm.
4. Add the listed secrets, connect any MCP servers, and publish.

Imported automations always start unpublished with triggers off, and secrets are never carried in a template.

## Templates

<!-- templates:start -->

### Support

| Template | What it does | Trigger | Import |
|---|---|---|---|
| [Customer Health Score from Salesforce or HubSpot](templates/customer-health-churn-risk-score) | Build churn risk score from CRM, Zendesk and Stripe data with auditable formula, AI explains risk drivers, CRM writeback requires approval. | Manual run (list of account IDs) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/customer-health-churn-risk-score&ref=main) |
| [Freshdesk SLA Breach Alert](templates/freshdesk-sla-breach-alert) | Scheduled check of Freshdesk tickets near or over SLA, with per-run deduplication, sends Slack alert to owner or channel. | Manual (attach a schedule in Studio, for example every 15 minutes) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/freshdesk-sla-breach-alert&ref=main) |
| [Freshdesk Ticket Summary](templates/freshdesk-ticket-summary) | Summarise each new Freshdesk ticket in three bullets and add it as a private note for the agent who picks it up. | Freshdesk webhook (ticket created) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/freshdesk-ticket-summary&ref=main) |
| [Contact-driver & help-centre audit](templates/help-centre-audit) | Paste your help centre URL and get the likely reasons customers contact support, the article gaps and the top 3 fixes. | Manual run (help centre URL) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/help-centre-audit&ref=main) |
| [Intercom conversation triage to Slack](templates/intercom-conversation-triage) | Classify Intercom conversations by urgency, churn risk, and category, redact PII, alert Slack on high-risk threads, and leave an optional internal note. | Manual run; schedule it at the start of each shift | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/intercom-conversation-triage&ref=main) |
| [L1 ticket triage sweep](templates/l1-ticket-triage) | Sweeps your open, unassigned Zendesk tickets, classifies each one and drafts a first reply as an internal note for an agent to review. | Manual run; schedule it every hour or at the start of each shift | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/l1-ticket-triage&ref=main) |
| [Outlook Support Inbox Triage to Zendesk](templates/outlook-support-inbox-to-zendesk) | Turn Outlook shared mailbox emails into triaged Zendesk tickets with deterministic dedupe, AI classification, reply drafts stay internal. | Outlook webhook (email received in shared mailbox) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/outlook-support-inbox-to-zendesk&ref=main) |
| [Renewal radar](templates/renewal-radar) | Paste your upcoming renewals and get each account risk-scored, with a pre-call brief for any customer call this week, emailed to you. | Manual run (pasted list or CSV of renewals); schedule it weekly | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/renewal-radar&ref=main) |
| [Salesforce Case Escalation to Jira](templates/salesforce-case-to-jira) | Escalate a Salesforce case into a Jira bug with AI bug versus question classification, Jira duplicate search, and approval before create. | Salesforce webhook (case created or updated) or manual run | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-case-to-jira&ref=main) |
| [Salesforce Closed Won Microsoft Teams Deal Room](templates/salesforce-closed-won-teams-deal-room) | Create a Microsoft Teams deal room for Salesforce closed won deals with an AI handoff brief and approval before inviting customer-facing staff. | Salesforce webhook (opportunity stage changed to Closed Won) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-closed-won-teams-deal-room&ref=main) |
| [Stripe refund approval from Zendesk](templates/stripe-refund-approval-gate) | Match a Zendesk refund ticket to Stripe and Salesforce, post a Slack summary, wait for approval, then refund only if approved and write the audit trail. | Manual run with a Zendesk ticket id | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/stripe-refund-approval-gate&ref=main) |
| [Support Reply Drafter](templates/support-reply-drafter) | Paste a customer message and get a polite, source-aware draft reply to review and send. | Manual run | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/support-reply-drafter&ref=main) |
| [Zendesk Escalation to Microsoft Teams](templates/zendesk-escalation-to-microsoft-teams) | Escalate a Zendesk ticket or urgent ticket list to Microsoft Teams after redacting customer PII and computing SLA timers in code. | Manual run with ticket_id, or list urgent tickets | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/zendesk-escalation-to-microsoft-teams&ref=main) |
| [Zendesk Negative CSAT Alert](templates/zendesk-negative-csat-alert) | Detect bad Zendesk satisfaction ratings, look up HubSpot account context, generate an AI summary of the ticket, and ping the account owner in Slack with deduplication. | Zendesk webhook (satisfaction rating received) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/zendesk-negative-csat-alert&ref=main) |
| [Zendesk Ticket Triage](templates/zendesk-ticket-triage) | Classify every new Zendesk ticket with an LLM and write the priority and tags back as an internal note. | Zendesk webhook (ticket created) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/zendesk-ticket-triage&ref=main) |
| [Zendesk Ticket to Jira Bug Escalation](templates/zendesk-to-jira-bug-escalation) | Classify a Zendesk ticket as bug versus question with AI, search Jira for duplicates, require approval, then create the Jira issue and note Zendesk. | Zendesk webhook (ticket created or updated) or manual run | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/zendesk-to-jira-bug-escalation&ref=main) |

### Sales

| Template | What it does | Trigger | Import |
|---|---|---|---|
| [Account list research & ICP scoring](templates/account-icp-scoring) | Paste up to 10 company websites and get each one researched, scored against your ICP and ranked with an opening line. | Manual run (list of company URLs) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/account-icp-scoring&ref=main) |
| [Closed Won CS Handoff](templates/closed-won-cs-handoff) | When a HubSpot deal moves to closed won, check required handoff fields, AI writes handoff summary, creates Slack channel, requires approval before inviting customer-facing people. | HubSpot webhook (deal stage changed to closed won) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/closed-won-cs-handoff&ref=main) |
| [Competitor pricing & positioning teardown](templates/competitor-teardown) | Paste a competitor's website and get their pricing, positioning, key messages and the angles to counter them. | Manual run (competitor URL) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/competitor-teardown&ref=main) |
| [Competitor watch: weekly digest & battlecards](templates/competitor-watch) | Emails you this week's competitor news, plus a battlecard for every upcoming meeting where a competitor comes up. | Manual run (list of competitors); schedule it weekly | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/competitor-watch&ref=main) |
| [Customer Renewal Brief from Salesforce, Zendesk and Stripe](templates/customer-renewal-brief-salesforce-zendesk) | Build a live renewal brief from Salesforce, Zendesk and Stripe, flag risk in code, write an AI narrative and post it to Slack. | Manual run with a Salesforce account or opportunity id | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/customer-renewal-brief-salesforce-zendesk&ref=main) |
| [Dynamics 365 Opportunity Won to Microsoft Teams](templates/dynamics-365-opportunity-won-to-microsoft-teams) | Post Dynamics 365 won opportunities to Microsoft Teams with a deterministic status filter in code, Adaptive Cards, and a full run log. | Dynamics 365 webhook (opportunity updated) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/dynamics-365-opportunity-won-to-microsoft-teams&ref=main) |
| [HubSpot Deal Stage Change to Slack](templates/hubspot-deal-stage-slack-alert) | Post HubSpot deal stage changes to Slack with deterministic stage rules in code, AI writes a next-step note only for stuck deals. | HubSpot webhook (deal stage changed) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-deal-stage-slack-alert&ref=main) |
| [HubSpot Deal Stage to Microsoft Teams](templates/hubspot-deal-stage-to-microsoft-teams) | Post HubSpot deal stage changes to Microsoft Teams with stuck-stage rules in code, AI next-step notes, and Adaptive Cards with record links. | HubSpot webhook (deal stage changed) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-deal-stage-to-microsoft-teams&ref=main) |
| [HubSpot Form Submission to Microsoft Teams](templates/hubspot-form-submission-to-microsoft-teams) | Post HubSpot form submissions to Microsoft Teams with deterministic duplicate suppression and an optional AI intent tag. | HubSpot webhook (form submission) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-form-submission-to-microsoft-teams&ref=main) |
| [HubSpot Lead Qualification and Routing](templates/hubspot-lead-qualification-routing) | Score and route inbound HubSpot leads with transparent rubric in code, AI extracts fields only, and dead-letter logging for unmatched leads. | HubSpot webhook (new contact) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-lead-qualification-routing&ref=main) |
| [HubSpot Meeting Follow-up Drafts in Outlook](templates/hubspot-meeting-follow-up-outlook) | After a HubSpot meeting, AI drafts an Outlook follow-up, the rep approves, Ballet saves it through Outlook, and the activity is logged back to HubSpot. | HubSpot webhook (meeting completed) or manual run | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-meeting-follow-up-outlook&ref=main) |
| [HubSpot Weekly Pipeline Report in Excel and Teams](templates/hubspot-weekly-pipeline-excel-teams-report) | Pull HubSpot pipeline weekly, compute stage metrics in code, write them to Excel via Microsoft Graph, AI narrative only, then post to Microsoft Teams. | Manual (attach a weekly schedule in Studio) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-weekly-pipeline-excel-teams-report&ref=main) |
| [Inbound Lead Slack Alert](templates/inbound-lead-slack-alert) | Score every form submission that hits a webhook and post it to Slack, flagging hot leads. | Generic HMAC webhook | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/inbound-lead-slack-alert&ref=main) |
| [Meeting prep briefs for tomorrow](templates/meeting-prep-brief) | Researches every company you meet tomorrow and writes a one-page brief per external meeting from your Google Calendar. | Manual run; schedule it daily before your first meeting | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/meeting-prep-brief&ref=main) |
| [Signed Contract in OneDrive to Salesforce Update](templates/onedrive-contract-to-salesforce) | When a signed contract lands in OneDrive, match it to a Salesforce opportunity by filename deterministically, AI extracts contract terms, Salesforce stage change requires approval. | OneDrive webhook (file uploaded to contracts folder) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/onedrive-contract-to-salesforce&ref=main) |
| [Salesforce Weekly Pipeline Digest in Outlook](templates/outlook-salesforce-weekly-pipeline-digest) | Query open Salesforce opportunities, compute slipped deals and upcoming renewals in code, add an AI narrative, and email the digest through Outlook. | Manual (attach a weekly schedule in Studio) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/outlook-salesforce-weekly-pipeline-digest&ref=main) |
| [Outlook Email to Salesforce Activity Logger](templates/outlook-to-salesforce-activity-logger) | Log Outlook emails to the right Salesforce record with deterministic contact match by email, AI summarizes only, unmatched mail goes to review queue. | Outlook webhook (email received) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/outlook-to-salesforce-activity-logger&ref=main) |
| [Salesforce Closed Won to Slack Wins Channel](templates/salesforce-closed-won-slack-alert) | Post Salesforce closed won deals to Slack with account context pulled deterministically with SOQL, connects cleanly to closed-won-cs-handoff. | Salesforce webhook (opportunity stage changed to Closed Won) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-closed-won-slack-alert&ref=main) |
| [Salesforce Deal Risk Review](templates/salesforce-deal-risk-review) | Score at-risk Salesforce opportunities from email activity and AI-flagged deal patterns, with approval required before Salesforce writeback. | Manual run (stage filter) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-deal-risk-review&ref=main) |
| [Salesforce Discount Approval in Microsoft Teams](templates/salesforce-discount-approval-teams) | Route Salesforce discount requests through tiered thresholds in code, post an Adaptive Card to Teams, wait for a named approver, then write the outcome back to Salesforce. | Salesforce webhook (discount request) or manual run | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-discount-approval-teams&ref=main) |
| [Salesforce Lead Enrichment](templates/salesforce-lead-enrichment) | Research each new Salesforce Lead on the web and write a short brief and rating back to the record. | Salesforce webhook (Lead created) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-lead-enrichment&ref=main) |
| [Salesforce Lead Routing to Slack](templates/salesforce-lead-routing-slack) | Route a Salesforce Lead with deterministic territory, segment and ICP rules, write OwnerId and Status, then post a Slack assignment alert. | Manual run with a Salesforce lead_id | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-lead-routing-slack&ref=main) |
| [Salesforce Opportunity to Microsoft Teams](templates/salesforce-opportunity-to-microsoft-teams) | Notify Microsoft Teams when a Salesforce opportunity is created, with region and owner routing in code, optional AI summary, and a full run log. | Salesforce webhook (opportunity created) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-opportunity-to-microsoft-teams&ref=main) |
| [Salesforce Stale Deal Follow-up Drafts in Outlook](templates/salesforce-stale-deal-follow-up-outlook) | Find stalled Salesforce opportunities with SOQL, AI drafts follow-up emails, rep approves before emails are sent via Outlook. | Manual run (days stale threshold) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-stale-deal-follow-up-outlook&ref=main) |
| [Salesforce to HubSpot Account and Contact Sync](templates/salesforce-to-hubspot-sync) | Sync Salesforce Accounts and Contacts to HubSpot with deterministic field mapping, dedupe by email or domain, and approval before overwrites. | Manual run (sync since date) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-to-hubspot-sync&ref=main) |
| [Salesforce Weekly Pipeline Report in Excel](templates/salesforce-weekly-pipeline-excel-report) | Pull Salesforce pipeline weekly, compute stage metrics in code, write them to Excel via Microsoft Graph, AI narrative only, then post to Microsoft Teams. | Manual (attach a weekly schedule in Studio) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-weekly-pipeline-excel-report&ref=main) |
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
| [Salesforce CRM hygiene and dedupe report](templates/salesforce-crm-hygiene-dedupe-report) | Scan Salesforce Accounts, Leads and Opportunities for duplicates, missing fields and stale deals, propose fixes in Slack, and apply only approved updates. | Manual run; schedule it weekly | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-crm-hygiene-dedupe-report&ref=main) |
| [Salesforce Order to SharePoint List](templates/salesforce-order-to-sharepoint-list) | Create a SharePoint list item when a Salesforce order is added, with deterministic field mapping, retries, and a full run log. No AI required. | Salesforce webhook (order created) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-order-to-sharepoint-list&ref=main) |
| [SharePoint Document Approval in Microsoft Teams](templates/sharepoint-document-approval-teams) | Route new SharePoint documents for approval in Microsoft Teams with an AI review summary, native waitForInput audit trail, and SharePoint metadata writeback. | Webhook (SharePoint file uploaded) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/sharepoint-document-approval-teams&ref=main) |
| [Stripe High-Value Invoice Approval](templates/stripe-high-value-invoice-approval) | Hold Stripe invoices at or above a cent threshold for Slack approval, then finalize and send only after a person approves. | Manual run with an invoice id or a draft invoice list | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/stripe-high-value-invoice-approval&ref=main) |
| [Website and app outage response](templates/website-outage-response) | When a monitor says your site or app is down, confirm it, rate severity, open a Slack incident channel, update the status page, tag tickets and draft customer comms for a person to approve. | Webhook from your monitoring tool (Datadog, PagerDuty, uptime monitor) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/website-outage-response&ref=main) |
| [Weekly executive report to Slack](templates/weekly-executive-report-crm-slack) | Pull Salesforce pipeline, Zendesk tickets and Stripe paid invoices, compute weekly metrics in code, write a short AI narrative, and post to Slack. | Manual run; attach a weekly schedule in Studio | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/weekly-executive-report-crm-slack&ref=main) |

### MCP

| Template | What it does | Trigger | Import |
|---|---|---|---|
| [Intercom Bug Escalation to Linear](templates/intercom-bug-escalation-to-linear) | Triage an Intercom conversation with AI, create a Linear issue through MCP when it is a bug, confirm in Slack, and leave an Intercom note. | Manual run with an Intercom conversation id | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/intercom-bug-escalation-to-linear&ref=main) |
| [MCP Approval-Gated Production Actions](templates/mcp-approval-gated-production-actions) | Read a Slack request through MCP, draft a Linear change with AI, require human approval, then create or update Linear only if approved; denials are logged. | Manual run | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-approval-gated-production-actions&ref=main) |
| [Datadog Alert Incident Context Brief](templates/mcp-datadog-incident-context-brief) | Pull Datadog alert context through MCP, build a deterministic brief, optionally refine with AI, then page on-call in Slack after human approval. | Manual run or Datadog webhook payload | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-datadog-incident-context-brief&ref=main) |
| [Linear Weekly Digest via MCP](templates/mcp-linear-weekly-digest) | Read recent Linear issues and post a weekly digest to Slack, using the Linear and Slack MCP servers. | Manual run, or attach a weekly schedule in Studio | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-linear-weekly-digest&ref=main) |
| [Notion Meeting Notes to CRM via MCP](templates/mcp-notion-meeting-notes-to-crm) | Fetch Notion meeting notes through MCP, extract actions and deal updates, wait for approval, then update Salesforce and create Linear follow-up tasks. | Manual run with a Notion page id or search query | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-notion-meeting-notes-to-crm&ref=main) |
| [Slack Thread to Linear Issue via MCP](templates/mcp-slack-thread-to-linear) | Turn a Slack thread into a well-formed Linear issue using the Slack and Linear MCP servers. | Manual run | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/mcp-slack-thread-to-linear&ref=main) |

### IT Ops

| Template | What it does | Trigger | Import |
|---|---|---|---|
| [Microsoft Entra ID Offboarding Access Revocation](templates/entra-id-offboarding-access-revocation) | Disable Microsoft Entra ID sign-in, revoke sessions, remove groups, approve before delete, then notify the manager in Outlook and post evidence to Microsoft Teams. | Manual run with user principal name or object ID | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/entra-id-offboarding-access-revocation&ref=main) |
| [Microsoft 365 Employee Onboarding](templates/microsoft-365-employee-onboarding) | Provision a new hire in Microsoft Entra ID, Microsoft SharePoint and Microsoft Teams, draft a welcome note with AI, approve licences, then send Outlook and Teams intros. | Manual run or webhook with new hire payload | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/microsoft-365-employee-onboarding&ref=main) |

### Security

| Template | What it does | Trigger | Import |
|---|---|---|---|
| [Microsoft Entra ID Stale Guest Review](templates/entra-id-stale-guest-review) | Find stale Microsoft Entra ID guest accounts by last sign-in, collect sponsor approval, remove approved guests, then write Microsoft Teams and SharePoint audit records. | Manual run with stale-days threshold | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/entra-id-stale-guest-review&ref=main) |
| [GitHub Security Alerts Weekly Digest](templates/github-security-alerts-weekly-digest) | Collect GitHub Dependabot and code scanning alerts, summarize severity in code, write an AI digest and post it to Slack with optional Teams. | Manual run (attach a weekly schedule in Studio) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/github-security-alerts-weekly-digest&ref=main) |
| [Quarterly User Access Review](templates/quarterly-user-access-review) | Collect Microsoft Entra ID, Salesforce and HubSpot access into one matrix, gather manager attestations, sign off deprovisioning, then apply approved revocations. | Manual run (attach a quarterly schedule in Studio) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/quarterly-user-access-review&ref=main) |
| [Shadow AI Approved Tools Review](templates/shadow-ai-approved-tools-review) | Review an AI or software purchase request against an approved-tools allowlist, flag customer PII risk, wait for IT approval, then notify Slack and Outlook. | Manual run with a tool request (attach Slack-style fields) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/shadow-ai-approved-tools-review&ref=main) |
| [SOC 2 Evidence Collection](templates/soc2-evidence-collection) | Collect GitHub and cloud control evidence, draft AI control summaries, and post a Slack evidence pack while run history remains the audit trail. | Manual run (attach a quarterly schedule in Studio) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/soc2-evidence-collection&ref=main) |
| [TLS Certificate Expiry and Crypto Inventory Watch](templates/tls-certificate-expiry-crypto-watch) | Scan host TLS certificates with deterministic checks, build a crypto inventory, and alert Slack when certificates expire within N days. No AI required. | Manual run (add a schedule in Studio) | [Import](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/tls-certificate-expiry-crypto-watch&ref=main) |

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
