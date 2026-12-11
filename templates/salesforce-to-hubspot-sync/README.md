# Salesforce to HubSpot Account and Contact Sync

Sync Salesforce Accounts and Contacts to HubSpot with deterministic field mapping, dedupe by email or domain, and approval before overwrites.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/salesforce-to-hubspot-sync&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | Manual run (sync since date) |
| Steps | 4 |

## What it does

1. **fetch_salesforce** (code): Fetch Salesforce Accounts and Contacts modified since the specified date with deterministic SOQL query.
2. **map_and_dedupe** (code): Map Salesforce fields to HubSpot fields deterministically and dedupe by email or domain. Flag overwrites for approval.
3. **approval** (code): Review records that would overwrite existing HubSpot data and approve or reject the sync.
4. **sync_to_hubspot** (code): Upsert approved records to HubSpot with full change log for audit.

## What you need

No secrets required.

Integrations: `salesforce`, `hubspot`

## Setup

1. Connect the Salesforce and HubSpot integrations in Ballet once.
2. Run the automation with a sync_since date (e.g. 2026-12-01).
3. Review the records that would overwrite existing HubSpot data and approve or reject.
4. If approved, the records are synced to HubSpot and a change log is returned.

## Simplifications

- The field mapping in this template is an example. Customize it in the map_and_dedupe and sync_to_hubspot steps to match your Salesforce and HubSpot schemas.
- This template syncs Salesforce to HubSpot only. For bidirectional sync, create a second automation.
- The 100-record limit is for safety. Increase it in the fetch_salesforce step for production use.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template salesforce-to-hubspot-sync is MIT licensed.
