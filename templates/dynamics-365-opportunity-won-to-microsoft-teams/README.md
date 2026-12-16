# Dynamics 365 Opportunity Won to Microsoft Teams

Post Dynamics 365 won opportunities to Microsoft Teams with a deterministic status filter in code, Adaptive Cards, and a full run log.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/dynamics-365-opportunity-won-to-microsoft-teams&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | Dynamics 365 webhook (opportunity updated) |
| Steps | 3 |

## What it does

1. **fetch_opportunity** (code): Fetch the Dynamics 365 opportunity from Dataverse Web API with deterministic field selection.
2. **filter_won** (code): Filter to won opportunities using deterministic status codes in code and skip all others.
3. **post_to_teams** (code): Post a Microsoft Teams Adaptive Card for won opportunities and log the full run decision.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `DYNAMICS_DATAVERSE_URL` | Base Dataverse environment URL, for example https://org.crm.dynamics.com. |
| `DYNAMICS_TOKEN` | Bearer token for Dataverse Web API opportunity reads. |
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with ChannelMessage.Send permission. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID that owns the wins channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID for won opportunity alerts. |

Integrations: `dynamics-365`, `microsoft-teams`

## Setup

1. Store DYNAMICS_DATAVERSE_URL and DYNAMICS_TOKEN as Ballet secrets for your Dataverse environment.
2. Create an Entra ID app with ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID.
3. Publish the automation and copy its webhook URL.
4. In Dynamics 365, create a Power Automate flow or webhook that sends opportunity_id when an opportunity is updated.
5. Test with a won opportunity and confirm the Adaptive Card. Test a non-won opportunity and confirm the logged skip.

## Simplifications

- Microsoft Graph permission required: ChannelMessage.Send.
- Dataverse permission required: read access to opportunities for the DYNAMICS_TOKEN app user.
- Default won statuscode values are 3 (Won). Edit filter_won if your environment uses custom status reasons.
- Both Dynamics and Microsoft Teams use custom HTTP. They are declared in integrations even without metaphor.integration calls.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template dynamics-365-opportunity-won-to-microsoft-teams is MIT licensed.
