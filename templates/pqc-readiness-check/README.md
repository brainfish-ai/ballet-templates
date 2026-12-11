# Post-quantum readiness check

Paste your domains and get a post-quantum ready or not ready verdict, a score out of 100 and the fix for each gap. Optionally check mail, SSH and other hosts, and scan GitHub for a crypto inventory.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/pqc-readiness-check&ref=main)

| | |
|---|---|
| Category | Ops |
| Difficulty | beginner |
| Trigger | Run it by hand with your domains and, if you like, your vendors |
| Steps | 11 |

## What it does

1. **parse_inputs** (code): Clean up your domains and vendors and pick the hosts to test (the domain, www, api and app).
2. **probe_hosts** (code): Open a real TLS 1.3 handshake to each host and see whether it accepts the hybrid ML-KEM key exchange (X25519MLKEM768).
3. **probe_beyond** (code): Check beyond the website, apart from the score. Mail for your domains (STARTTLS on port 25), extra hosts you list over TLS, and SSH servers you list (key exchange offered, no login).
4. **find_statements** (code): Read each company's sitemap, site search results and usual security, blog and docs pages for what it has published about post-quantum cryptography, and keep the exact quotes.
5. **classify_statements** (code): Have an agent judge whose position each quote describes, then label it a plan or support statement or a mention with fixed keyword rules.
6. **score_and_gaps** (code): Score each domain out of 100, give a ready or not ready verdict, and list every gap with the fix and its source. Plain rules, no AI.
7. **scan_github** (code): If you listed GitHub repositories, read their files with fixed rules for runtime versions, settings that pin classical or old TLS, classical key generation, and committed keys or certificates. Reports file and line only.
8. **prioritise_inventory** (code): Have an agent group the code findings and put them in order. The findings and fixes come from the fixed rules.
9. **summarise_priorities** (code): Have an agent put the gaps in priority order and write a short plain-English summary.
10. **format_report** (code): Write the report as markdown and as a short Slack message, with the beyond the website checks and the crypto inventory when you asked for them.
11. **post_to_slack** (code): Post the short report to Slack if you set a channel.

## What you need

No secrets required.

Integrations: `slack_bot`, `github`

Agents (created for you on import; edit them in Studio):

- `pq-inventory-prioritiser`: Groups source scan findings for a post-quantum crypto inventory and puts them in priority order.
- `pq-readiness-advisor`: Orders the gaps by priority and writes a plain-English summary for a business owner.
- `pq-statement-reviewer`: Decides whose position each post-quantum quote describes: the company's own, someone else's, or not relevant.

## Setup

1. Import the template and open it in Studio.
2. Run it and paste your domains, for example example.com. Add vendors as domain or Name=domain, for example Stripe=stripe.com.
3. Optional: add extra_hosts, such as app.example.com:8443 or ssh://git.example.com, to check other hosts and SSH servers.
4. Optional: connect the GitHub integration and add github_repos as owner/repo to get a crypto inventory from your code.
5. Read the report in the run output. Each gap has a fix and a source, and each not ready domain links to a fix checklist.
6. Optional: connect the Slack Bot integration, invite the bot to a channel and set slack_channel to post a short version of the report.
7. Optional: add a weekly schedule in Studio to re-check.

## Simplifications

- Each domain is checked on four hosts: the domain itself, www, api and app. Hosts with no DNS record are not scored.
- A statement counts as a plan or support statement when the company's own words say something is planned or already done. Quotes about other companies or tools count as a mention.
- Not found for a statement means the search did not return one, not that none exists.
- Mail, extra hosts, SSH and the GitHub scan are kept apart from the score, so scores match the free Webcrawl checker.
- The GitHub scan is rule based and reads at most 300 files per repository, so it is a starting inventory, not a full audit. Follow the CISA and NIST IR 8547 inventory guidance for the rest.
- New to post-quantum cryptography? Read the plain-language guide: https://webcrawl.app/guides/post-quantum-readiness
- Engineer checklist, which the report fills in per domain with its failed gaps: https://webcrawl.app/guides/post-quantum-readiness/checklist?domain=example.com&gaps=hybrid,tls13,statement
- Built by the Brainfish team.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template pqc-readiness-check is MIT licensed.
