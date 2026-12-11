# Signed Contract in OneDrive to Salesforce Update

When a signed contract lands in OneDrive, match it to a Salesforce opportunity by filename deterministically, AI extracts contract terms, Salesforce stage change requires approval.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/onedrive-contract-to-salesforce&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | advanced |
| Trigger | OneDrive webhook (file uploaded to contracts folder) |
| Steps | 5 |

## What it does

1. **fetch_file** (code): Fetch OneDrive file details and content.
2. **match_opportunity** (code): Match contract file to a Salesforce opportunity by filename pattern deterministically.
3. **extract_terms** (code): AI extracts contract terms (start date, end date, value, renewal terms) from the file content.
4. **approval** (code): Review extracted terms and Salesforce stage change before updating the opportunity.
5. **update_salesforce** (code): Update Salesforce opportunity stage to Closed Won and write contract terms to custom fields.

## What you need

No secrets required.

Integrations: `onedrive`, `salesforce`

Agents (created for you on import; edit them in Studio):

- `contract-extractor`: Extracts key terms from contract documents.

## Setup

1. Connect the OneDrive and Salesforce integrations in Ballet once.
2. Create custom fields Contract_Start_Date__c (Date), Contract_End_Date__c (Date), Contract_Value__c (Number), and Renewal_Terms__c (Text) in Salesforce Opportunity object.
3. Publish the automation and copy its webhook URL.
4. Configure OneDrive to send file upload events from the contracts folder to the webhook URL (use Microsoft Power Automate).
5. Test with a signed contract file uploaded to OneDrive and check Salesforce for the updated opportunity.

## Simplifications

- The filename matching rule in this template is basic (OPP-123 pattern). Customize it in the match_opportunity step for your naming conventions.
- The AI extraction is best-effort and may require manual review. The approval step lets you verify the extracted terms before Salesforce is updated.
- This template assumes contracts are PDFs or text files. If your contracts are Word docs, add a conversion step before extraction.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template onedrive-contract-to-salesforce is MIT licensed.
