# Post-quantum readiness check

Paste your domains and vendors and get a ready or not ready verdict for post-quantum encryption, a score out of 100, each gap in plain words and the fix for it.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/pqc-readiness-check&ref=main)

| | |
|---|---|
| Category | Ops |
| Difficulty | beginner |
| Trigger | Run it by hand with your domains and, if you like, your vendors |
| Steps | 8 |

## What it does

1. **parse_inputs** (code): Clean up your domains and vendors and pick the hosts to test (the domain, www, api and app).
2. **probe_hosts** (code): Open a real TLS 1.3 handshake to each host and see whether it accepts the hybrid ML-KEM key exchange (X25519MLKEM768).
3. **find_statements** (code): Read each company's sitemap, site search results and usual security, blog and docs pages for what it has published about post-quantum cryptography, and keep the exact quotes.
4. **classify_statements** (code): Have an agent judge whose position each quote describes, then label it a plan or support statement or a mention with fixed keyword rules.
5. **score_and_gaps** (code): Score each domain out of 100, give a ready or not ready verdict, and list every gap with the fix and its source. Plain rules, no AI.
6. **summarise_priorities** (code): Have an agent put the gaps in priority order and write a short plain-English summary.
7. **format_report** (code): Write the report as markdown and as a short Slack message.
8. **post_to_slack** (code): Post the short report to Slack if you set a channel.

## What you need

No secrets required.

Integrations: `slack_bot`

Agents (created for you on import; edit them in Studio):

- `pq-readiness-advisor`: Orders the gaps by priority and writes a plain-English summary for a business owner.
- `pq-statement-reviewer`: Decides whose position each post-quantum quote describes: the company's own, someone else's, or not relevant.

## Setup

1. Import the template and open it in Studio.
2. Run it and paste your domains, for example example.com. Add vendors as domain or Name=domain, for example Stripe=stripe.com.
3. Read the report in the run output. Each gap has a fix and a source.
4. Optional: connect the Slack Bot integration, invite the bot to a channel and set slack_channel to post a short version of the report.
5. Optional: add a weekly schedule in Studio to re-check.

## Simplifications

- Each domain is checked on four hosts: the domain itself, www, api and app. Hosts with no DNS record are not scored.
- A statement counts as a plan or support statement when the company's own words say something is planned or already done. Quotes about other companies or tools count as a mention.
- Not found for a statement means the search did not return one, not that none exists.
- Built by the Brainfish team.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the playbook
- `template.json`: catalog metadata

Imported playbooks arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template pqc-readiness-check is MIT licensed.
