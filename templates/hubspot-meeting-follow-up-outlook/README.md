# HubSpot Meeting Follow-up Drafts in Outlook

After a HubSpot meeting, AI drafts an Outlook follow-up, the rep approves, Ballet saves it through Outlook, and the activity is logged back to HubSpot.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-meeting-follow-up-outlook&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | HubSpot webhook (meeting completed) or manual run |
| Steps | 5 |

## What it does

1. **fetch_meeting** (code): Fetch the HubSpot meeting and associated contact details.
2. **draft_follow_up** (code): AI drafts a personalized Outlook follow-up email from the meeting context.
3. **approval** (code): Rep reviews and approves the AI follow-up before Outlook is called.
4. **save_outlook_draft** (code): Save the approved follow-up through Outlook after human approval.
5. **log_hubspot_activity** (code): Log the approved follow-up activity back to the HubSpot contact.

## What you need

No secrets required.

Integrations: `hubspot`, `outlook`

Agents (created for you on import; edit them in Studio):

- `follow-up-drafter`: Drafts concise Outlook follow-up emails after HubSpot meetings.

## Setup

1. Connect the HubSpot and Outlook integrations in Ballet once.
2. Create a HubSpot contact text property named ballet_meeting_follow_up, or edit log_hubspot_activity to use your field.
3. Publish the automation and copy its webhook URL or run it manually with meeting_id.
4. In HubSpot, create a workflow that triggers when a meeting is completed and sends meeting_id.
5. Complete a test meeting, approve the draft in Studio, and confirm Outlook plus the HubSpot contact property.

## Simplifications

- HubSpot and Outlook are Ballet native connectors. No Microsoft Graph secrets are required.
- Ballet Outlook exposes messages.send (sendMail). The approval gate ensures nothing is sent until a rep approves the AI draft.
- Edit fetch_meeting if your HubSpot portal uses custom meeting properties.
- Mirror of salesforce-stale-deal-follow-up-outlook, adapted for HubSpot meetings and activity writeback.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template hubspot-meeting-follow-up-outlook is MIT licensed.
