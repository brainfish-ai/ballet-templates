# Entra ID MFA fraud and suspicious login alert

Query Microsoft Graph for MFA fraud and risky sign-ins, summarize in code, post Teams Adaptive Card, waitForInput, then optional Outlook manager notify.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/entra-id-mfa-fraud-login-alert-teams&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | advanced |
| Trigger | Manual run (attach a schedule in Studio) |
| Steps | 6 |

## What it does

1. **query_mfa_fraud** (code): Query Microsoft Graph directory audits and sign-ins for MFA fraud signals.
2. **summarize_events** (code): Summarize MFA fraud and risky sign-in events deterministically in code.
3. **draft_brief** (code): Optional AI brief for security reviewers from summarized events only.
4. **post_teams_alert** (code): Post a Microsoft Teams Adaptive Card with MFA fraud summary and brief.
5. **approve_notify** (code): Wait for approval before optional Outlook manager notification.
6. **notify_manager** (code): Optionally email the user's manager through Outlook when approved.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with AuditLog.Read.All, Directory.Read.All, and ChannelMessage.Send. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for security alerts. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID for MFA fraud Adaptive Cards. |

Integrations: `entra-id`, `microsoft-teams`, `outlook`

Agents (created for you on import; edit them in Studio):

- `mfa-fraud-brief-writer`: Writes a short security brief from summarized MFA fraud and risky sign-in events.

## Setup

1. Register an Entra ID app with AuditLog.Read.All, Directory.Read.All, and ChannelMessage.Send.
2. Store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID as Ballet secrets.
3. Connect Outlook if you will notify managers after approval.
4. Run with lookback_hours (default 24) and confirm Teams plus run history.
5. Optionally pass manager_email and approve notify_manager in Studio.

## Simplifications

- entra-id and microsoft-teams are listed for hub discovery. Calls use Microsoft Graph Custom HTTP.
- Teams posting matches entra-id-stale-guest-review Adaptive Card attachment style.
- Graph filters are resilient: audit query uses activityDisplayName contains Fraud reported.
- AI brief uses counts from summarize_events only. It does not invent users or locations.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template entra-id-mfa-fraud-login-alert-teams is MIT licensed.
