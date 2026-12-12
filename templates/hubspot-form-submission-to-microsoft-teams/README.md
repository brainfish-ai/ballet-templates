# HubSpot Form Submission to Microsoft Teams

Post HubSpot form submissions to Microsoft Teams with deterministic duplicate suppression and an optional AI intent tag.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-form-submission-to-microsoft-teams&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | HubSpot webhook (form submission) |
| Steps | 4 |

## What it does

1. **fetch_submission** (code): Fetch HubSpot form submission details including email, form id, and submitted fields.
2. **suppress_duplicates** (code): Suppress duplicate submissions with a deterministic email plus form hash check via HubSpot search.
3. **tag_intent** (code): Optionally tag submission intent with AI when enabled and the submission is not a duplicate.
4. **post_to_teams** (code): Post a Microsoft Teams Adaptive Card for unique submissions, or skip when suppressed as duplicate.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with ChannelMessage.Send permission. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID that owns the inbound alerts channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID for form submission alerts. |

Integrations: `hubspot`, `microsoft-teams`

Agents (created for you on import; edit them in Studio):

- `intent-tagger`: Tags HubSpot form submissions with a short buying-intent label for Microsoft Teams alerts.

## Setup

1. Connect the HubSpot integration in Ballet once.
2. Create an Entra ID app with ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID as Ballet secrets.
3. Publish the automation and copy its webhook URL.
4. In HubSpot, create a workflow that triggers on form submission and sends submission_id, form_id, and optional contact_id.
5. Optionally send tag_intent true when you want AI intent tags.
6. Submit a test form twice and confirm only the first Adaptive Card posts.

## Simplifications

- Microsoft Graph permission required: ChannelMessage.Send.
- Duplicate suppression looks back about 24 hours for the same email and form_id. Adjust the window in suppress_duplicates if needed.
- HubSpot marketing form submission APIs vary by portal. Edit fetch_submission if your portal stores submissions differently.
- Intent tagging is optional and skipped for duplicates.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template hubspot-form-submission-to-microsoft-teams is MIT licensed.
