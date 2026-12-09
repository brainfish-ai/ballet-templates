# Weekly social mentions vs competitors

Count last week's Reddit, YouTube and TikTok mentions of your brand and competitors, judge sentiment and flag the threads worth a reply.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/social-mentions-digest&ref=main)

| | |
|---|---|
| Category | Ops |
| Difficulty | beginner |
| Trigger | Manual run (brand and competitors); schedule it weekly |
| Steps | 6 |

## What it does

1. **build_queries** (code): Turn your brand and competitors into search queries and set the time window.
2. **search_mentions** (code): Search Reddit and TikTok (and YouTube if you add it) for each brand through Monid's free social API, one search at a time.
3. **dedupe_and_count** (code): Drop duplicates, off-topic and undated posts and posts outside the window, then count per brand and platform.
4. **analyse_mentions** (code): Have an agent judge sentiment per brand and pick up to five threads worth a reply.
5. **format_digest** (code): Write the digest as markdown and as a Slack message.
6. **post_to_slack** (code): Post the digest to Slack if you set a channel.

## What you need

Secrets (add them in Studio; values never leave your workspace):

| Name | Purpose |
|---|---|
| `MONID_API_KEY` | Monid API key from app.monid.ai (Access, API keys). The free social endpoints don't use your balance within the free limits. |

Integrations: `slack_bot`

Agents (created for you on import; edit them in Studio):

- `mention-analyst`: Reads a week of social mentions and judges sentiment and which threads deserve a reply.

## Setup

1. Create a free Monid account at app.monid.ai and make an API key under Access, API keys.
2. Add it to Ballet as the MONID_API_KEY secret.
3. Set your brand and competitors. Use Name=search query for names that are common words. The default searches Reddit and TikTok for three brands, 6 free calls.
4. Run the playbook once to check the digest. To post to Slack, connect the Slack Bot integration, invite it to a channel and set slack_channel.
5. Attach a weekly schedule in Studio, for example Monday at 9 AM.

## Simplifications

- Counts come from the search results Monid returns for each query (up to 10 per search on Reddit and YouTube, 20 on TikTok), not from every post on each platform, so treat them as a trend rather than a census.
- YouTube is off by default. Monid's YouTube search has no date filter and often returns older or undated videos, which are dropped and listed as undated. Add youtube to platforms if you want it anyway.
- Templates can't keep state between runs yet, so each digest covers the whole window rather than only what is new since the last run.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the playbook
- `template.json`: catalog metadata

Imported playbooks arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template social-mentions-digest is MIT licensed.
