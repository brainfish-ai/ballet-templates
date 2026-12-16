# Salesforce Opportunity to Microsoft Teams

Notify Microsoft Teams when a Salesforce opportunity is created, with region and owner routing in code, optional AI summary, and a full run log.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-opportunity-to-microsoft-teams&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | Salesforce webhook (opportunity created) |
| Steps | 4 |

## What it does

1. **fetch_opportunity** (code): Fetch Salesforce Opportunity details including account, region, owner, and amount with deterministic SOQL.
2. **route_channel** (code): Route to a Microsoft Teams channel using deterministic region and owner maps in code.
3. **optional_summary** (code): Optionally write an AI summary when opportunity amount exceeds the configured threshold.
4. **post_to_teams** (code): Post an Adaptive Card to the routed Microsoft Teams channel and log the routing decision.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with ChannelMessage.Send permission. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID that owns the notification channels. |
| `TEAMS_CHANNEL_ID` | Default Microsoft Teams channel ID used when region or owner routing does not match. |

Integrations: `salesforce`, `microsoft-teams`

Agents (created for you on import; edit them in Studio):

- `opportunity-summarizer`: Writes a short sales summary for large Salesforce opportunities posted to Microsoft Teams.

## Setup

1. Connect the Salesforce integration in Ballet once.
2. Create an Entra ID app with ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID as Ballet secrets.
3. Edit the route_channel step maps to match your regions, owners, and Microsoft Teams channel IDs.
4. Publish the automation and copy its webhook URL.
5. In Salesforce, create a Flow that triggers on Opportunity create and sends a webhook with opportunity_id.
6. Create a test opportunity and confirm the Adaptive Card appears in the routed Microsoft Teams channel.

## Simplifications

- Microsoft Graph permission required: ChannelMessage.Send on the target team.
- Region routing prefers Account.BillingCountry, then Region__c if present. Customize the maps in route_channel.
- Routing may override TEAMS_CHANNEL_ID when a region or owner match is found.
- The amount_threshold input defaults to 25000 when omitted.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-opportunity-to-microsoft-teams is MIT licensed.
