# Microsoft Entra ID Offboarding Access Revocation

Disable Microsoft Entra ID sign-in, revoke sessions, remove groups, approve before delete, then notify the manager in Outlook and post evidence to Microsoft Teams.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/entra-id-offboarding-access-revocation&ref=main)

| | |
|---|---|
| Category | IT Ops |
| Difficulty | advanced |
| Trigger | Manual run with user principal name or object ID |
| Steps | 7 |

## What it does

1. **fetch_user** (code): Fetch the Microsoft Entra ID user and manager details for offboarding.
2. **disable_sign_in** (code): Disable Microsoft Entra ID sign-in and log the revocation evidence.
3. **revoke_sessions** (code): Revoke Microsoft Entra ID refresh tokens and sign-in sessions.
4. **remove_group_memberships** (code): Remove the user from Microsoft Entra ID group memberships and log each removal.
5. **approval_before_delete** (code): Review revocation evidence and approve or reject hard delete.
6. **notify_manager_outlook** (code): Draft an offboarding summary with AI and email the manager through Microsoft Outlook.
7. **post_teams_evidence** (code): Post the offboarding evidence Adaptive Card to Microsoft Teams.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with User.ReadWrite.All, Directory.Read.All, GroupMember.ReadWrite.All, and ChannelMessage.Send. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for the offboarding evidence channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID where the evidence Adaptive Card is posted. |

Integrations: `entra-id`, `microsoft-teams`, `outlook`

Agents (created for you on import; edit them in Studio):

- `offboard-summary-writer`: Writes a short manager note summarizing Microsoft Entra ID offboarding actions.

## Setup

1. Connect the Microsoft Outlook integration in Ballet once.
2. Create an Entra ID app with User.ReadWrite.All, Directory.Read.All, GroupMember.ReadWrite.All, and ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID as Ballet secrets.
3. Run the automation with user_principal_name or user_id for a departing employee.
4. Review the evidence packet and approve or reject deletion in Studio.
5. Confirm the manager Outlook note and Microsoft Teams evidence post.

## Simplifications

- Microsoft Graph permissions required: User.ReadWrite.All, User.Read.All, Directory.Read.All, GroupMember.ReadWrite.All, ChannelMessage.Send.
- Outlook uses the native Ballet integration. Entra ID and Microsoft Teams use Microsoft Graph with MICROSOFT_GRAPH_TOKEN.
- Soft-disable and revoke first. Hard delete only happens after approval_before_delete.
- Keep the evidence Adaptive Card channel restricted to IT and security reviewers.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template entra-id-offboarding-access-revocation is MIT licensed.
