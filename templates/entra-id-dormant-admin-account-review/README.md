# Entra ID dormant admin account review

List Entra directory admin role assignments, flag dormant or disabled admins, collect security approval, remove approved role assignments only, then post Teams and SharePoint audit records.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/entra-id-dormant-admin-account-review&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | advanced |
| Trigger | Manual run with stale-days threshold |
| Steps | 7 |

## What it does

1. **list_admin_roles** (code): List Microsoft Entra directory role definitions and active role assignments via Graph.
2. **flag_dormant_admins** (code): Join assignments with user signInActivity and flag disabled or dormant privileged accounts.
3. **build_review_packet** (code): Build a deterministic security review packet for dormant privileged accounts.
4. **security_approval** (code): Collect security approval for each dormant admin role assignment with waitForInput.
5. **remove_approved_roles** (code): Remove only the directory role assignments approved by security (never delete user accounts).
6. **post_teams_audit** (code): Post a Microsoft Teams Adaptive Card summarizing dormant admin review decisions.
7. **log_sharepoint_audit** (code): Append dormant admin review audit rows to a Microsoft SharePoint list.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with role management, user, audit log, SharePoint, and Teams channel message permissions. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for the dormant admin review audit channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID where the audit Adaptive Card is posted. |
| `SHAREPOINT_SITE_ID` | Microsoft SharePoint site ID that hosts the audit list. |
| `SHAREPOINT_LIST_ID` | Microsoft SharePoint list ID used to append dormant admin review audit rows. |

Integrations: `entra-id`, `microsoft-teams`, `sharepoint`

## Setup

1. Create an Entra ID app with RoleManagement.Read.Directory, RoleManagement.ReadWrite.Directory, User.Read.All, AuditLog.Read.All, Sites.ReadWrite.All, and ChannelMessage.Send.
2. Store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, TEAMS_CHANNEL_ID, SHAREPOINT_SITE_ID, and SHAREPOINT_LIST_ID as Ballet secrets.
3. Create a SharePoint list with columns AdminUPN, DisplayName, RoleName, LastSignIn, Decision, RoleRemoved, and ReviewedAt.
4. Run the automation with stale_days (default 90) and review the packet in Studio.
5. Confirm role removals, the Microsoft Teams audit post, and SharePoint list rows.

## Simplifications

- signInActivity requires AuditLog.Read.All. Without it, missing lastSignInDateTime is treated as dormant.
- Security approval uses metaphor.waitForInput. Do not add sleep loops or polling hacks.
- All Entra ID, SharePoint, and Microsoft Teams calls in this template use Microsoft Graph Custom HTTP.
- Only directory role assignments are removed; user accounts are never deleted.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template entra-id-dormant-admin-account-review is MIT licensed.
