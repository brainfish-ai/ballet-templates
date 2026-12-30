# HubSpot signup abuse alert to Slack

Score HubSpot signups for bot abuse in code, explain the score with AI, alert Slack on high risk, and gate HubSpot writeback behind human approval.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/hubspot-signup-abuse-alert-slack&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run (or attach a HubSpot webhook for form submissions) |
| Steps | 6 |

## What it does

1. **fetch_submission** (code): Load HubSpot form submission fields or the target contact for abuse scoring.
2. **score_abuse** (code): Score signup abuse signals deterministically with disposable domains and heuristic rules.
3. **explain_score** (code): Use AI to explain the deterministic abuse score without changing the score.
4. **post_slack** (code): Post a Slack alert when the signup is high risk.
5. **approve_action** (code): Wait for Security approval before any HubSpot writeback on high-risk signups.
6. **update_hubspot** (code): Update HubSpot contact abuse properties when approved after a high-risk alert.

## What you need

No secrets required.

Integrations: `hubspot`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `abuse-score-explainer`: Explains a deterministic HubSpot signup abuse score for security reviewers without changing the score.

## Setup

1. Connect HubSpot and Slack Bot in Ballet and invite the bot to your security channel.
2. Create optional HubSpot contact properties ballet_signup_abuse_score and ballet_signup_abuse_reviewed or edit update_hubspot.ts.
3. Tune DISPOSABLE_DOMAINS and BLOCKED_TLDS in steps/score_abuse.ts.
4. Run with submission_id and form_id, or contact_id, or list_recent_contacts true plus slack_channel.
5. For production, publish and attach a HubSpot form webhook with submission_id, form_id, and optional contact_id.

## Simplifications

- Scoring is deterministic in score_abuse.ts; the abuse-score-explainer agent only narrates signals.
- high_risk threshold and weights are editable in code without changing AI instructions.
- Use request_hubspot_writeback only when you want CRM changes after human approval.
- Include source_ip in run input when your form captures IP for duplicate detection.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template hubspot-signup-abuse-alert-slack is MIT licensed.
