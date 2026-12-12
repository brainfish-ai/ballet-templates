# Quarterly User Access Review

Collect Microsoft Entra ID, Salesforce and HubSpot access into one matrix, gather manager attestations, sign off deprovisioning, then apply approved revocations.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/quarterly-user-access-review&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | advanced |
| Trigger | Manual run (attach a quarterly schedule in Studio) |
| Steps | 7 |

## What it does

1. **collect_entra_access** (code): Collect active Microsoft Entra ID users for the access review matrix.
2. **collect_salesforce_users** (code): Collect Salesforce users with profile and active status.
3. **collect_hubspot_users** (code): Collect HubSpot owners for the access review matrix.
4. **build_review_matrix** (code): Merge Entra ID, Salesforce and HubSpot users into one review matrix by email.
5. **manager_attestation** (code): Collect manager attestation decisions for each identity in the matrix.
6. **deprovision_signoff** (code): Require a second sign-off on the proposed deprovisioning list before revocations.
7. **apply_revocations** (code): Apply approved revocations across Microsoft Entra ID, Salesforce and HubSpot.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MICROSOFT_GRAPH_TOKEN` | Bearer token for Microsoft Graph with User.Read.All and User.ReadWrite.All. |

Integrations: `entra-id`, `salesforce`, `hubspot`

## Setup

1. Connect the Salesforce and HubSpot integrations in Ballet once.
2. Create an Entra ID app with User.Read.All and User.ReadWrite.All, then store MICROSOFT_GRAPH_TOKEN as a Ballet secret.
3. Run the automation manually for the current quarter.
4. Complete manager_attestation, then deprovision_signoff in Studio.
5. Confirm approved revocations in each system and attach a quarterly schedule in Studio.

## Simplifications

- Microsoft Graph permissions required: User.Read.All, User.ReadWrite.All.
- Salesforce and HubSpot use native Ballet integrations. Microsoft Entra ID uses Microsoft Graph Custom HTTP.
- Manager attestation and deprovisioning sign-off are separate waitForInput steps so evidence stays clear in run history.
- Customize apply_revocations if you only disable accounts in some systems.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template quarterly-user-access-review is MIT licensed.
