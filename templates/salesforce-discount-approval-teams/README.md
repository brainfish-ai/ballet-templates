# Salesforce Discount Approval in Microsoft Teams

Route Salesforce discount requests through tiered thresholds in code, post an Adaptive Card to Teams, wait for a named approver, then write the outcome back to Salesforce.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-discount-approval-teams&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | Salesforce webhook (discount request) or manual run |
| Steps | 5 |

## What it does

1. **fetch_opportunity** (code): Fetch Salesforce Opportunity details for the discount request.
2. **compute_discount_tier** (code): Map the requested discount percent to a tier using deterministic thresholds in code.
3. **post_teams_request** (code): Post an Adaptive Card discount request to Microsoft Teams via Graph.
4. **approval** (code): Wait for the named approver to approve or deny the discount.
5. **writeback_salesforce** (code): Write the discount decision and percent back to Salesforce Opportunity fields.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with ChannelMessage.Send permission. |
| `TEAMS_TEAM_ID` | Microsoft Teams team ID that owns the approval channel. |
| `TEAMS_CHANNEL_ID` | Microsoft Teams channel ID where discount Adaptive Cards are posted. |

Integrations: `salesforce`, `microsoft-teams`

## Setup

1. Connect the Salesforce integration in Ballet once.
2. Create Entra ID app permission ChannelMessage.Send, then store MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID, and TEAMS_CHANNEL_ID as Ballet secrets.
3. Create Opportunity custom fields Discount_Percent__c, Discount_Status__c, Discount_Approver__c, and Discount_Notes__c (or edit writeback_salesforce).
4. Publish the automation and point a Salesforce Flow or manual run at it with opportunity_id, requested_discount_percent, and approver_email.
5. Post a test request and confirm the Adaptive Card, named approver wait, and Salesforce writeback.

## Simplifications

- Microsoft Graph permission required: ChannelMessage.Send on the target team.
- Tier thresholds are examples. Edit compute_discount_tier to match your discount policy.
- Approvals use metaphor.waitForInput. Complete the decision in Studio Continue for the named approver.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-discount-approval-teams is MIT licensed.
