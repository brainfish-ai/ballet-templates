# Salesforce Order to SharePoint List

Create a SharePoint list item when a Salesforce order is added, with deterministic field mapping, retries, and a full run log. No AI required.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-order-to-sharepoint-list&ref=main)

| | |
|---|---|
| Category | Ops |
| Difficulty | beginner |
| Trigger | Salesforce webhook (order created) |
| Steps | 3 |

## What it does

1. **fetch_order** (code): Fetch Salesforce Order details with deterministic SOQL.
2. **map_fields** (code): Map Salesforce order fields to SharePoint list columns deterministically.
3. **create_list_item** (code): Create the SharePoint list item through Microsoft Graph with retries.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with Sites.ReadWrite.All (or equivalent list write) permission. |
| `SHAREPOINT_SITE_ID` | SharePoint site ID that hosts the target list. |
| `SHAREPOINT_LIST_ID` | SharePoint list ID that receives new order items. |

Integrations: `salesforce`, `sharepoint`

## Setup

1. Connect the Salesforce integration in Ballet once.
2. Create an Entra ID app with Sites.ReadWrite.All, then store MICROSOFT_GRAPH_TOKEN, SHAREPOINT_SITE_ID, and SHAREPOINT_LIST_ID.
3. Create SharePoint list columns that match map_fields (OrderNumber, AccountName, Amount, Status, OrderId, EffectiveDate) or edit the mapping.
4. Publish the automation and copy its webhook URL.
5. In Salesforce, create a Flow on Order create that posts order_id to the webhook.
6. Create a test order and confirm the SharePoint list item.

## Simplifications

- SharePoint is Custom HTTP via Microsoft Graph in this template. Salesforce uses the Ballet native connector.
- Microsoft Graph permission required: Sites.ReadWrite.All (or Sites.Manage.All with list item create).
- Edit map_fields if your Order object or SharePoint columns use different API names.
- No agents are used. Mapping and retries stay in code for a transparent ops sync.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-order-to-sharepoint-list is MIT licensed.
