# TLS Certificate Expiry and Crypto Inventory Watch

Scan host TLS certificates with deterministic checks, build a crypto inventory, and alert Slack when certificates expire within N days. No AI required.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/tls-certificate-expiry-crypto-watch&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | beginner |
| Trigger | Manual run (add a schedule in Studio) |
| Steps | 3 |

## What it does

1. **scan_hosts** (code): Probe each host for TLS certificate expiry and basic crypto details.
2. **build_inventory** (code): Build a crypto inventory and flag certificates inside the expiry threshold.
3. **post_slack_alerts** (code): Post Slack alerts for certificates expiring within the threshold.

## What you need

No secrets required.

Integrations: `slack_bot`

## Setup

1. Connect the Slack Bot integration in Ballet once.
2. Run with a hosts array, slack_channel, and expiry_days_threshold (default 30).
3. Confirm Slack alerts for near-expiry certificates and review the inventory in run output.
4. Add a schedule in Studio for recurring scans.

## Simplifications

- Probes use rejectUnauthorized false so expiry is still reported for hosts with currently invalid trust chains.
- Private or blocked addresses are not probed and are marked blocked in the inventory.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template tls-certificate-expiry-crypto-watch is MIT licensed.
