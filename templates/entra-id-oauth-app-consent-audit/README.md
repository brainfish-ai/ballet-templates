# Entra ID OAuth app consent audit

Audit live Microsoft Entra OAuth2 permission grants, flag risky scopes and stale consent, wait for approval, revoke approved grants, and notify Slack plus Teams.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/entra-id-oauth-app-consent-audit&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | advanced |
| Trigger | Manual run with Slack channel |
| Steps | 6 |

## What it does

1. **list_oauth_grants** (code): List oauth2PermissionGrants and service principals from Microsoft Graph.
2. **score_risk** (code): Flag high-risk OAuth scopes, admin consent, and stale grants in deterministic code.
3. **draft_risk_notes** (code): Ask an AI agent to draft short risk notes for flagged OAuth grants.
4. **approve_revocations** (code): Collect security approval for OAuth grant revocations with waitForInput.
5. **revoke_approved** (code): Revoke only the Microsoft Entra OAuth permission grants approved by security.
6. **notify_slack_teams** (code): Post the OAuth consent audit summary to Slack and Microsoft Teams.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with OAuth grant read and revoke permissions plus ChannelMessage.Send for Teams. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for OAuth consent audit notifications. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID for OAuth consent audit notifications. |

Integrations: `entra-id`, `slack_bot`, `microsoft-teams`

Agents (created for you on import; edit them in Studio):

- `oauth-consent-risk-writer`: Drafts concise security notes for flagged Microsoft Entra OAuth permission grants.

## Setup

1. Create an Entra ID app that can read oauth2PermissionGrants and service principals and revoke approved grants.
2. Store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID as Ballet secrets.
3. Connect Slack Bot and invite it to the security channel.
4. Run the automation with slack_channel and optional max_grants or stale_days.
5. Approve revocations in Studio, then confirm Slack and Teams audit posts.

## Simplifications

- Risk scoring is deterministic in steps/score_risk.ts. The AI agent only drafts narrative notes.
- Approval uses metaphor.waitForInput. Do not add sleep loops or polling hacks.
- Microsoft Graph calls for Entra and Teams use Custom HTTP; Slack uses the native Slack Bot connector.
- Different from purchase allowlists: this audits live OAuth grants in the tenant.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template entra-id-oauth-app-consent-audit is MIT licensed.
