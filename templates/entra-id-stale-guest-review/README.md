# Microsoft Entra ID Stale Guest Review

Find stale Microsoft Entra ID guest accounts by last sign-in, collect sponsor approval, remove approved guests, then write Microsoft Teams and SharePoint audit records.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/entra-id-stale-guest-review&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | advanced |
| Trigger | Manual run with stale-days threshold |
| Steps | 6 |

## What it does

1. **list_stale_guests** (code): List Microsoft Entra ID guest users whose lastSignInDateTime is older than the threshold.
2. **build_review_packet** (code): Build a deterministic sponsor review packet from the stale guest list.
3. **sponsor_approval** (code): Collect sponsor approval for each stale guest with waitForInput.
4. **remove_approved_guests** (code): Remove only the Microsoft Entra ID guests approved by the sponsor.
5. **post_teams_audit** (code): Post a Microsoft Teams Adaptive Card summarizing guest review decisions.
6. **log_sharepoint_audit** (code): Append guest review audit rows to a Microsoft SharePoint list.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with User.Read.All, AuditLog.Read.All, User.ReadWrite.All, Sites.ReadWrite.All, and ChannelMessage.Send. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for the guest review audit channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID where the audit Adaptive Card is posted. |
| `SHAREPOINT_SITE_ID` | Microsoft SharePoint site ID that hosts the audit list. |
| `SHAREPOINT_LIST_ID` | Microsoft SharePoint list ID used to append guest review audit rows. |

Integrations: `entra-id`, `sharepoint`, `microsoft-teams`

## Setup

1. Create an Entra ID app with User.Read.All, AuditLog.Read.All, User.ReadWrite.All, Sites.ReadWrite.All, and ChannelMessage.Send.
2. Store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, TEAMS_CHANNEL_ID, SHAREPOINT_SITE_ID, and SHAREPOINT_LIST_ID as Ballet secrets.
3. Create a SharePoint list with columns GuestUPN, DisplayName, LastSignIn, Decision, and ReviewedAt.
4. Run the automation with stale_days (default 90) and review the packet in Studio.
5. Confirm removals, the Microsoft Teams audit post, and SharePoint list rows.

## Simplifications

- Microsoft Graph permissions required: User.Read.All, AuditLog.Read.All, User.ReadWrite.All, Sites.ReadWrite.All, ChannelMessage.Send.
- signInActivity requires AuditLog.Read.All. Without it, guests without lastSignInDateTime are treated as stale.
- Sponsor approval uses metaphor.waitForInput. Do not add sleep loops or polling hacks.
- All Entra ID, SharePoint and Microsoft Teams calls in this template use Microsoft Graph Custom HTTP.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template entra-id-stale-guest-review is MIT licensed.
