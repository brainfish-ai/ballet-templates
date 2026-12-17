# Salesforce Closed Won Microsoft Teams Deal Room

Create a Microsoft Teams deal room for Salesforce closed won deals with an AI handoff brief and approval before inviting customer-facing staff.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-closed-won-teams-deal-room&ref=main)

| | |
|---|---|
| Category | Support |
| Difficulty | intermediate |
| Trigger | Salesforce webhook (opportunity stage changed to Closed Won) |
| Steps | 5 |

## What it does

1. **fetch_opportunity** (code): Fetch Salesforce closed won opportunity details including account, owner, and amount with SOQL.
2. **create_teams_channel** (code): Create a private Microsoft Teams deal room channel with Graph naming rules and the opportunity owner as channel owner.
3. **write_handoff** (code): AI writes a handoff brief for customer-facing staff with deal context and success criteria.
4. **approval** (code): Require approval before inviting customer-facing staff to the Microsoft Teams deal room.
5. **invite_members** (code): Invite approved customer-facing staff to the Microsoft Teams channel via Graph and post the handoff brief.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with channel create, message, and member permissions. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID where deal room channels are created. |

Integrations: `salesforce`, `microsoft-teams`

Agents (created for you on import; edit them in Studio):

- `handoff-brief-writer`: Writes customer-facing handoff briefs for Salesforce closed won Microsoft Teams deal rooms.

## Setup

1. Connect the Salesforce integration in Ballet once.
2. Create an Entra ID app with Channel.Create, ChannelMessage.Send, ChannelMember.ReadWrite.All (or TeamMember.ReadWrite.All), and User.Read.All, then store MICROSOFT_GRAPH_TOKEN and TEAMS_TEAM_ID.
3. Publish the automation and copy its webhook URL.
4. In Salesforce, create a Flow that triggers when Opportunity stage becomes Closed Won and sends opportunity_id plus member_emails.
5. Test with a closed won opportunity, review the approval prompt, then confirm invites in Microsoft Teams.

## Simplifications

- Microsoft Graph permissions required: Channel.Create, ChannelMessage.Send, ChannelMember.ReadWrite.All or TeamMember.ReadWrite.All, and User.Read.All.
- Deal rooms are private channels so Graph member invites work. The Salesforce opportunity owner must exist in the Microsoft 365 tenant.
- Member invites resolve users by email through Microsoft Graph. Users must already exist in the tenant.
- Channel naming rules are in create_teams_channel. Customize the prefix or normalization as needed.
- Category is support because the deal room is for customer-facing handoff after the win.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-closed-won-teams-deal-room is MIT licensed.
