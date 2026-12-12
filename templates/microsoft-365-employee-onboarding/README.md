# Microsoft 365 Employee Onboarding

Provision a new hire in Microsoft Entra ID, Microsoft SharePoint and Microsoft Teams, draft a welcome note with AI, approve licences, then send Outlook and Teams intros.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/microsoft-365-employee-onboarding&ref=main)

| | |
|---|---|
| Category | IT Ops |
| Difficulty | advanced |
| Trigger | Manual run or webhook with new hire payload |
| Steps | 7 |

## What it does

1. **create_entra_user** (code): Create the Microsoft Entra ID user from the new hire payload and verify the account exists.
2. **add_to_groups** (code): Add the new user to Microsoft Entra ID groups from input or template defaults.
3. **provision_onedrive_sharepoint** (code): Create a Microsoft OneDrive welcome folder and a Microsoft SharePoint site folder for the new hire.
4. **draft_welcome** (code): Draft a welcome note with AI for Outlook and Microsoft Teams intro copy.
5. **approval_licences** (code): IT reviews the welcome draft and approves licence SKUs before assignment and sends.
6. **send_welcome_outlook** (code): Send the approved welcome email through Microsoft Outlook.
7. **post_teams_intro** (code): Post a Microsoft Teams intro Adaptive Card for the new hire.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with User.ReadWrite.All, GroupMember.ReadWrite.All, Sites.ReadWrite.All, and ChannelMessage.Send. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID for the new hire intro channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID where the intro Adaptive Card is posted. |
| `SHAREPOINT_SITE_ID` | Microsoft SharePoint site ID used to create the new hire folder. |

Integrations: `entra-id`, `sharepoint`, `microsoft-teams`, `outlook`, `onedrive`

Agents (created for you on import; edit them in Studio):

- `welcome-note-writer`: Writes a short new hire welcome note for Microsoft Outlook and Microsoft Teams.

## Setup

1. Connect the Microsoft Outlook and Microsoft OneDrive integrations in Ballet once.
2. Create an Entra ID app with User.ReadWrite.All, GroupMember.ReadWrite.All, Sites.ReadWrite.All, and ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, TEAMS_CHANNEL_ID, and SHAREPOINT_SITE_ID as Ballet secrets.
3. Edit add_to_groups with your Microsoft Entra ID group IDs and approval_licences with your licence SKUs.
4. Publish the automation. Run it manually with a new hire payload, or copy the webhook URL and send the same payload from your HRIS.
5. Approve licences in Studio, then confirm the Outlook welcome and Microsoft Teams intro.

## Simplifications

- Microsoft Graph permissions required: User.ReadWrite.All, GroupMember.ReadWrite.All, Sites.ReadWrite.All, ChannelMessage.Send.
- Only Outlook and OneDrive use metaphor.integration. Entra ID, SharePoint and Teams use Microsoft Graph with MICROSOFT_GRAPH_TOKEN.
- Replace the sample group IDs and licence SKUs in add_to_groups and approval_licences before production use.
- Temporary passwords from create_entra_user should be rotated through your normal identity process.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template microsoft-365-employee-onboarding is MIT licensed.
