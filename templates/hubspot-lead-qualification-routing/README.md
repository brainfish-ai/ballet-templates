# HubSpot Lead Qualification and Routing

Score and route inbound HubSpot leads with transparent rubric in code, AI extracts fields only, and dead-letter logging for unmatched leads.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-lead-qualification-routing&ref=main)

| | |
|---|---|
| Category | Sales |
| Difficulty | intermediate |
| Trigger | HubSpot webhook (new contact) |
| Steps | 5 |

## What it does

1. **fetch_lead** (code): Fetch HubSpot contact details and company firmographics for scoring.
2. **extract_signals** (code): AI extracts job title seniority, buying intent signals, and pain points from form submission text.
3. **score_lead** (code): Score lead with transparent rubric in code using firmographics and AI-extracted signals.
4. **route_lead** (code): Route high-scoring leads to sales queue, low-scoring to nurture, unmatched to dead-letter for review.
5. **notify_slack** (code): Post high-scoring leads to Slack with owner assignment.

## What you need

No secrets required.

Integrations: `hubspot`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `lead-scorer`: Scores inbound leads using a transparent rubric.
- `signal-extractor`: Extracts buying signals from inbound lead form submissions.

## Setup

1. Connect the HubSpot and Slack Bot integrations in Ballet once.
2. Publish the automation and copy its webhook URL.
3. In HubSpot, create a workflow that triggers when a contact is created and sends a webhook with the contact_id.
4. Test with a new contact and check the Slack channel for high-scoring leads.

## Simplifications

- The scoring rubric in this template is an example. Customize the weights in the score_lead step to match your ICP.
- The dead-letter queue sends unmatched leads to revops@example.com. Change this in the route_lead step.
- The Slack channel #inbound-leads is hardcoded. Change it in the notify_slack step.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template hubspot-lead-qualification-routing is MIT licensed.
